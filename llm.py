import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from prompt import COMMON_MAN_PROMPT, LAW_EXPLANATION_PROMPT

load_dotenv()

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is not set. Add it to your .env file or environment variables."
    )

client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(api_version="v1beta"),
)

# Primary model: gemini-3.6-flash, with active non-deprecated fallbacks
# if high demand (503) or rate limits (429) occur.
MODEL_CANDIDATES = [
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-flash-latest",
]


def _call_with_retry(model_name: str, contents):
    """Try a model once, and retry briefly once on transient 503/504/429 errors."""
    for attempt in range(2):
        try:
            return client.models.generate_content(
                model=model_name,
                contents=contents,
            )
        except Exception as exc:
            msg = str(exc)
            is_transient = any(code in msg for code in ("503", "504", "429", "UNAVAILABLE"))
            if attempt == 0 and is_transient:
                time.sleep(1.5)
                continue
            raise


def generate_answer(
    user_question: str,
    legal_context: str,
    return_model: bool = False,
    intent: str = "consultation",
):
    template = LAW_EXPLANATION_PROMPT if intent == "explain_law" else COMMON_MAN_PROMPT
    prompt = template.format(
        context=legal_context,
        question=user_question,
    )

    errors = []
    for model_name in MODEL_CANDIDATES:
        try:
            response = _call_with_retry(model_name, prompt)
            text = response.text or ""
            if return_model:
                return text, model_name
            return text
        except Exception as exc:
            print(f"[llm] Model {model_name} failed: {exc}")
            errors.append(f"{model_name}: {exc}")
            continue

    raise RuntimeError("All Gemini models failed. Errors: " + " | ".join(errors))


def transcribe_audio(audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
    """Transcribe spoken legal question audio into clean text using Gemini."""
    audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)
    prompt = (
        "Listen to this audio of a user asking a legal question. "
        "Transcribe the exact spoken words cleanly into text. "
        "Output ONLY the transcribed question text, with no extra commentary."
    )

    errors = []
    for model_name in MODEL_CANDIDATES:
        try:
            response = _call_with_retry(model_name, [audio_part, prompt])
            return (response.text or "").strip()
        except Exception as exc:
            print(f"[llm] Audio model {model_name} failed: {exc}")
            errors.append(f"{model_name}: {exc}")
            continue

    raise RuntimeError("Audio transcription failed. Errors: " + " | ".join(errors))
