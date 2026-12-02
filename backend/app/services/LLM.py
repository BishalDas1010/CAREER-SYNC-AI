from functools import lru_cache
from pathlib import Path
import os

from dotenv import load_dotenv
from langchain_groq import ChatGroq


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


@lru_cache(maxsize=1)
def get_llm() -> ChatGroq:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GROQ_API_KEY is not configured. Set it in backend/.env or the environment."
        )

    return ChatGroq(
        model="openai/gpt-oss-120b",
        temperature=0,
        max_tokens=4096,
        api_key=api_key,
        timeout=60,
        max_retries=1,
    )


def LLMResponse(message: str):
    response = get_llm().invoke(message)
    return response.content
