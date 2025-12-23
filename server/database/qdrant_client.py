from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
import os
import uuid

QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
COLLECTION_NAME = "elsa_memory"

class VectorMemory:
    def __init__(self):
        self.client = QdrantClient(url=QDRANT_URL)
        # Ensure collection exists
        try:
            self.client.get_collection(COLLECTION_NAME)
        except:
            self.client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE),
            )
            # Note: Size 384 assumes all-MiniLM-L6-v2 embedding model

    def add_memory(self, text: str, embedding: list[float], metadata: dict = None):
        point_id = str(uuid.uuid4())
        self.client.upsert(
            collection_name=COLLECTION_NAME,
            points=[
                PointStruct(
                    id=point_id,
                    vector=embedding,
                    payload={"text": text, **(metadata or {})}
                )
            ]
        )

    def search_memory(self, query_embedding: list[float], limit: int = 3):
        results = self.client.search(
            collection_name=COLLECTION_NAME,
            query_vector=query_embedding,
            limit=limit
        )
        return [hit.payload['text'] for hit in results]

# Note: We need an Embedding function/service separate from this class
# For simplicity, we might use a lightweight library like fastembed later
