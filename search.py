"""
Direct Legal AI Vector Retrieval Search Module (NumPy Cosine Similarity + Gemini Embeddings).
"""

import os
import sys
import numpy as np

from Embedding.utils import load_database, format_search_result
from Embedding.embedder import LegalEmbedder

debug = False


def search_laws(query: str, embeddings: np.ndarray, metadata, documents, embedder, top_k: int = 10):
    """Search the normalized embedding matrix and return (structured_results, llm_context_string)."""
    query_vec = embedder.embed_query(query)[0]
    scores_all = embeddings @ query_vec
    k = min(top_k, len(documents))
    top_indices = np.argsort(scores_all)[::-1][:k]

    if debug:
        print("\n================================================")
        print(f"TOP {k} LEGAL SEARCH RESULTS")
        print("================================================")

    results = []
    context_parts = []

    for rank, idx in enumerate(top_indices, start=1):
        idx_int = int(idx)
        score_val = float(scores_all[idx_int])
        meta = metadata[idx_int]
        doc_text = documents[idx_int]

        if debug:
            print(format_search_result(rank, score_val, meta, doc_text))
            print("================================================")

        results.append({
            "rank": rank,
            "score": round(score_val, 4),
            "source": meta.get("source", "Unknown"),
            "article": meta.get("article", ""),
            "section": meta.get("section", ""),
            "clause": meta.get("clause", ""),
            "subclause": meta.get("subclause", ""),
            "title": meta.get("title", ""),
            "content": doc_text.strip(),
        })

        doc_for_llm = doc_text.strip()
        if len(doc_for_llm) > 1800:
            doc_for_llm = doc_for_llm[:1800] + "..."

        context_parts.append(f"""
========================================================
    DOCUMENT {rank}
========================================================

    Similarity Score:
    {score_val:.4f}

    Metadata:
    {meta}

    Legal Text:
    {doc_for_llm}

    """)

    context = "\n".join(context_parts)

    if debug:
        print("\n\n================== LLM CONTEXT ==================\n")
        print(context)

    return results, context


def run_search(query: str, embeddings: np.ndarray, metadata, documents, embedder, top_k: int = 10):
    _, context = search_laws(query, embeddings, metadata, documents, embedder, top_k=top_k)
    return context


def load_search_engine():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_dir = os.path.join(base_dir, "database")

    embeddings, metadata, documents = load_database(db_dir)
    embedder = LegalEmbedder()

    return embeddings, metadata, documents, embedder


def main():
    embeddings, metadata, documents, embedder = load_search_engine()
    if len(sys.argv) > 1:
        query = " ".join(sys.argv[1:]).strip()
        run_search(query, embeddings, metadata, documents, embedder)
        return

    while True:
        try:
            query = input("\nEnter a legal question (or type 'exit' to quit): ").strip()
            if not query:
                continue
            if query.lower() in ["exit", "quit", "q"]:
                break
            run_search(query, embeddings, metadata, documents, embedder)
        except (KeyboardInterrupt, EOFError):
            break


if __name__ == "__main__":
    main()
