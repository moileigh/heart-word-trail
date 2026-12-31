import { Award } from 'lucide-react';

interface CertificateBannerProps {
  title: string;
  description: string;
  buttonLabel: string;
  onOpenCertificate: () => void;
}

export function CertificateBanner({
  title,
  description,
  buttonLabel,
  onOpenCertificate,
}: CertificateBannerProps) {
  return (
    <section className="rounded-2xl border-2 sticker-grand-shiny p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
      <div className="relative z-10 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-surface/90 border border-amber/40 text-amber flex items-center justify-center shrink-0">
          <Award size={26} />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-ink">{title}</h2>
          <p className="text-sm text-ink-muted">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenCertificate}
        className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Award size={16} />
        {buttonLabel}
      </button>
    </section>
  );
}
