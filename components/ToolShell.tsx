'use client';

import { ReactNode, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import ToolRow from '@/components/ToolRow';
import { useT } from '@/lib/i18n/LanguageProvider';
import { getRelatedTools } from '@/lib/tools';
import { recordToolVisit } from '@/lib/useRecentTools';

type ToolShellProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  /** Page max-width: narrow / wide / xwide */
  width?: 'narrow' | 'wide' | 'xwide';
  children: ReactNode;
  /** Optional toolbar slot rendered on the right of the title */
  actions?: ReactNode;
};

const widthMap = {
  narrow: 'max-w-3xl',
  wide: 'max-w-6xl',
  xwide: 'max-w-7xl',
};

export default function ToolShell({
  icon, title, subtitle, width = 'wide', children, actions,
}: ToolShellProps) {
  const t = useT();
  const pathname = usePathname();
  const slug = pathname?.replace(/^\//, '') ?? '';

  useEffect(() => {
    if (slug) recordToolVisit(slug);
  }, [slug]);

  return (
    <div className={`${widthMap[width]} mx-auto px-4 pb-16 pt-4 sm:px-6 sm:pt-8 lg:px-8`}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-[14px] text-[var(--color-ink-3)] hover:text-[var(--color-accent-deep)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            {t.common.allTools}
          </Link>
          <h1 className="mt-1 flex items-center gap-3 text-[28px] leading-[1.35] text-[var(--color-ink-2)] sm:text-[34px]">
            <span className="flex-shrink-0 text-[var(--color-accent)]" aria-hidden>{icon}</span>
            {title}
          </h1>
          <p className="mt-2 max-w-[68ch] text-[16px] leading-7 text-[var(--color-ink-3)]">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
      </div>

      <div className="ruler mb-6 mt-6 text-[var(--color-accent)]/45" aria-hidden />

      {children}

      <RelatedTools slug={slug} />
    </div>
  );
}

function RelatedTools({ slug }: { slug: string }) {
  const t = useT();
  const related = getRelatedTools(slug, 3);
  if (related.length === 0) return null;

  return (
    <div className="mt-16 border-t border-[var(--color-line)] pt-6">
      <h2 className="mb-2 px-3 text-[18px] text-[var(--color-ink-2)]">{t.common.relatedTools}</h2>
      <div className="grid gap-x-4 sm:grid-cols-3">
        {related.map((tool) => <ToolRow key={tool.slug} tool={tool} />)}
      </div>
    </div>
  );
}

/* ─── shared sub-pieces ─── */

export function ToolCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function PrimaryButton({
  children, onClick, disabled, type = 'button', className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 min-h-11 bg-[var(--color-accent)] text-white text-[15px] font-medium hover:bg-[var(--color-accent-deep)] disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children, onClick, disabled, className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 min-h-11 bg-white text-[var(--color-ink-2)] text-[15px] font-medium border border-[var(--color-line-strong)] hover:border-[var(--color-ink-2)] disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children, onClick, disabled, className = '', tone = 'default',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  tone?: 'default' | 'danger';
}) {
  const toneCls =
    tone === 'danger'
      ? 'text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]'
      : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium ${toneCls} disabled:opacity-40 transition-colors duration-200 ${className}`}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 mb-2">
      <label className="text-[14px] font-medium text-[var(--color-ink-2)]">
        {children}
      </label>
      {hint && <span className="text-[13px] text-[var(--color-ink-3)]">{hint}</span>}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full h-11 px-4 rounded-xl bg-white border border-[var(--color-line-strong)] text-[15px] text-[var(--color-ink-2)] ${props.className ?? ''}`}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-white border border-[var(--color-line-strong)] text-[15px] text-[var(--color-ink-2)] resize-none ${props.className ?? ''}`}
    />
  );
}

export function SegmentedControl<T extends string>({
  options, value, onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex max-w-full overflow-x-auto rounded-lg bg-[var(--color-surface-3)] p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={opt.value === value}
          onClick={() => onChange(opt.value)}
          className={`min-h-10 whitespace-nowrap rounded-[4px] px-4 text-[14px] font-medium focus-visible:-outline-offset-2 ${opt.value === value ? 'bg-white text-[var(--color-ink-2)] shadow-soft' : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)]'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
