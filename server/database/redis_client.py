import redis
import os
import json
from typing import List, Dict

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

class RedisClient:
    def __init__(self):
        self.client = redis.from_url(REDIS_URL, decode_responses=True)

    def add_message(self, session_id: str, role: str, content: str):
        message = json.dumps({"role": role, "content": content})
        # Push to list
        self.client.rpush(f"session:{session_id}", message)
        # Set expiry for 24 hours
        self.client.expire(f"session:{session_id}", 86400)

    def get_history(self, session_id: str) -> List[Dict[str, str]]:
        messages = self.client.lrange(f"session:{session_id}", 0, -1)
        return [json.loads(m) for m in messages]

    def clear_history(self, session_id: str):
        self.client.delete(f"session:{session_id}")

redis_client = RedisClient()
