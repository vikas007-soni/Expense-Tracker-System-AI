from app.utils.messagesUtil import MessagesUtil
from app.service.llmService import LLMService

class MessageService:
    def __init__(self):
        self.messageUtil = MessagesUtil()
        self.llmService = LLMService()
    
    def process_message(self, message):
        try:
            if self.messageUtil.isBankSms(message):
                return self.llmService.runLLM(message)
            else:
                return None

        except Exception as ex:
            print(" Error processing message:", str(ex))

            # Safety fallback (extra protection)
            return {
                "transaction_id": "error_txn",
                "amount": None,
                "merchant": None,
                "currency": "INR"
            }