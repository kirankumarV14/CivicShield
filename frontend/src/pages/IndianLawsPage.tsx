import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Info, Loader2, Search, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { LegalDisclaimer } from '../components/LegalDisclaimer';
import { LAWS_CATALOG } from '../data/lawsCatalog';
import { loadAllLawsSections } from '../services/lawLoader';
import { LawId, LegalSection } from '../types/legal';

export function IndianLawsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [allSections, setAllSections] = useState<Record<LawId, LegalSection[]> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loadAllLawsSections()
      .then((data) => {
        if (mounted) {
          setAllSections(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load legal statutes.');
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(LAWS_CATALOG.map((l) => l.category)))],
    []
  );

  const filteredLaws = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LAWS_CATALOG.filter((law) => {
      const catOk = categoryFilter === 'All' || law.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;

      const metaMatch =
        law.name.toLowerCase().includes(q) ||
        law.abbreviation.toLowerCase().includes(q) ||
        law.shortSummary.toLowerCase().includes(q) ||
        law.category.toLowerCase().includes(q);

      if (metaMatch) return true;
      if (!allSections) return false;

      return allSections[law.id]?.some(
        (sec) =>
          sec.number.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q) ||
          sec.originalText.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter, allSections]);

  const matchingSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || q.length < 2 || !allSections) return [];
    const matches: LegalSection[] = [];
    for (const law of filteredLaws) {
      const secs = allSections[law.id] ?? [];
      for (const sec of secs) {
        if (
          sec.number.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q) ||
          sec.originalText.toLowerCase().includes(q)
        ) {
          matches.push(sec);
          if (matches.length >= 25) return matches;
        }
      }
    }
    return matches;
  }, [searchQuery, filteredLaws, allSections]);

  return (
    <AppShell pageTitle="Indian Laws">
      <div className="flex flex-col gap-xs max-w-2xl">
        <h1 className="font-headline text-headline-lg text-primary">Indian Laws</h1>
        <p className="font-body text-body-lg text-text-secondary">
          Browse Indian legal statutes and statutory provisions included in this knowledge base.
        </p>
      </div>

      {/* Info Notice */}
      <div className="bg-info-bg text-on-info-bg border border-info/20 rounded-md px-md py-sm flex items-center gap-sm">
        <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
        <p className="font-body text-body-sm">
          Statutory provisions and section counts are sourced from Indian legal texts for educational
          reference. Always verify against official gazette publications.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-surface border border-border rounded-md p-md grid grid-cols-1 md:grid-cols-12 gap-md items-center">
        <div className="md:col-span-8 relative flex items-center">
          <Search
            className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="indian-laws-search" className="sr-only">
            Search Indian Laws and sections
          </label>
          <input
            id="indian-laws-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Act name, abbreviation (BNS, BNSS, NI Act), section number, or keyword..."
            className="w-full rounded border border-border bg-background/50 pl-10 pr-10 py-sm font-body text-body-md text-on-surface placeholder:text-text-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 text-text-secondary hover:text-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-4">
          <label htmlFor="law-category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="law-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded border border-border bg-surface px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="bg-error-bg text-on-error-bg border border-error/30 rounded-md p-md">
          {loadError}
        </div>
      )}

      {/* 8 Legal Source Cards */}
      {filteredLaws.length === 0 ? (
        <div className="bg-surface border border-border rounded-md p-xl text-center flex flex-col items-center gap-sm">
          <p className="font-headline text-headline-sm text-on-surface">No matching Acts found</p>
          <p className="font-body text-body-md text-text-secondary">
            Try another keyword or clear your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
            }}
            className="mt-xs px-md py-sm rounded border border-border bg-surface text-primary hover:bg-subtle-bg font-label text-label-lg"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md items-stretch">
          {filteredLaws.map((law) => {
            const count = allSections?.[law.id]?.length;
            return (
              <article
                key={law.id}
                className="h-full bg-surface border border-border rounded-md p-4 md:p-lg flex flex-col justify-between gap-md"
              >
                <div className="flex flex-col gap-sm">
                  <div className="flex flex-wrap items-center justify-between gap-sm">
                    <span className="px-sm py-xs rounded-full bg-light-sage text-on-light-sage font-label text-label-sm">
                      {law.category}
                    </span>
                    <span className="px-sm py-xs rounded-full bg-subtle-bg border border-border font-label text-label-sm text-primary">
                      {law.abbreviation}
                    </span>
                  </div>

                  <h2 className="font-headline text-headline-sm text-on-surface">{law.name}</h2>
                  <p className="font-body text-body-md text-text-secondary">{law.shortSummary}</p>
                </div>

                <footer className="pt-sm border-t border-border flex items-center justify-between gap-md">
                  <span className="inline-flex items-center gap-xs font-label text-label-sm text-text-secondary">
                    {loading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>Counting provisions...</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{count ?? 0} provisions</span>
                      </>
                    )}
                  </span>

                  <Link
                    to={`/indian-laws/${law.id}`}
                    className="inline-flex items-center gap-xs px-md py-xs rounded border border-border bg-surface text-primary hover:bg-light-sage font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* Direct Matching Sections across Acts when searching */}
      {matchingSections.length > 0 && (
        <section className="flex flex-col gap-md">
          <h2 className="font-headline text-headline-md text-primary">
            Matching Provisions ({matchingSections.length}
            {matchingSections.length === 25 ? '+' : ''})
          </h2>
          <div className="bg-surface border border-border rounded-md divide-y divide-border">
            {matchingSections.map((sec) => (
              <Link
                key={`${sec.lawId}-${sec.id}`}
                to={`/indian-laws/${sec.lawId}/sections/${sec.id}`}
                className="p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm hover:bg-subtle-bg/50 transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-xs min-w-0">
                  <span className="font-label text-label-sm text-secondary">
                    {sec.abbreviation} • {sec.number}
                  </span>
                  <span className="font-headline text-label-lg text-on-surface">{sec.title}</span>
                  <span className="font-body text-body-sm text-text-secondary line-clamp-2">
                    {sec.plainSummary}
                  </span>
                </div>
                <span className="font-label text-label-sm text-primary shrink-0 inline-flex items-center gap-xs">
                  <span>Open Section</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <LegalDisclaimer />
    </AppShell>
  );
}
