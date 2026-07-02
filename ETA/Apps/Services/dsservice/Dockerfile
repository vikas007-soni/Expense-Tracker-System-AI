FROM python:3.11.4

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV FLASK_APP=src/app/__init__.py
ENV PYTHONUNBUFFERED=1

EXPOSE 8010

CMD ["flask", "run", "--host=0.0.0.0", "--port=8010"]