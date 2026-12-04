import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Home as HomeIcon,
  Landmark,
  Lock,
  Shield,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { AudioRecordButton } from '../components/AudioRecordButton';
import { KNOW_YOUR_RIGHTS_FAQS } from '../data/knowYourRightsFaq';
import { useToast } from '../context/ToastContext';

const LEGAL_TOPICS = [
  {
    id: 'employment',
    title: 'Employment & Labour',
    description: 'Salary, termination and workplace rights.',
    icon: Briefcase,
    suggestedQuestion:
      'What can I do if my employer withholds my salary or terminates me without notice?',
  },
  {
    id: 'property',
    title: 'Property & Housing',
    description: 'Rental agreements, ownership and property disputes.',
    icon: HomeIcon,
    suggestedQuestion:
      'What should I know if a landlord threatens eviction or withholds my security deposit?',
  },
  {
    id: 'family',
    title: 'Family Matters',
    description: 'Marriage, divorce and maintenance.',
    icon: Users,
    suggestedQuestion:
      'What are the legal conditions for marriage, divorce, and maintenance under Indian law?',
  },
  {
    id: 'consumer',
    title: 'Consumer Rights',
    description: 'Fraud, defective products and consumer complaints.',
    icon: ShoppingBag,
    suggestedQuestion:
      'What legal action can I take if someone cheats me or sells a defective product?',
  },
  {
    id: 'financial',
    title: 'Financial Disputes',
    description: 'Loans, recovery and cheque bounce disputes.',
    icon: Landmark,
    suggestedQuestion:
      'What can I do if a cheque issued to me bounces due to insufficient funds?',
  },
  {
    id: 'criminal',
    title: 'Criminal Law',
    description: 'Police complaints, FIRs and criminal law information.',
    icon: Shield,
    suggestedQuestion:
      'How do I file an FIR and what are my rights during police questioning under BNSS?',
  },
];

const PREVIEW_FAQ_IDS = [
  'faq-cheque-dishonour',
  'faq-police-questioning-arrest',
  'faq-hindu-marriage-conditions',
];

export function DashboardPage() {
  const [question, setQuestion] = useState('');
  const [validationError, setValidationError] = useState('');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const previewFaqs = KNOW_YOUR_RIGHTS_FAQS.filter((f) => PREVIEW_FAQ_IDS.includes(f.id));

  const goToConsultation = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setValidationError('Please describe your legal concern before continuing.');
      showToast('Please enter a legal question.', 'error');
      return;
    }
    setValidationError('');
    navigate('/consultation', {
      state: { initialQuestion: trimmed, topic: 'General Legal Query' },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goToConsultation(question);
  };

  return (
    <AppShell pageTitle="Dashboard">
      <div className="flex flex-col gap-8 md:gap-section">
        {/* Welcome & Primary Legal Query Composer */}
        <section className="flex flex-col gap-5 md:gap-lg">
          <div className="max-w-2xl flex flex-col gap-sm">
            <div className="flex items-center gap-3 mb-1">
              <img
                src="/logo.jpg"
                alt="CivicShield logo"
                className="w-10 h-10 md:w-11 md:h-11 rounded object-cover border border-border bg-surface shrink-0"
              />
              <span className="font-headline text-headline-sm md:text-headline-md text-primary tracking-tight">
                CivicShield
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-primary text-balance">
              Legal guidance, made understandable.
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-text-secondary text-pretty">
              Understand your rights, explore Indian laws, and discover practical next steps for your
              legal concerns.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-border rounded-md p-4 sm:p-lg flex flex-col gap-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="legal-query-input"
                className="font-headline text-headline-sm text-on-surface"
              >
                What can we help you with?
              </label>
              <span className="font-label text-label-sm text-text-secondary">
                Text or voice supported
              </span>
            </div>

            <div className="relative">
              <textarea
                id="legal-query-input"
                rows={4}
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (validationError) setValidationError('');
                }}
                placeholder="Describe your legal concern in simple words or tap the mic to speak..."
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? 'query-error' : undefined}
                className="w-full rounded border border-border bg-background/50 px-3.5 py-3 pr-14 md:px-md md:py-md md:pr-14 font-body text-body-md md:text-body-lg text-on-surface placeholder:text-text-secondary focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-y"
              />
              <div className="absolute right-2.5 bottom-2.5">
                <AudioRecordButton
                  onTranscribed={(text) => {
                    setQuestion(text);
                    goToConsultation(text);
                  }}
                />
              </div>
            </div>

            {validationError && (
              <p id="query-error" role="alert" className="font-body text-body-sm text-error">
                {validationError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 pt-xs">
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-2.5 md:py-sm rounded bg-primary text-on-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Get Legal Guidance</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start gap-2 pt-xs border-t border-border text-text-secondary">
              <Lock className="w-4 h-4 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm">
                Your queries are private and not permanently stored. CivicShield provides general
                legal information based on Indian statutes and does not replace a qualified advocate.
              </p>
            </div>
          </form>
        </section>

        {/* Explore Legal Topics (6 Category Cards) */}
        <section className="flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm md:text-headline-md text-on-background">
              Explore legal topics
            </h2>
            <Link
              to="/indian-laws"
              className="font-label text-label-md md:text-label-lg text-primary hover:text-secondary inline-flex items-center gap-xs"
            >
              <span>Browse Indian Laws</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-md items-stretch">
            {LEGAL_TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() =>
                    navigate('/consultation', {
                      state: {
                        initialQuestion: topic.suggestedQuestion,
                        topic: topic.title,
                      },
                    })
                  }
                  className="text-left h-full bg-surface border border-border rounded-md p-4 md:p-lg flex flex-col gap-sm hover:border-secondary hover:bg-subtle-bg/40 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center gap-sm">
                    <span className="w-9 h-9 rounded bg-light-sage text-primary inline-flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-headline text-headline-sm text-on-surface">{topic.title}</h3>
                  </div>
                  <p className="font-body text-body-sm text-text-secondary">{topic.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Know Your Rights Preview */}
        <section className="w-full flex justify-center">
          <div className="w-full max-w-xl flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm md:text-headline-md text-on-background">
                Know Your Rights
              </h2>
              <Link
                to="/know-your-rights"
                className="font-label text-label-lg text-primary hover:text-secondary"
              >
                Explore library
              </Link>
            </div>
            <div className="bg-surface border border-border rounded-md divide-y divide-border">
              {previewFaqs.map((faq) => (
                <Link
                  key={faq.id}
                  to={`/know-your-rights?faq=${encodeURIComponent(faq.id)}`}
                  className="px-4 py-3.5 md:px-lg md:py-md flex flex-col gap-xs hover:bg-subtle-bg/50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="font-label text-label-sm text-secondary">{faq.category}</span>
                  <span className="font-label text-label-lg text-on-surface">{faq.question}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
