import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  Languages,
  Loader2,
  RotateCcw,
  Scale,
  Send,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { AudioRecordButton } from '../components/AudioRecordButton';
import { LegalDisclaimer } from '../components/LegalDisclaimer';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useToast } from '../context/ToastContext';
import {
  ApiUnavailableError,
  getMockConsultationResponse,
  resetChatSession,
  sendChatMessage,
} from '../services/api';
import { ChatTurn, RetrievedLaw, SectionContextPayload } from '../types/legal';

interface LocationState {
  initialQuestion?: string;
  topic?: string;
  intent?: 'consultation' | 'explain_law';
  sectionContext?: SectionContextPayload;
}

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatLawHeading(law: RetrievedLaw): string {
  const parts: string[] = [];
  if (law.article) parts.push(`Article ${law.article}`);
  if (law.section) parts.push(`Section ${law.section}`);
  if (law.clause) parts.push(`Clause ${law.clause}`);
  if (law.subclause) parts.push(`SubClause ${law.subclause}`);
  if (law.title) parts.push(law.title);
  return parts.length > 0 ? parts.join(' — ') : 'Relevant Provision';
}

export function ConsultationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as LocationState | null) ?? null;
  const { showToast } = useToast();

  const [sessionId, setSessionId] = useState<string>(createSessionId);
  const [topic, setTopic] = useState<string>(state?.topic ?? 'Legal Consultation');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [composerInput, setComposerInput] = useState('');
  const [followupInput, setFollowupInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [showSourcesByTurn, setShowSourcesByTurn] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const submittedKeyRef = useRef<string | null>(null);

  const submitQuestion = useCallback(
    async (
      questionText: string,
      activeSessionId: string,
      intent: 'consultation' | 'explain_law' = 'consultation',
      sectionContext?: SectionContextPayload
    ) => {
      const trimmed = questionText.trim();
      if (!trimmed) {
        showToast('Please enter a legal question.', 'error');
        return;
      }

      setLoading(true);
      setErrorMessage(null);
      setLastFailedQuestion(null);

      try {
        const res = await sendChatMessage({
          session_id: activeSessionId,
          message: trimmed,
          mode: 'common',
          intent,
          section_context: sectionContext,
        });

        const newTurn: ChatTurn = {
          id: `turn-${Date.now()}`,
          question: trimmed,
          response: res,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setTurns((prev) => [...prev, newTurn]);
      } catch (err) {
        const msg =
          err instanceof ApiUnavailableError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Failed to get a response from the backend.';
        setErrorMessage(msg);
        setLastFailedQuestion(trimmed);
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!loading) {
      setSlowLoading(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowLoading(true), 10000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    if (state?.initialQuestion && submittedKeyRef.current !== location.key) {
      submittedKeyRef.current = location.key;
      setTopic(state.topic ?? 'Legal Consultation');
      const q = state.initialQuestion;
      const intent = state.intent ?? 'consultation';
      const secCtx = state.sectionContext;
      navigate('/consultation', { replace: true, state: null });
      void submitQuestion(q, sessionId, intent, secCtx);
    }
  }, [state, location.key, sessionId, submitQuestion, navigate]);

  const handleNewQuery = async () => {
    await resetChatSession(sessionId);
    const nextId = createSessionId();
    setSessionId(nextId);
    setTurns([]);
    setTopic('Legal Consultation');
    setComposerInput('');
    setFollowupInput('');
    setErrorMessage(null);
    setLastFailedQuestion(null);
    setShowSourcesByTurn({});
    submittedKeyRef.current = null;
    navigate('/consultation', { replace: true, state: null });
    showToast('Started a new consultation.', 'info');
  };

  const handleUseDemoMode = () => {
    if (!lastFailedQuestion) return;
    const demoRes = getMockConsultationResponse(lastFailedQuestion);
    const newTurn: ChatTurn = {
      id: `turn-${Date.now()}`,
      question: lastFailedQuestion,
      response: demoRes,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setTurns((prev) => [...prev, newTurn]);
    setErrorMessage(null);
    setLastFailedQuestion(null);
    showToast('Loaded sample demo layout (backend offline).', 'info');
  };

  const copyText = async (text: string, id: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast(`${label} copied to clipboard.`, 'success');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Could not access clipboard in this browser.', 'error');
    }
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerInput.trim()) {
      showToast('Please describe your legal question first.', 'error');
      return;
    }
    const q = composerInput.trim();
    setComposerInput('');
    void submitQuestion(q, sessionId, 'consultation');
  };

  const handleFollowupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupInput.trim() || loading) return;
    const q = followupInput.trim();
    setFollowupInput('');
    void submitQuestion(q, sessionId, 'consultation');
  };

  const handleExplainSimpler = (turn: ChatTurn) => {
    if (loading) return;
    void submitQuestion(
      `Please explain your previous answer to "${turn.question}" in even simpler, everyday language with short bullet points.`,
      sessionId,
      'consultation'
    );
  };

  const toggleSource = (turnId: string) => {
    setShowSourcesByTurn((prev) => ({ ...prev, [turnId]: !prev[turnId] }));
  };

  return (
    <AppShell pageTitle="Legal Consultation" maxWidthClass="max-w-[840px]">
      {/* Consultation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-md border-b border-border">
        <div className="flex flex-col gap-xs min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-sm py-xs rounded-full bg-light-sage text-on-light-sage font-label text-label-sm">
              {topic}
            </span>
            <span className="font-body text-body-sm text-text-secondary">
              Temporary Session • Common Citizen Mode
            </span>
          </div>
          <h1 className="font-headline text-headline-sm md:text-headline-md text-primary break-words">
            {turns.length > 0 ? turns[0].question : 'Start a New Legal Consultation'}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleNewQuery}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-xs px-md py-sm rounded border border-border bg-surface text-primary hover:bg-subtle-bg font-label text-label-lg transition-colors duration-state-change shrink-0 disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>New Query</span>
        </button>
      </div>

      {/* Empty State / Initial Question Composer */}
      {turns.length === 0 && !loading && !errorMessage && (
        <form
          onSubmit={handleInitialSubmit}
          className="bg-surface border border-border rounded-md p-4 sm:p-lg flex flex-col gap-md"
        >
          <label
            htmlFor="consultation-composer"
            className="font-headline text-headline-sm text-on-surface"
          >
            Ask your legal question
          </label>
          <div className="relative">
            <textarea
              id="consultation-composer"
              rows={4}
              value={composerInput}
              onChange={(e) => setComposerInput(e.target.value)}
              placeholder="Describe what happened in plain English or tap the mic to speak..."
              className="w-full rounded border border-border bg-background/50 px-3.5 py-3 pr-14 md:px-md md:py-md md:pr-14 font-body text-body-md md:text-body-lg text-on-surface placeholder:text-text-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <div className="absolute right-2.5 bottom-2.5">
              <AudioRecordButton
                onTranscribed={(text) => {
                  setComposerInput('');
                  void submitQuestion(text, sessionId, 'consultation');
                }}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-2.5 md:py-sm rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
            >
              <span>Get Legal Guidance</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* Active Consultation Turns */}
      <div className="flex flex-col gap-6 md:gap-xl">
        {turns.map((turn) => {
          const res = turn.response;
          const answerText = res.answer || res.summary || '';
          const laws = (res.laws ?? []).filter((law) => Number(law.score) >= 0.65);
          const nextSteps = res.next_steps ?? [];
          const considerations = [
            ...(res.citations ?? []),
            ...(res.judgments ?? []),
            ...(res.strategy ? [res.strategy] : []),
          ];
          const sourcesOpen = Boolean(showSourcesByTurn[turn.id]);

          return (
            <div key={turn.id} className="flex flex-col gap-4 md:gap-lg">
              {/* User Question Bubble */}
              <div className="flex justify-end">
                <div className="max-w-[92%] sm:max-w-xl bg-light-sage text-on-light-sage border border-secondary/20 rounded-md px-4 py-3 md:px-lg md:py-md flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-md">
                    <span className="font-label text-label-sm text-secondary">Your Question</span>
                    <span className="font-body text-body-sm text-text-secondary">
                      {turn.timestamp}
                    </span>
                  </div>
                  <p className="font-body text-body-md md:text-body-lg text-on-light-sage break-words">
                    {turn.question}
                  </p>
                </div>
              </div>

              {/* AI Legal Guidance Output */}
              <article className="bg-surface border border-border rounded-md p-4 sm:p-lg md:p-xl flex flex-col gap-5 md:gap-lg">
                {res.isDemo && (
                  <div className="bg-warning-bg text-on-warning-bg border border-warning/30 rounded p-md flex items-start gap-sm">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-body text-body-sm">
                      <strong>Demo Mode (Backend Offline):</strong> This is a placeholder sample
                      response because the FastAPI backend could not be reached. Do not treat this
                      as legal information.
                    </p>
                  </div>
                )}

                {/* Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-md border-b border-border">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-7 h-7 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                      <Scale className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-headline text-headline-sm text-primary">
                      AI Legal Answer
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleExplainSimpler(turn)}
                      className="inline-flex items-center gap-xs px-sm py-xs rounded border border-secondary text-primary bg-light-sage/50 hover:bg-light-sage font-label text-label-sm transition-colors duration-state-change disabled:opacity-50"
                    >
                      <Languages className="w-4 h-4" aria-hidden="true" />
                      <span>Explain in simpler language</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(answerText, `ans-${turn.id}`, 'Answer')}
                      className="inline-flex items-center gap-xs px-sm py-xs rounded border border-border bg-surface text-on-surface hover:bg-subtle-bg font-label text-label-sm transition-colors duration-state-change"
                    >
                      {copiedId === `ans-${turn.id}` ? (
                        <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Copy answer</span>
                    </button>
                  </div>
                </div>

                {/* Main AI Markdown Answer */}
                <section className="break-words">
                  <MarkdownRenderer content={answerText} />
                </section>

                {/* Optional structured Next Steps */}
                {nextSteps.length > 0 && (
                  <section className="flex flex-col gap-md">
                    <h2 className="font-headline text-headline-sm text-primary">
                      What You Can Do Next
                    </h2>
                    <ol className="flex flex-col gap-sm">
                      {nextSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-md">
                          <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <p className="font-body text-body-md text-on-surface pt-0.5">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* Optional structured Considerations */}
                {considerations.length > 0 && (
                  <section className="bg-light-sage/60 border border-secondary/20 rounded-md p-md flex flex-col gap-xs">
                    <div className="flex items-center gap-xs text-primary">
                      <Info className="w-4 h-4" aria-hidden="true" />
                      <h2 className="font-headline text-headline-sm text-primary">
                        Important Considerations
                      </h2>
                    </div>
                    <ul className="list-disc pl-5 flex flex-col gap-xs font-body text-body-md text-on-surface">
                      {considerations.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Legal Disclaimer */}
                <LegalDisclaimer />

                {/* Show Source Button (only shown when at least 1 section has RAG score >= 0.65) */}
                {laws.length > 0 && (
                  <div className="pt-sm border-t border-border flex flex-col gap-md">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-text-secondary">
                        Retrieved from the Indian legal knowledge base
                      </span>
                      <button
                        type="button"
                        aria-expanded={sourcesOpen}
                        onClick={() => toggleSource(turn.id)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-xs px-md py-sm rounded border border-border bg-subtle-bg text-primary hover:bg-light-sage font-label text-label-lg transition-colors duration-state-change"
                      >
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {sourcesOpen
                            ? 'Hide Source'
                            : `Show Source (${laws.length} ${laws.length === 1 ? 'section' : 'sections'})`}
                        </span>
                        {sourcesOpen ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {sourcesOpen && (
                      <div className="flex flex-col gap-3 pt-xs">
                        {laws.map((law, i) => {
                          const refId = `ref-${turn.id}-${i}`;
                          const heading = formatLawHeading(law);
                          const refText = `${law.source} — ${heading}\n\n${law.content}`;
                          return (
                            <div
                              key={`${law.rank}-${i}`}
                              className="bg-subtle-bg border border-border rounded-md p-3.5 md:p-md flex flex-col gap-sm"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h3 className="font-headline text-label-lg md:text-headline-sm text-on-surface break-words">
                                    {law.source}
                                  </h3>
                                  <p className="font-label text-label-sm md:text-label-lg text-secondary break-words">
                                    {heading}
                                  </p>
                                </div>
                                <div className="flex items-center gap-xs shrink-0">
                                  <span className="px-sm py-0.5 rounded-full bg-surface border border-border font-label text-label-sm text-success">
                                    {Math.round(Number(law.score) * 100)}% match
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => copyText(refText, refId, 'Legal reference')}
                                    aria-label={`Copy ${law.source} reference`}
                                    className="inline-flex items-center gap-xs px-sm py-xs rounded border border-border bg-surface text-on-surface hover:bg-light-sage font-label text-label-sm"
                                  >
                                    {copiedId === refId ? (
                                      <Check className="w-3.5 h-3.5 text-success" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                    <span>Copy</span>
                                  </button>
                                </div>
                              </div>
                              <p className="font-serif text-body-sm md:text-body-md text-on-surface whitespace-pre-wrap leading-relaxed break-words">
                                {law.content}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            </div>
          );
        })}
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div
          role="status"
          className="bg-surface border border-border rounded-md p-4 md:p-lg flex items-center gap-md"
        >
          <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-xs">
            <p className="font-label text-label-lg text-primary">
              Generating plain-language legal explanation...
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              {slowLoading
                ? 'Waking up the server and finalizing your legal answer — thank you for your patience...'
                : 'Analyzing relevant Indian statutory provisions and preparing your answer.'}
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="bg-error-bg border border-error/30 rounded-md p-4 md:p-lg flex flex-col gap-md"
        >
          <div className="flex items-start gap-sm text-on-error-bg">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-sm">Backend Unavailable</h2>
              <p className="font-body text-body-md">{errorMessage}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-sm">
            {lastFailedQuestion && (
              <>
                <button
                  type="button"
                  onClick={() => void submitQuestion(lastFailedQuestion, sessionId, 'consultation')}
                  className="px-md py-sm rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
                >
                  Retry Request
                </button>
                <button
                  type="button"
                  onClick={handleUseDemoMode}
                  className="px-md py-sm rounded border border-border bg-surface text-on-surface hover:bg-subtle-bg font-label text-label-lg"
                >
                  Preview Demo Mode (Offline Sample)
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Follow-up Question Input with Audio Support */}
      {turns.length > 0 && (
        <form
          onSubmit={handleFollowupSubmit}
          className="bg-surface border border-border rounded-md p-2 sm:p-sm flex items-center gap-2 sticky bottom-3 md:bottom-4 shadow-[0_4px_12px_rgba(24,59,56,0.08)]"
        >
          <label htmlFor="followup-input" className="sr-only">
            Ask a follow-up question
          </label>
          <input
            id="followup-input"
            type="text"
            value={followupInput}
            disabled={loading}
            onChange={(e) => setFollowupInput(e.target.value)}
            placeholder="Ask a follow-up or tap mic..."
            className="flex-1 min-w-0 border-0 bg-transparent px-2.5 sm:px-sm py-xs font-body text-body-md text-on-surface placeholder:text-text-secondary focus:ring-0 focus:outline-none"
          />
          <AudioRecordButton
            disabled={loading}
            onTranscribed={(text) => {
              setFollowupInput('');
              void submitQuestion(text, sessionId, 'consultation');
            }}
          />
          <button
            type="submit"
            disabled={loading || !followupInput.trim()}
            className="inline-flex items-center justify-center gap-xs px-3.5 sm:px-md py-2 sm:py-sm rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0 disabled:opacity-50"
          >
            <span className="hidden sm:inline">Send</span>
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </AppShell>
  );
}
