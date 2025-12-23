# ELSA V3.1 - The Advanced AI Therapist

<div align="center">
  <h3>Deep listening. Semantic Memory. Non-Judgmental Support.</h3>
  <p>A flagship AI architecture transforming a simple chatbot into a production-grade digital confidante.</p>
</div>

---

## 🚀 Overview

**ELSA (Emotional Life Support Assistant)** V3 is a state-of-the-art voice assistant designed to provide a safe, private, and empathetic space for users. Unlike basic wrappers, ELSA V3 uses a **Microservices Architecture** to enable persistence, long-term memory, and low-latency interaction.

**Core Philosophy:**
- **The Void UI:** A distraction-free minimalist interface ("Horizon") that focuses purely on the voice.
- **Privacy First:** Conversations are stored locally (Redis) and processed via private API keys.
- **Professional Engineering:** Built with Docker, FastAPI, and Vector Databases.

---

## 🏗️ Architecture

ELSA V3 employs a modern containerized stack:

| Service | Technology | Purpose |
|---------|------------|---------|
| **Frontend** | React, Vite, Tailwind v4 | The Client. Handles Logic, Web Audio API, and Visuals. |
| **Backend** | Python, FastAPI | The Brain. Manages sessions, orchestration, and security. |
| **Memory** | Redis | **Short-Term Memory.** Persists chat history across sessions. |
| **Deep Storage** | Qdrant | **Long-Term Memory.** (RAG) Stores embeddings to remember facts forever. |
| **Intelligence** | Groq (Llama 3.3 70B) | **Reasoning.** Ultra-fast inference (~300 t/s). |
| **Hearing** | Groq (Whisper V3) | **Ears.** State-of-the-art speech recognition. |

```mermaid
graph LR
    User -->|Voice| Frontend
    Frontend -->|Audio Blob| STT[Groq Whisper]
    Frontend -->|Text| Backend
    Backend -->|Check Context| Redis
    Backend -->|Function Call| Qdrant
    Backend -->|Context + Query| LLM[Groq Llama 3]
    LLM -->|Stream| Backend
    Backend -->|Stream| Frontend
    Frontend -->|TTS| Speaker
```

---

## ⚡ Quick Start (Recommended)

Run the entire stack with **Docker**.

### Prerequisites
1.  **Docker Desktop** installed.
2.  A [Groq API Key](https://console.groq.com).

### Installation
1.  **Clone the Repo**:
    ```bash
    git clone https://github.com/jeevanjoseph03/ELSA-V3.git
    cd ELSA-V3
    ```

2.  **Configure Secrets**:
    Create a `.env` file in the root directory:
    ```env
    VITE_GROQ_API_KEY=gsk_your_key_here_...
    ```

3.  **Launch**:
    ```bash
    cd deployment
    docker-compose up --build
    ```

    - **Frontend:** http://localhost:5173
    - **Backend API:** http://localhost:8000/docs

---

## 🛠️ Development (Manual Mode)

If you wish to develop without Docker:

**1. Frontend (React)**
```bash
npm install
npm run dev
```

**2. Backend (FastAPI)**
```bash
cd server
pip install -r requirements.txt
uvicorn main:app --reload
```

*Note: You must have local instances of Redis (port 6379) and Qdrant (port 6333) running, or the Backend will fail to connect.*

---

## ✨ Features

- **🗣️ Natural Conversation Loop**: Interruptible, streaming voice interaction.
- **🌊 "The Void" Aesthetic**: A deep, calming UI with the "Horizon" visualizer.
- **🧠 Hybrid Memory**: Remembers what you said 5 minutes ago (Redis) and 5 days ago (Qdrant).
- **🔒 Production Security**: API keys are managed by the container environment, not exposed in client-side code (when using Backend).

---

## 📝 License

MIT License. Built with ❤️ by [Jeevan Joseph](https://github.com/jeevanjoseph03).
