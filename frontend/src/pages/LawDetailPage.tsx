import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2, Search, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { LegalDisclaimer } from '../components/LegalDisclaimer';
import { getLawMetadata } from '../data/lawsCatalog';
import { loadLawSections } from '../services/lawLoader';
import { LegalSection } from '../types/legal';

const PAGE_SIZE = 40;

export function LawDetailPage() {
  const { lawId } = useParams<{ lawId: string }>();
  const meta = lawId ? getLawMetadata(lawId) : undefined;

  const [sections, setSections] = useState<LegalSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (!meta) {
      setLoading(false);
      setError('The requested Act was not found in the Indian Laws library.');
      return;
    }
    let mounted = true;
    setLoading(true);
    setError(null);
    loadLawSections(meta.id)
      .then((data) => {
        if (mounted) {
          setSections(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load law provisions.');
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [meta]);

  const importantProvisions = useMemo(() => {
    if (!meta) return [];
    const wanted = new Set(meta.importantSectionNumbers.map((n) => n.toLowerCase()));
    return sections.filter((s) => {
      const bare = s.number.replace(/^Article\s+/i, '').toLowerCase();
      return wanted.has(s.number.toLowerCase()) || wanted.has(bare) || (s.number === 'Preamble' && wanted.has('0'));
    });
  }, [meta, sections]);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter(
      (s) =>
        s.number.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.originalText.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
    );
  }, [sections, searchQuery]);

  const displayedSections = filteredSections.slice(0, visibleCount);

  if (!meta) {
    return (
      <AppShell pageTitle="Law Not Found">
        <div className="bg-surface border border-border rounded-md p-xl flex flex-col items-start gap-md">
          <h1 className="font-headline text-headline-md text-primary">Act Not Found</h1>
          <p className="font-body text-body-md text-text-secondary">
            This legal source was not found in the library.
          </p>
          <Link
            to="/indian-laws"
            className="inline-flex items-center gap-xs px-md py-sm rounded bg-primary text-on-primary font-label text-label-lg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Indian Laws</span>
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle={meta.abbreviation}>
      <div>
        <Link
          to="/indian-laws"
          className="inline-flex items-center gap-xs font-label text-label-lg text-primary hover:text-secondary"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Indian Laws</span>
        </Link>
      </div>

      {/* A. Law Overview */}
      <section className="bg-surface border border-border rounded-md p-4 sm:p-lg md:p-xl flex flex-col gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          <span className="px-sm py-xs rounded-full bg-light-sage text-on-light-sage font-label text-label-sm">
            {meta.category}
          </span>
          <span className="px-sm py-xs rounded-full bg-subtle-bg border border-border font-label text-label-sm text-primary">
            {meta.abbreviation}
          </span>
          {!loading && (
            <span className="font-label text-label-sm text-text-secondary">
              {sections.length} provisions
            </span>
          )}
        </div>

        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-primary">
          {meta.name}
        </h1>

        <p className="font-body text-body-lg text-on-surface">{meta.shortSummary}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-md pt-sm border-t border-border">
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-label-lg font-semibold text-primary">Purpose</h2>
            <p className="font-body text-body-md text-text-secondary">{meta.purpose}</p>
          </div>
          <div className="flex flex-col gap-xs">
            <h2 className="font-headline text-label-lg font-semibold text-primary">Scope</h2>
            <p className="font-body text-body-md text-text-secondary">{meta.scope}</p>
          </div>
        </div>

        <div className="flex flex-col gap-xs pt-sm border-t border-border">
          <h2 className="font-headline text-label-lg font-semibold text-primary">
            Important Subject Areas
          </h2>
          <div className="flex flex-wrap gap-sm">
            {meta.subjectAreas.map((area) => (
              <span
                key={area}
                className="px-sm py-xs rounded bg-subtle-bg border border-border font-body text-body-sm text-on-surface"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="bg-surface border border-border rounded-md p-xl flex items-center gap-md">
          <Loader2 className="w-5 h-5 text-primary animate-spin" aria-hidden="true" />
          <span className="font-body text-body-md text-text-secondary">
            Loading {meta.name}...
          </span>
        </div>
      ) : error ? (
        <div role="alert" className="bg-error-bg text-on-error-bg border border-error/30 rounded-md p-md">
          {error}
        </div>
      ) : (
        <>
          {/* B. Important Provisions */}
          {importantProvisions.length > 0 && (
            <section className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-primary">Important Provisions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {importantProvisions.map((sec) => (
                  <Link
                    key={sec.id}
                    to={`/indian-laws/${meta.id}/sections/${sec.id}`}
                    className="bg-surface border border-border rounded-md p-lg flex flex-col justify-between gap-sm hover:border-secondary hover:bg-subtle-bg/30 transition-colors duration-state-change"
                  >
                    <div className="flex flex-col gap-xs">
                      <span className="font-label text-label-sm text-secondary">{sec.number}</span>
                      <h3 className="font-headline text-headline-sm text-on-surface">{sec.title}</h3>
                      <p className="font-body text-body-sm text-text-secondary line-clamp-3">
                        {sec.plainSummary}
                      </p>
                      {sec.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-xs">
                          {sec.keywords.slice(0, 4).map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 rounded-full bg-subtle-bg font-label text-label-sm text-text-secondary"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-xs font-label text-label-sm text-primary pt-xs">
                      <span>Read full section</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* C. Complete Section Explorer */}
          <section className="flex flex-col gap-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <h2 className="font-headline text-headline-md text-primary">
                Complete Section Explorer ({filteredSections.length})
              </h2>
              <div className="relative flex items-center w-full sm:w-80">
                <Search
                  className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="section-search" className="sr-only">
                  Search sections in {meta.name}
                </label>
                <input
                  id="section-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Search section number, title, or keyword..."
                  className="w-full rounded border border-border bg-surface pl-10 pr-9 py-sm font-body text-body-md text-on-surface placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear section search"
                    className="absolute right-3 text-text-secondary hover:text-primary"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {filteredSections.length === 0 ? (
              <div className="bg-surface border border-border rounded-md p-lg text-center flex flex-col items-center gap-sm">
                <p className="font-body text-body-md text-text-secondary">
                  No sections match "{searchQuery}".
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-md py-xs rounded border border-border bg-surface text-primary font-label text-label-sm"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="bg-surface border border-border rounded-md divide-y divide-border">
                {displayedSections.map((sec) => (
                  <Link
                    key={`${sec.id}-${sec.title}`}
                    to={`/indian-laws/${meta.id}/sections/${sec.id}`}
                    className="p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm hover:bg-subtle-bg/50 transition-colors duration-state-change"
                  >
                    <div className="flex flex-col gap-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-sm">
                        <span className="font-label text-label-sm text-primary bg-light-sage px-2 py-0.5 rounded">
                          {sec.number}
                        </span>
                        {sec.chapter && (
                          <span className="font-body text-body-sm text-text-secondary truncate">
                            {sec.chapter}
                          </span>
                        )}
                      </div>
                      <span className="font-headline text-label-lg text-on-surface">{sec.title}</span>
                    </div>
                    <span className="inline-flex items-center gap-xs font-label text-label-sm text-primary shrink-0">
                      <span>View Section</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {visibleCount < filteredSections.length && (
              <div className="flex justify-center pt-sm">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="px-lg py-sm rounded border border-border bg-surface text-primary hover:bg-subtle-bg font-label text-label-lg"
                >
                  Show More Sections ({filteredSections.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <LegalDisclaimer />
    </AppShell>
  );
}
