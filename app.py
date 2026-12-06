import base64
import os
import time
from contextlib import asynccontextmanager
from typing import Dict, List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from search import load_search_engine, search_laws
from llm import generate_answer, transcribe_audio

load_dotenv()

engine_state = {}
# Temporary in-RAM session memory for follow-up questions (cleared on reset or server restart)
session_memory: Dict[str, List[Dict[str, str]]] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    embeddings, metadata, documents, embedder = load_search_engine()
    engine_state["embeddings"] = embeddings
    engine_state["metadata"] = metadata
    engine_state["documents"] = documents
    engine_state["embedder"] = embedder
    yield
    engine_state.clear()
    session_memory.clear()


app = FastAPI(title="CivicShield Legal AI (Common People)", lifespan=lifespan)

raw_origins = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
allowed_origin_regex = os.environ.get("ALLOWED_ORIGIN_REGEX") or None

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=allowed_origin_regex,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class AskRequest(BaseModel):
    question: str


class SectionContext(BaseModel):
    law_name: str
    section_number: str
    section_title: Optional[str] = None
    original_text: Optional[str] = None


class ChatRequest(BaseModel):
    session_id: str
    message: str
    mode: Optional[str] = "common"
    intent: Optional[str] = "consultation"
    section_context: Optional[SectionContext] = None


class ResetRequest(BaseModel):
    session_id: str


class TranscribeRequest(BaseModel):
    audio_base64: str
    mime_type: Optional[str] = "audio/webm"


@app.get("/")
def root_status():
    return {
        "service": "CivicShield Legal AI Backend",
        "status": "ok",
        "loaded": "embeddings" in engine_state,
    }


@app.get("/health")
def health():
    return {"status": "ok", "loaded": "embeddings" in engine_state}


@app.post("/api/ask")
def ask_legal_question(payload: AskRequest):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    laws, context = search_laws(
        question,
        engine_state["embeddings"],
        engine_state["metadata"],
        engine_state["documents"],
        engine_state["embedder"],
        top_k=10,
    )

    try:
        answer, model_used = generate_answer(question, context, return_model=True)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"LLM error: {exc}")

    return {
        "question": question,
        "laws": laws,
        "answer": answer,
        "model_used": model_used,
    }


@app.post("/chat")
def chat_endpoint(payload: ChatRequest):
    t_start = time.time()
    message = payload.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    session_id = payload.session_id.strip() or "default"
    history = session_memory.get(session_id, [])
    intent = payload.intent or "consultation"

    search_query = message
    if history:
        last_user = history[-1].get("user", "")
        if last_user:
            search_query = f"{last_user} {message}"

    try:
        laws, context = search_laws(
            search_query,
            engine_state["embeddings"],
            engine_state["metadata"],
            engine_state["documents"],
            engine_state["embedder"],
            top_k=10,
        )
    except Exception as exc:
        print(f"[chat] Embedding/search error: {exc}", flush=True)
        raise HTTPException(status_code=500, detail=f"Search error: {exc}")

    t_search = time.time() - t_start

    if payload.section_context:
        sc = payload.section_context
        exact_block = (
            "========================================================\n"
            "EXACT SELECTED SECTION FROM LEGAL LIBRARY\n"
            "========================================================\n"
            f"Act: {sc.law_name}\n"
            f"Section/Article: {sc.section_number}\n"
            f"Title: {sc.section_title or ''}\n"
            f"Original Text:\n{sc.original_text or ''}\n\n"
        )
        context = exact_block + context

    question_with_history = message
    if history:
        turns_text = "\n".join(
            f"Previous User Question: {t['user']}\nPrevious Assistant Summary: {t['assistant'][:500]}"
            for t in history[-3:]
        )
        question_with_history = (
            f"Conversation Context (follow-up in same session):\n{turns_text}\n\n"
            f"Current Follow-up Question:\n{message}"
        )

    try:
        answer, model_used = generate_answer(
            question_with_history,
            context,
            return_model=True,
            intent=intent,
        )
    except Exception as exc:
        print(f"[chat] LLM error: {exc}", flush=True)
        raise HTTPException(status_code=500, detail=f"LLM error: {exc}")

    print(
        f"[chat] session={session_id} model={model_used} search={t_search:.2f}s total={time.time()-t_start:.2f}s",
        flush=True,
    )

    history.append({"user": message, "assistant": answer})
    session_memory[session_id] = history[-6:]

    return {
        "session_id": session_id,
        "mode": "common",
        "answer": answer,
        "summary": answer,
        "laws": laws,
        "model_used": model_used,
    }


@app.post("/chat/reset")
def reset_chat_session(payload: ResetRequest):
    session_id = payload.session_id.strip()
    existed = session_id in session_memory
    session_memory.pop(session_id, None)
    return {"status": "ok", "session_id": session_id, "cleared": existed}


@app.post("/transcribe")
def transcribe_audio_endpoint(payload: TranscribeRequest):
    raw_b64 = payload.audio_base64.strip()
    if not raw_b64:
        raise HTTPException(status_code=400, detail="Audio payload is empty.")
    if "," in raw_b64 and raw_b64.startswith("data:"):
        raw_b64 = raw_b64.split(",", 1)[1]
    try:
        audio_bytes = base64.b64decode(raw_b64)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 audio data.")

    if len(audio_bytes) < 100:
        raise HTTPException(status_code=400, detail="Recorded audio is too short.")

    try:
        text = transcribe_audio(audio_bytes, mime_type=payload.mime_type or "audio/webm")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Transcription error: {exc}")

    if not text:
        raise HTTPException(status_code=422, detail="Could not hear any speech in the recording.")

    return {"text": text}
