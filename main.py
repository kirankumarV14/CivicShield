from search import load_search_engine, run_search
from llm import generate_answer


def main():
    question = input("Enter your legal question: ").strip()
    if not question:
        print("Please enter a valid question.")
        return

    index, metadata, documents, embedder = load_search_engine()

    context = run_search(
        question,
        index,
        metadata,
        documents,
        embedder,
    )

    answer, model_used = generate_answer(
        question,
        context,
        return_model=True,
    )

    print(f"\n========== FINAL ANSWER ({model_used}) ==========\n")
    print(answer)


if __name__ == "__main__":
    main()
