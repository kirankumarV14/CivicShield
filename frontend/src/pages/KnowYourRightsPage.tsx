import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { LegalDisclaimer } from '../components/LegalDisclaimer';
import { FAQ_CATEGORIES, KNOW_YOUR_RIGHTS_FAQS } from '../data/knowYourRightsFaq';
import { FaqCategory } from '../types/legal';

export function KnowYourRightsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const faqParam = searchParams.get('faq');
    if (faqParam) {
      setExpandedIds((prev) => ({ ...prev, [faqParam]: true }));
      const el = document.getElementById(faqParam);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [searchParams]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KNOW_YOUR_RIGHTS_FAQS.filter((faq) => {
      const matchesCat = selectedCategory === 'All' || faq.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const inQuestion = faq.question.toLowerCase().includes(q);
      const inAnswer = faq.answer.toLowerCase().includes(q);
      const inCategory = faq.category.toLowerCase().includes(q);
      const inTopics = faq.relatedTopics.some((t) => t.toLowerCase().includes(q));
      const inLaws = faq.relatedLaws.some(
        (l) =>
          l.actName.toLowerCase().includes(q) ||
          l.sectionNumber.toLowerCase().includes(q) ||
          l.label.toLowerCase().includes(q)
      );

      return inQuestion || inAnswer || inCategory || inTopics || inLaws;
    });
  }, [searchQuery, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <AppShell pageTitle="Know Your Rights">
      {/* Page Header */}
      <div className="flex flex-col gap-xs max-w-2xl">
        <h1 className="font-headline text-headline-lg text-primary">Know Your Rights</h1>
        <p className="font-body text-body-lg text-text-secondary">
          Explore prebuilt legal awareness FAQs grounded in the Indian legal reference library.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-surface border border-border rounded-md p-4 md:p-md flex flex-col gap-md">
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="faq-search" className="sr-only">
            Search Know Your Rights FAQs
          </label>
          <input
            id="faq-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions, answers, or sections..."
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

        {/* Category Filter Chips (scrollable on mobile, wrapped on desktop) */}
        <div
          className="flex flex-nowrap overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 items-center gap-2"
          role="tablist"
          aria-label="Filter FAQs by category"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`shrink-0 whitespace-nowrap px-3.5 py-xs rounded font-label text-label-sm transition-colors duration-state-change ${
              selectedCategory === 'All'
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-border text-on-surface hover:bg-subtle-bg'
            }`}
          >
            All ({KNOW_YOUR_RIGHTS_FAQS.length})
          </button>
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 whitespace-nowrap px-3.5 py-xs rounded font-label text-label-sm transition-colors duration-state-change ${
                selectedCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-border text-on-surface hover:bg-subtle-bg'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion List */}
      {filteredFaqs.length === 0 ? (
        <div className="bg-surface border border-border rounded-md p-xl text-center flex flex-col items-center gap-sm">
          <p className="font-headline text-headline-sm text-on-surface">
            No matching questions found
          </p>
          <p className="font-body text-body-md text-text-secondary">
            Try clearing your search or selecting a different category, or ask the AI directly.
          </p>
          <div className="flex flex-wrap gap-sm pt-sm">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-md py-sm rounded border border-border bg-surface text-primary hover:bg-subtle-bg font-label text-label-lg"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() =>
                navigate('/consultation', {
                  state: { initialQuestion: searchQuery.trim() || undefined },
                })
              }
              className="px-md py-sm rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
            >
              Ask AI Instead
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-md">
          {filteredFaqs.map((faq) => {
            const isOpen = Boolean(expandedIds[faq.id]);
            return (
              <article
                id={faq.id}
                key={faq.id}
                className="bg-surface border border-border rounded-md overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${faq.id}-panel`}
                  onClick={() => toggleExpand(faq.id)}
                  className="w-full text-left px-lg py-md flex items-start justify-between gap-md hover:bg-subtle-bg/40 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex flex-col gap-xs">
                    <div className="flex flex-wrap items-center gap-sm">
                      <span className="px-sm py-xs rounded-full bg-light-sage text-on-light-sage font-label text-label-sm">
                        {faq.category}
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {faq.question}
                    </h2>
                  </div>
                  <span className="text-text-secondary shrink-0 mt-1">
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`${faq.id}-panel`}
                    className="px-lg pb-lg pt-sm border-t border-border flex flex-col gap-md"
                  >
                    <p className="font-body text-body-md text-on-surface leading-relaxed">
                      {faq.answer}
                    </p>

                    {/* Related Laws & Sections */}
                    {faq.relatedLaws.length > 0 && (
                      <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-text-secondary">
                          Related Laws & Sections
                        </span>
                        <div className="flex flex-wrap gap-sm">
                          {faq.relatedLaws.map((ref) => (
                            <Link
                              key={`${faq.id}-${ref.lawId}-${ref.sectionNumber}`}
                              to={`/indian-laws/${ref.lawId}/sections/${encodeURIComponent(ref.sectionNumber)}`}
                              className="inline-flex items-center gap-xs px-sm py-xs rounded bg-subtle-bg border border-border text-primary hover:bg-light-sage font-label text-label-sm transition-colors duration-state-change"
                            >
                              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{ref.label}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Related Topics */}
                    {faq.relatedTopics.length > 0 && (
                      <div className="flex flex-wrap items-center gap-xs">
                        <span className="font-label text-label-sm text-text-secondary mr-1">
                          Topics:
                        </span>
                        {faq.relatedTopics.map((topic) => (
                          <span
                            key={topic}
                            className="px-sm py-0.5 rounded-full bg-background border border-border font-body text-body-sm text-text-secondary"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Ask AI Action */}
                    <div className="pt-sm border-t border-border flex flex-wrap items-center justify-between gap-md">
                      <span className="font-body text-body-sm text-text-secondary">
                        Need guidance tailored to your situation?
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/consultation', {
                            state: {
                              initialQuestion: faq.aiPrompt,
                              topic: faq.category,
                            },
                          })
                        }
                        className="inline-flex items-center gap-xs px-md py-sm rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
                      >
                        <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                        <span>Ask AI about this</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <LegalDisclaimer />
    </AppShell>
  );
}
