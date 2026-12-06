# CivicShield — Indian Legal AI Assistant

An end-to-end Retrieval-Augmented Generation (RAG) legal information assistant focused on helping **ordinary Indian citizens** understand Indian laws, their rights, and practical next steps in plain language.

---

## Key Features

- **Citizen-Focused Legal AI Consultation**: Explains Indian laws in simple, everyday English using grounded statutory context, with `gemini-3.5-flash-lite` (primary) and `gemini-3.5-flash` / `gemini-3.6-flash` fallbacks.
- **Lightweight Online Gemini Embeddings**: Uses Google's `gemini-embedding-001` (`RETRIEVAL_DOCUMENT` / `RETRIEVAL_QUERY`) with NumPy cosine similarity (`database/embeddings.npy`), keeping backend dependencies and RAM under ~100 MB (no PyTorch, Transformers, or FAISS required at runtime).
- **Voice + Text Input**: Supports spoken legal questions via `POST /transcribe` alongside text input.
- **Two Specialized Prompt Modes**:
  - **Consultation Mode** (`COMMON_MAN_PROMPT`): Explains applicable sections, plain-language summary, rights/responsibilities, penalties/remedies, and practical next steps.
  - **Law Explanation Mode** (`LAW_EXPLANATION_PROMPT`): Triggered via *"Ask AI about this"* from the Indian Laws library to explain a specific Act and Section clearly.
- **Temporary Session Memory**: Supports follow-up questions within an active consultation using an in-RAM `session_id` (`POST /chat` and `POST /chat/reset`) without storing permanent user history.
- **Complete React + TypeScript Frontend (`frontend/`)**:
  - **Dashboard** (`/`): Legal query composer (text + voice) and 6 legal topic quick-launchers.
  - **Legal Consultation** (`/consultation`): Markdown-rendered AI guidance, *Show Source* toggle for the 10 retrieved RAG sections, follow-up input, *Explain in simpler language*, *Copy answer*, and *New Query* reset.
  - **Know Your Rights** (`/know-your-rights`): Searchable, category-filterable FAQ system linked to the 8 legal datasets.
  - **Indian Laws Library** (`/indian-laws`, `/indian-laws/:lawId`, `/indian-laws/:lawId/sections/:sectionId`): Parses all 8 JSON datasets directly in TypeScript across 4 distinct JSON schemas.

---

## Legal Datasets (`frontend/public/data/`)

Stored in one canonical location (`frontend/public/data/`) for both the frontend library and offline embedding pipeline:

1. `BharatiyaNyayaSanhita.json` (BNS, 2023)
2. `BharatiyaNagarikSurakshaSanhita.json` (BNSS, 2023)
3. `BharatiyaSakshyaAdhiniyam.json` (BSA, 2023)
4. `Constitution.json` (Constitution of India)
5. `HinduMarriageAct.json` (Hindu Marriage Act, 1955)
6. `DivorceAct.json` (Divorce Act, 1869)
7. `MotorVehicleAct.json` (Motor Vehicles Act, 1988)
8. `NegotiableInstrumentsAct.json` (Negotiable Instruments Act, 1881)

---

## Project Structure

```text
CIVICSHIELD_backend/
├── app.py                  # FastAPI server (/health, /chat, /chat/reset, /transcribe, /api/ask)
├── main.py                 # CLI entry point for common-citizen legal Q&A
├── search.py               # NumPy cosine similarity search & top-10 retrieval
├── llm.py                  # Google GenAI client (chat + audio transcription)
├── prompt.py               # COMMON_MAN_PROMPT & LAW_EXPLANATION_PROMPT
├── requirements.txt        # Minimal Python dependencies (no torch/faiss)
├── database/               # Pre-built Gemini embedding store (embeddings.npy, metadata.pkl, documents.pkl)
├── Embedding/              # Offline indexing pipeline (parser.py, embedder.py, build_index.py, utils.py)
└── frontend/               # React + TypeScript + Vite + Tailwind CSS application
    ├── .env.example        # VITE_API_BASE_URL template
    ├── vercel.json         # SPA rewrite rules for Vercel
    ├── public/data/        # Single copy of the 8 Indian legal JSON files
    └── src/                # React components, pages, services, and types
```

---

## Setup & Running Locally

> **Note:** Always use the local `.venv` virtual environment for all Python commands.

### 1. Environment Variables
Copy `.env.example` to `.env` and set your Google AI Studio key:
```text
GEMINI_API_KEY=your_google_ai_studio_api_key
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 2. Backend Setup (FastAPI + RAG)
```powershell
.\.venv\Scripts\pip.exe install -r requirements.txt

# (Only needed if legal JSONs change)
.\.venv\Scripts\python.exe Embedding\build_index.py

# Start FastAPI backend on http://localhost:8000
.\.venv\Scripts\python.exe -m uvicorn app:app --reload
```

### 3. Frontend Setup (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Deployment

- **Frontend (Vercel):** Connect the repo with Root Directory set to `frontend`, and set `VITE_API_BASE_URL` to your deployed backend URL.
- **Backend (Render / Koyeb / Railway / VM):** Connect the repo root, run `uvicorn app:app --host 0.0.0.0 --port $PORT`, and set `GEMINI_API_KEY` + `ALLOWED_ORIGINS` (e.g., `https://your-app.vercel.app`) in environment variables.
