from dotenv import load_dotenv
from langchain_groq import ChatGroq
import os

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY not found in .env")



LLM = ChatGroq(
    model="openai/gpt-oss-20b",
    temperature=0,
    max_retries=2,
    api_key=api_key,
)


def LLMResponse(message:str):
    response = LLM.invoke(
        message
    )
    return response.content
