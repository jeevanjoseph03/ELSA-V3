from groq import Groq
import os
from typing import List, Dict, Generator

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY not set")

client = Groq(api_key=GROQ_API_KEY)

def stream_chat(messages: List[Dict[str, str]]) -> Generator[str, None, None]:
    stream = client.chat.completions.create(
        messages=messages,
        model="llama-3.3-70b-versatile",
        temperature=0.7,
        max_tokens=1024,
        stream=True,
    )
    
    for chunk in stream:
        content = chunk.choices[0].delta.content
        if content:
            yield content

def get_chat_response(messages: List[Dict[str, str]]) -> str:
    completion = client.chat.completions.create(
        messages=messages,
        model="llama-3.3-70b-versatile",
        temperature=0.7,
        max_tokens=1024,
    )
    return completion.choices[0].message.content
