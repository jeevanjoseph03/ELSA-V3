from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from server.database.redis_client import redis_client
from server.llm.groq_client import stream_chat
from fastapi.responses import StreamingResponse
import uuid

app = FastAPI(title="ELSA V3 Backend")

# Allow CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

@app.get("/")
def read_root():
    return {"status": "ELSA V3.1 Backend Online", "version": "3.1.0"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    session_id = request.session_id or str(uuid.uuid4())
    
    # 1. Retrieve History
    history = redis_client.get_history(session_id)
    
    # 2. Add User Message to History
    redis_client.add_message(session_id, "user", request.message)
    
    # 3. Construct Context
    # Add System Prompt if new session
    messages = []
    if not history:
        messages.append({
            "role": "system", 
            "content": "You are ELSA, a non-judgmental and compassionate AI confidante. Your primary goal is to provide a safe, private space for the user to unburden themselves. Helpful, patient, and decision-supporting."
        })
    
    messages.extend(history)
    messages.append({"role": "user", "content": request.message})

    # 4. Stream Response
    # We need a way to capture the full response to save it back to Redis after streaming
    # For simplicity in this generator, we'll adhere to a pattern:
    
    async def response_generator():
        full_response = ""
        # Yield session ID first
        yield f"SESSION_ID:{session_id}\n\n"
        
        for chunk in stream_chat(messages):
            full_response += chunk
            yield chunk
            
        # 5. Save Assistant Message to History (After stream functionality)
        redis_client.add_message(session_id, "assistant", full_response)

    return StreamingResponse(response_generator(), media_type="text/plain")
