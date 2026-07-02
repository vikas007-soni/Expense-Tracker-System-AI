from flask import Flask
from flask import request, jsonify
from .service.messageService import MessageService
from kafka import KafkaProducer
import json
import os
import jsonpickle
import time
import redis
import hashlib
import re
import uuid

app = Flask(__name__)
app.config.from_pyfile('config.py')

messageService = MessageService()
kafka_host = os.getenv('KAFKA_HOST', 'kafka')
kafka_port = os.getenv('KAFKA_PORT', '9092')
kafka_bootstrap_servers = f"{kafka_host}:{kafka_port}"
print("Kafka server is "+kafka_bootstrap_servers)
print("\n")
producer = KafkaProducer(bootstrap_servers=kafka_bootstrap_servers,
                         value_serializer=lambda v: json.dumps(v).encode('utf-8'))


redis_host = os.getenv('REDIS_HOST', 'redis')
redis_client = redis.Redis(host=redis_host, port=6379, db=0)

@app.route('/v1/ds/message', methods=['POST'])
def handle_message():
    user_id = request.headers.get('x-user-id')
    
    if not user_id:
        return jsonify({'error': 'x-user-id header is required'}), 400

    message = request.json.get('message')

    if not message:
        return jsonify({'error': 'message is required'}), 400

    transaction_id = generate_transaction_id(message, user_id)

    #  Idempotency check before calling expense service for same duplicate events
    if redis_client.exists(transaction_id):
        print("Duplicate message detected, skipping...")
        return jsonify({'status': 'duplicate', 'transaction_id': transaction_id}), 200

    result = messageService.process_message(message)

    if result is not None:
        # If the result is already a dictionary (from fallback), use it directly.
        # Otherwise, invoke the object's .serialize() method as normal.
        if isinstance(result, dict):
            serialized_result = result
        else:
            serialized_result = result.serialize()
    else:
        print("LLM failed, using fallback")
        serialized_result = {
            "message": message,
            "status": "UNPROCESSED"
        }

    #  attach IDs
    serialized_result['transaction_id'] = transaction_id
    serialized_result['user_id'] = user_id

    #  send to Kafka
    producer.send('expense_service', serialized_result)

    # mark as processed (TTL 1 hour)
    redis_client.set(transaction_id, "1", ex=3600)

    return jsonify(serialized_result)

@app.route('/', methods=['GET'])
def handle_get():
    return 'Hello world'

@app.route('/health', methods=['GET'])
def health_check():
    return 'OK'

def generate_transaction_id(message, user_id):
    clean_msg = message.strip()
    
    # regex looks for the common date-time format: DD-MM-YY, HH:MM:SS
    timestamp_match = re.search(r'\d{2}-\d{2}-\d{2},\s*\d{2}:\d{2}:\d{2}', clean_msg)
    
    if timestamp_match:
        # If found, use the exact text timestamp for absolute safety
        time_token = timestamp_match.group(0)
    else:
        # Fallback to a random unique key if no timestamp is present in the SMS text
        import uuid
        time_token = uuid.uuid4().hex
        
    raw = f"{user_id}:{clean_msg}:{time_token}"
    return hashlib.sha256(raw.encode()).hexdigest()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8010, debug=True)