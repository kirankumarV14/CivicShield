import os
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
    http_options=types.HttpOptions(api_version="v1beta", timeout=20000),
)

# Primary model: gemini-3.5-flash-lite (fast ~5-8s responses, high availability on AI Studio),
# followed by gemini-3.5-flash, gemini-3.6-flash, and gemini-flash-latest as fallbacks.
MODEL_CANDIDATES = [
    ("gemini-3.5-flash-lite", False),
    ("gemini-3.5-flash", True),
    ("gemini-3.6-flash", True),
    ("gemini-flash-latest", False),
]


def _build_config(use_zero_thinking: bool):
    if not use_zero_thinking:
        return None
    return types.GenerateContentConfig(
        thinking_config=types.ThinkingConfig(thinking_budget=0)
    )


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
    for model_name, zero_thinking in MODEL_CANDIDATES:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=_build_config(zero_thinking),
            )
            text = response.text or ""
            if return_model:
                return text, model_name
            return text
        except Exception as exc:
            print(f"[llm] Model {model_name} failed: {exc}", flush=True)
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
    for model_name, zero_thinking in MODEL_CANDIDATES:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=[audio_part, prompt],
                config=_build_config(zero_thinking),
            )
            return (response.text or "").strip()
        except Exception as exc:
            print(f"[llm] Audio model {model_name} failed: {exc}", flush=True)
            errors.append(f"{model_name}: {exc}")
            continue

    raise RuntimeError("Audio transcription failed. Errors: " + " | ".join(errors))
