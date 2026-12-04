"""
Main orchestration script for building the Legal AI Gemini embedding database
and verifying retrieval.
"""

import os
import sys
import glob
from typing import List, Dict, Any
import numpy as np

# Adjust module path to allow importing from current directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from parser import LegalDocumentParser
from embedder import LegalEmbedder, DEFAULT_EMBEDDING_MODEL
from utils import save_database, format_search_result


def resolve_data_dir(base_dir: str) -> str:
    """Resolve the single canonical JSON data directory (frontend/public/data or data)."""
    frontend_data = os.path.join(base_dir, "frontend", "public", "data")
    if os.path.exists(frontend_data) and glob.glob(os.path.join(frontend_data, "*.json")):
        return frontend_data
    legacy_data = os.path.join(base_dir, "data")
    if os.path.exists(legacy_data):
        return legacy_data
    raise FileNotFoundError("Could not find legal JSON files in frontend/public/data or data/")


def build_pipeline(data_dir: str, db_dir: str, model_name: str = DEFAULT_EMBEDDING_MODEL):
    """
    Scans data_dir, extracts chunks from every JSON document, embeds them via Gemini API,
    and saves embeddings.npy, metadata.pkl, and documents.pkl.
    """
    json_files = sorted(glob.glob(os.path.join(data_dir, "*.json")))
    if not json_files:
        raise FileNotFoundError(f"No JSON files found inside: {data_dir}")

    parser = LegalDocumentParser()
    all_documents: List[str] = []
    all_metadata: List[Dict[str, Any]] = []

    print(f"\n--- CivicShield Legal AI Embedding Pipeline ({model_name}) ---\n")
    print(f"Reading JSON datasets from: {data_dir}\n")

    for file_path in json_files:
        act_filename = os.path.basename(file_path)
        print(f"Loading {act_filename}...")
        try:
            chunks = parser.parse_file(file_path)
            print(f"Extracted {len(chunks)} chunks")
            for c in chunks:
                all_documents.append(c["content"])
                all_metadata.append(c["metadata"])
        except Exception as e:
            print(f"Error parsing {act_filename}: {e}")

    if not all_documents:
        raise ValueError("No valid legal chunks were extracted from JSON files.")

    print(f"\nEmbedding {len(all_documents)} chunks using {model_name}...")
    os.makedirs(db_dir, exist_ok=True)
    checkpoint_path = os.path.join(db_dir, "_embed_checkpoint.npy")
    embedder = LegalEmbedder(model_name=model_name)
    embeddings = embedder.embed_documents(
        all_documents,
        batch_size=80,
        show_progress=True,
        checkpoint_path=checkpoint_path,
    )
    print(f"Embedding completed! Shape: {embeddings.shape}\n")

    print("Saving lightweight NumPy vector database...")
    save_database(embeddings, all_metadata, all_documents, db_dir)

    # Remove legacy FAISS index file if present
    legacy_faiss = os.path.join(db_dir, "legal.index")
    if os.path.exists(legacy_faiss):
        os.remove(legacy_faiss)
        print("Removed legacy FAISS legal.index file.")

    print("Database Ready.\n")
    return embeddings, all_metadata, all_documents, embedder


def search_test(embeddings: np.ndarray, metadata, documents, embedder, query: str, top_k: int = 5):
    query_vec = embedder.embed_query(query)[0]
    scores_all = embeddings @ query_vec
    top_indices = np.argsort(scores_all)[::-1][:top_k]

    print(f"\nRetrieval test for: '{query}'")
    print("================================================")
    for rank, idx in enumerate(top_indices, start=1):
        print(format_search_result(rank, float(scores_all[idx]), metadata[idx], documents[idx]))
        print("================================================")


def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = resolve_data_dir(base_dir)
    db_dir = os.path.join(base_dir, "database")

    embeddings, metadata, documents, embedder = build_pipeline(data_dir, db_dir)

    if len(sys.argv) > 1 and sys.argv[1] == "--no-prompt":
        search_test(
            embeddings,
            metadata,
            documents,
            embedder,
            "What is the punishment for murder under BNS?",
            top_k=3,
        )
        return

    while True:
        try:
            query = input("\nEnter a legal question (or type 'exit' to quit): ").strip()
            if not query or query.lower() in ["exit", "quit", "q"]:
                break
            search_test(embeddings, metadata, documents, embedder, query, top_k=10)
        except (KeyboardInterrupt, EOFError):
            break


if __name__ == "__main__":
    main()
