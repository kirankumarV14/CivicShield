import { Scale } from 'lucide-react';

export function LegalDisclaimer({ className = '' }: { className?: string }) {
  return (
    <section
      aria-label="Legal Disclaimer"
      className={`bg-subtle-bg border border-border rounded p-md flex items-start gap-sm ${className}`}
    >
      <Scale className="w-4 h-4 text-text-secondary shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex flex-col gap-xs">
        <h2 className="font-label text-label-lg text-on-surface">Legal Disclaimer</h2>
        <p className="font-body text-body-sm text-text-secondary text-pretty">
          This platform provides general legal information for educational purposes and is not a
          substitute for advice from a qualified legal professional. Laws and their application may
          depend on individual circumstances.
        </p>
      </div>
    </section>
  );
}
