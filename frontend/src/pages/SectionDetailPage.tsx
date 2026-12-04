import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Loader2, MessageSquarePlus } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { LegalDisclaimer } from '../components/LegalDisclaimer';
import { getLawMetadata } from '../data/lawsCatalog';
import { useToast } from '../context/ToastContext';
import { findSectionInList, loadLawSections } from '../services/lawLoader';
import { LegalSection } from '../types/legal';

export function SectionDetailPage() {
  const { lawId, sectionId } = useParams<{ lawId: string; sectionId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const meta = lawId ? getLawMetadata(lawId) : undefined;

  const [section, setSection] = useState<LegalSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!meta || !sectionId) {
      setLoading(false);
      setError('Section not found.');
      return;
    }
    let mounted = true;
    setLoading(true);
    setError(null);

    loadLawSections(meta.id)
      .then((list) => {
        if (!mounted) return;
        const found = findSectionInList(list, sectionId);
        if (!found) {
          setError(`Section "${decodeURIComponent(sectionId)}" was not found in ${meta.name}.`);
        } else {
          setSection(found);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load section.');
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [meta, sectionId]);

  const handleCopy = async () => {
    if (!section) return;
    const text = `${section.lawName} — ${section.number}: ${section.title}\n\n${section.originalText}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('Provision copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not access clipboard.', 'error');
    }
  };

  return (
    <AppShell pageTitle={meta ? `${meta.abbreviation} Section` : 'Section Detail'} maxWidthClass="max-w-[900px]">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <Link
          to={meta ? `/indian-laws/${meta.id}` : '/indian-laws'}
          className="inline-flex items-center gap-xs font-label text-label-lg text-primary hover:text-secondary"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to {meta ? meta.name : 'Indian Laws'}</span>
        </Link>
      </div>

      {loading ? (
        <div className="bg-surface border border-border rounded-md p-xl flex items-center gap-md">
          <Loader2 className="w-5 h-5 text-primary animate-spin" aria-hidden="true" />
          <span className="font-body text-body-md text-text-secondary">Loading section...</span>
        </div>
      ) : error || !section ? (
        <div role="alert" className="bg-error-bg text-on-error-bg border border-error/30 rounded-md p-lg">
          {error ?? 'Section not found.'}
        </div>
      ) : (
        <article className="bg-surface border border-border rounded-md p-4 sm:p-lg md:p-xl flex flex-col gap-lg">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-md pb-md border-b border-border">
            <div className="flex flex-col gap-xs">
              <div className="flex flex-wrap items-center gap-sm">
                <span className="px-sm py-xs rounded-full bg-light-sage text-on-light-sage font-label text-label-sm">
                  {section.lawName}
                </span>
                <span className="px-sm py-xs rounded-full bg-subtle-bg border border-border font-label text-label-sm text-primary">
                  {section.number}
                </span>
              </div>
              {section.chapter && (
                <span className="font-body text-body-sm text-text-secondary">{section.chapter}</span>
              )}
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-primary">
                {section.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-xs shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-xs px-sm py-xs rounded border border-border bg-surface text-on-surface hover:bg-subtle-bg font-label text-label-sm"
              >
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                <span>Copy Provision</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate('/consultation', {
                    state: {
                      initialQuestion: `Explain ${section.lawName} (${section.number}: ${section.title}) in simple language.`,
                      topic: section.abbreviation,
                      intent: 'explain_law',
                      sectionContext: {
                        law_name: section.lawName,
                        section_number: section.number,
                        section_title: section.title,
                        original_text: section.originalText,
                      },
                    },
                  })
                }
                className="inline-flex items-center gap-xs px-md py-xs rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-sm"
              >
                <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                <span>Ask AI about this</span>
              </button>
            </div>
          </div>

          {/* Plain-Language Summary (visually separated from original text) */}
          <section className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-sm text-primary">Plain-Language Summary</h2>
            <p className="font-body text-body-lg text-on-surface leading-relaxed">
              {section.plainSummary}
            </p>
          </section>

          {/* Important Points */}
          {section.keyPoints.length > 0 && (
            <section className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-sm text-primary">Important Points</h2>
              <ul className="list-disc pl-5 flex flex-col gap-xs font-body text-body-md text-on-surface">
                {section.keyPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Original Legal Text (distinct serif quotation block) */}
          <section className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-sm text-primary">
              Original Statutory Text
            </h2>
            <blockquote className="bg-subtle-bg border border-border border-l-4 border-l-primary rounded-md p-lg font-serif text-serif-quote text-on-surface whitespace-pre-wrap leading-relaxed">
              {section.originalText || 'No statutory text was provided for this entry.'}
            </blockquote>
          </section>

          {/* Adjacent / Related Sections */}
          {section.relatedSections.length > 0 && (
            <section className="flex flex-col gap-xs pt-sm border-t border-border">
              <h2 className="font-headline text-label-lg font-semibold text-primary">
                Adjacent Sections in {section.abbreviation}
              </h2>
              <div className="flex flex-wrap gap-sm">
                {section.relatedSections.map((relNum) => (
                  <Link
                    key={relNum}
                    to={`/indian-laws/${section.lawId}/sections/${encodeURIComponent(relNum)}`}
                    className="px-md py-xs rounded border border-border bg-surface text-primary hover:bg-light-sage font-label text-label-sm"
                  >
                    {relNum}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      )}

      <LegalDisclaimer />
    </AppShell>
  );
}
