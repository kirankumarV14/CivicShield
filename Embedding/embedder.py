"""
Gemini Online Embedding wrapper for Legal AI retrieval.
Uses Google's gemini-embedding-001 via google-genai with L2 normalization for cosine similarity.
"""

import os
import re
import time
from typing import List, Optional
import numpy as np
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001"
DEFAULT_EMBEDDING_DIM = 768


def _l2_normalize(vectors: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1.0, norms)
    return np.ascontiguousarray(vectors / norms, dtype=np.float32)


def _extract_retry_delay(err_msg: str) -> Optional[float]:
    m = re.search(r"retry in (\d+(?:\.\d+)?)s", err_msg, re.IGNORECASE)
    if m:
        return float(m.group(1))
    m2 = re.search(r"'retryDelay':\s*'(\d+(?:\.\d+)?)s'", err_msg)
    if m2:
        return float(m2.group(1))
    return None


class LegalEmbedder:
    """
    Embedding generator using Google Gemini Embedding API (gemini-embedding-001).
    Applies L2 normalization so inner product equals exact cosine similarity.
    """

    def __init__(
        self,
        model_name: str = DEFAULT_EMBEDDING_MODEL,
        output_dimensionality: int = DEFAULT_EMBEDDING_DIM,
    ):
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is not set. Add it to your .env file or environment variables."
            )
        self.model_name = model_name
        self.output_dimensionality = output_dimensionality
        self.client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=15000),
        )

    def _embed_batch(
        self,
        texts: List[str],
        task_type: str,
        max_attempts: int = 8,
        fail_fast: bool = False,
    ) -> np.ndarray:
        last_error = None
        for attempt in range(max_attempts):
            try:
                response = self.client.models.embed_content(
                    model=self.model_name,
                    contents=texts,
                    config=types.EmbedContentConfig(
                        task_type=task_type,
                        output_dimensionality=self.output_dimensionality,
                    ),
                )
                matrix = np.array(
                    [emb.values for emb in response.embeddings],
                    dtype=np.float32,
                )
                return _l2_normalize(matrix)
            except Exception as exc:
                last_error = exc
                msg = str(exc)
                if "PerDay" in msg or "RequestsPerDay" in msg:
                    raise RuntimeError(f"Daily Gemini embedding quota reached: {msg}") from exc
                if fail_fast:
                    if attempt < max_attempts - 1:
                        time.sleep(0.5)
                        continue
                    raise RuntimeError(f"Gemini query embedding failed: {msg}") from exc
                delay = _extract_retry_delay(msg)
                wait_s = (delay + 2.0) if delay is not None else min(2 ** (attempt + 1), 65)
                print(
                    f"\nRate limit / transient error; waiting {wait_s:.1f}s before retry...",
                    flush=True,
                )
                time.sleep(wait_s)
        raise RuntimeError(f"Gemini embedding request failed after retries: {last_error}")

    def embed_documents(
        self,
        documents: List[str],
        batch_size: int = 80,
        show_progress: bool = True,
        checkpoint_path: Optional[str] = None,
    ) -> np.ndarray:
        """
        Generates L2-normalized float32 embeddings for a list of document chunks (offline indexing).
        Supports resuming from checkpoint_path if interrupted by rate limits.
        """
        if not documents:
            raise ValueError("Document list for embedding cannot be empty.")

        total = len(documents)
        completed_count = 0
        all_batches: List[np.ndarray] = []

        if checkpoint_path and os.path.exists(checkpoint_path):
            existing = np.load(checkpoint_path)
            if existing.ndim == 2 and existing.shape[1] == self.output_dimensionality and len(existing) <= total:
                completed_count = len(existing)
                all_batches.append(existing)
                print(
                    f"Resuming from checkpoint: {completed_count}/{total} chunks already embedded.",
                    flush=True,
                )

        if completed_count >= total:
            return np.ascontiguousarray(all_batches[0][:total], dtype=np.float32)

        starts = list(range(completed_count, total, batch_size))
        iterator = starts
        if show_progress:
            try:
                from tqdm import tqdm
                iterator = tqdm(starts, desc="Embedding chunks", unit="batch")
            except ImportError:
                pass

        for idx_in_loop, start in enumerate(iterator):
            batch = [doc.strip() or " " for doc in documents[start : start + batch_size]]
            batch_vecs = self._embed_batch(
                batch,
                task_type="RETRIEVAL_DOCUMENT",
                max_attempts=8,
                fail_fast=False,
            )
            all_batches.append(batch_vecs)

            if checkpoint_path:
                merged = np.ascontiguousarray(np.vstack(all_batches), dtype=np.float32)
                np.save(checkpoint_path, merged)
                all_batches = [merged]

            if idx_in_loop < len(starts) - 1:
                time.sleep(52)

        result = np.ascontiguousarray(np.vstack(all_batches), dtype=np.float32)
        if checkpoint_path and os.path.exists(checkpoint_path):
            os.remove(checkpoint_path)
        return result

    def embed_query(self, query: str) -> np.ndarray:
        """
        Generates an L2-normalized float32 embedding for a single live search query (fail-fast).
        """
        if not query or not query.strip():
            raise ValueError("Query string cannot be empty.")

        return self._embed_batch(
            [query.strip()],
            task_type="RETRIEVAL_QUERY",
            max_attempts=2,
            fail_fast=True,
        )
