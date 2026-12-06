import { ConsultationRequest, ConsultationResponse } from '../types/legal';

function resolveApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');
  if (
    typeof window !== 'undefined' &&
    configured === 'http://localhost:8000' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return `http://${window.location.hostname}:8000`;
  }
  return configured;
}

const API_BASE_URL = resolveApiBaseUrl();
const DEFAULT_TIMEOUT_MS = 120000;

export class ApiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiUnavailableError';
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiUnavailableError('The legal AI backend took too long to respond. Please try again.');
    }
    throw new ApiUnavailableError(
      `Cannot connect to the backend at ${API_BASE_URL}. Please ensure FastAPI is running.`
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/health`, { method: 'GET' }, 60000);
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendChatMessage(
  request: ConsultationRequest
): Promise<ConsultationResponse> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    let detail = `Backend returned HTTP ${res.status}`;
    try {
      const errData = (await res.json()) as { detail?: string };
      if (errData.detail) detail = errData.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  const data = (await res.json()) as ConsultationResponse;
  return {
    mode: data.mode ?? 'common',
    summary: data.summary ?? data.answer ?? '',
    answer: data.answer ?? data.summary ?? '',
    laws: Array.isArray(data.laws) ? data.laws : [],
    next_steps: Array.isArray(data.next_steps) ? data.next_steps : [],
    judgments: Array.isArray(data.judgments) ? data.judgments : [],
    strategy: data.strategy,
    citations: Array.isArray(data.citations) ? data.citations : [],
    model_used: data.model_used,
    session_id: data.session_id ?? request.session_id,
    isDemo: false,
  };
}

export async function resetChatSession(sessionId: string): Promise<void> {
  try {
    await fetchWithTimeout(
      `${API_BASE_URL}/chat/reset`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      },
      5000
    );
  } catch {
    // Session reset on client still succeeds even if backend is offline
  }
}

export async function transcribeAudio(audioBase64: string, mimeType: string): Promise<string> {
  const res = await fetchWithTimeout(`${API_BASE_URL}/transcribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio_base64: audioBase64, mime_type: mimeType }),
  });

  if (!res.ok) {
    let detail = `Transcription failed (HTTP ${res.status})`;
    try {
      const errData = (await res.json()) as { detail?: string };
      if (errData.detail) detail = errData.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}

/**
 * Explicitly labelled development/demo adapter used ONLY when the user chooses
 * Demo Mode while the FastAPI backend is unavailable. Never presented as verified legal advice.
 */
export function getMockConsultationResponse(question: string): ConsultationResponse {
  return {
    mode: 'common',
    isDemo: true,
    model_used: 'demo-mock-adapter',
    answer: [
      '## Simple Summary',
      `[Demo Mode — Backend Offline] Your question ("${question}") could not reach the live FastAPI RAG backend at ${API_BASE_URL}. This is a sample demonstration layout showing how structured guidance appears once the backend is connected.`,
      '',
      '## Detailed Explanation (In Plain Language)',
      'In live mode, CivicShield searches the Indian legal knowledge base (BNS, BNSS, BSA, Constitution of India, Hindu Marriage Act, Divorce Act, Motor Vehicles Act, and Negotiable Instruments Act) and generates a tailored plain-language explanation citing the exact matching sections.',
      '',
      '## Practical Next Steps',
      '1. Start your FastAPI backend server (`uvicorn app:app --reload`) so live RAG retrieval and Gemini responses are active.',
      '2. Click "New Query" or resubmit your question once the backend is running.',
      '3. Explore the Indian Laws library or Know Your Rights FAQs in the meantime.',
      '',
      '## Your Rights & Responsibilities',
      '- Always verify statutory text in the Indian Laws section before taking legal action.',
      '- Consult a qualified advocate or District Legal Services Authority for advice specific to your facts.',
    ].join('\n'),
    laws: [],
  };
}
