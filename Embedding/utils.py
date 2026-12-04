"""
Utility functions for lightweight NumPy vector storage, persistence, and formatted output.
"""

import os
import pickle
from typing import List, Dict, Tuple, Any
import numpy as np


def save_database(
    embeddings: np.ndarray,
    metadata: List[Dict[str, Any]],
    documents: List[str],
    output_dir: str,
) -> None:
    """
    Persists normalized embedding matrix, metadata, and document texts into output_dir.
    """
    os.makedirs(output_dir, exist_ok=True)

    embeddings_path = os.path.join(output_dir, "embeddings.npy")
    metadata_path = os.path.join(output_dir, "metadata.pkl")
    documents_path = os.path.join(output_dir, "documents.pkl")

    embeddings_f32 = np.ascontiguousarray(embeddings, dtype=np.float32)
    np.save(embeddings_path, embeddings_f32)

    with open(metadata_path, "wb") as f:
        pickle.dump(metadata, f)

    with open(documents_path, "wb") as f:
        pickle.dump(documents, f)


def load_database(
    db_dir: str,
) -> Tuple[np.ndarray, List[Dict[str, Any]], List[str]]:
    """
    Loads embedding matrix, metadata, and documents from database folder.
    """
    embeddings_path = os.path.join(db_dir, "embeddings.npy")
    metadata_path = os.path.join(db_dir, "metadata.pkl")
    documents_path = os.path.join(db_dir, "documents.pkl")

    if not os.path.exists(embeddings_path):
        raise FileNotFoundError(
            f"Embeddings file missing: {embeddings_path}. Run 'python Embedding/build_index.py' first."
        )
    if not os.path.exists(metadata_path):
        raise FileNotFoundError(f"Metadata file missing: {metadata_path}")
    if not os.path.exists(documents_path):
        raise FileNotFoundError(f"Documents file missing: {documents_path}")

    embeddings = np.load(embeddings_path)

    with open(metadata_path, "rb") as f:
        metadata = pickle.load(f)

    with open(documents_path, "rb") as f:
        documents = pickle.load(f)

    return embeddings, metadata, documents


def format_search_result(
    rank: int,
    score: float,
    meta: Dict[str, Any],
    content: str,
) -> str:
    """
    Formats a single search result.
    """
    lines = [
        "================================================",
        f"Rank {rank}",
        f"Similarity: {score:.2f}",
        f"Source: {meta.get('source', 'Unknown')}",
    ]

    if "article" in meta and meta["article"]:
        lines.append(f"Article: {meta['article']}")
    elif "section" in meta and meta["section"]:
        lines.append(f"Section: {meta['section']}")

    if "clause" in meta and meta["clause"]:
        lines.append(f"Clause: {meta['clause']}")
    if "subclause" in meta and meta["subclause"]:
        lines.append(f"SubClause: {meta['subclause']}")

    if "title" in meta and meta["title"]:
        lines.append(f"Title: {meta['title']}")

    clean_content = content.strip()
    lines.append("Content:")
    lines.append(f'"{clean_content}"')

    return "\n".join(lines)
