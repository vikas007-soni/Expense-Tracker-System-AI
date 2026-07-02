from typing import Optional
import os
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI
from langchain_mistralai import ChatMistralAI
from app.service.Expense import Expense
from langchain_core.utils.function_calling import convert_to_openai_tool
from dotenv import load_dotenv, dotenv_values 

from pybreaker import CircuitBreaker, CircuitBreakerError

class LLMService:
    def __init__(self):
        load_dotenv()
        self.prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an expert extraction algorithm. "
                "Only extract relevant information from the text. "
                "If you do not know the value of an attribute asked to extract, "
                "return null for the attribute's value.",
            ),
            ("human", "{text}")
        ]
        )
        self.apiKey = os.getenv('OPENAI_API_KEY')
        self.llm = ChatMistralAI(api_key=self.apiKey, model="mistral-large-latest", temperature=0)
        self.runnable = self.prompt | self.llm.with_structured_output(schema=Expense)

        # Circuit Breaker Config
        self.breaker = CircuitBreaker(
            fail_max=3,          # after 3 failures → OPEN
            reset_timeout=10     # after 10 sec → HALF-OPEN
        )

    # FALLBACK METHOD
    def fallback_response(self, message):
        print(" Fallback triggered - Mistral unavailable")

        return {
            "transaction_id": "fallback_txn",
            "amount": None,
            "merchant": None,
            "currency": "INR"
        }

        #  Protected LLM Call
    def _call_llm(self, message):
        print(" Calling Mistral AI...")
        # temporary to check circuit breaker
        # raise Exception("Simulated failure") 
        return self.runnable.invoke({"text": message})
    
    # Main Method With Circuit Breaker
    def runLLM(self, message):
        try:
            response = self.breaker.call(self._call_llm, message)

            print(f" Circuit State: {self.breaker.current_state}")
            return response

        except CircuitBreakerError:
            print(" Circuit OPEN - skipping LLM call")
            return self.fallback_response(message)

        except Exception as ex:
            print(" LLM call failed:", str(ex))
            raise ex