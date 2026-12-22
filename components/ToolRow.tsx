'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import type { ToolDef } from '@/lib/tools';

export default function ToolRow({ tool }: { tool: ToolDef }) {
  const { t } = useLanguage();
  const text = t.tools[tool.slug];
  const Icon = tool.icon;
  return (
    <Link
      href={'/' + tool.slug}
      className="group flex items-start gap-3 rounded-lg px-3 py-3 hover:bg-[var(--color-accent-soft)]"
    >
      <Icon
        className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 text-[var(--color-ink-4)] group-hover:text-[var(--color-accent)]"
        strokeWidth={1.5}
        aria-hidden
      />
      <span className="min-w-0">
        <span className="block text-[15px] font-medium leading-6 text-[var(--color-ink-2)] group-hover:text-[var(--color-accent-deep)]">
          {text.title}
          {'isNew' in tool && (
            <span className="ml-2 text-[12px] font-normal text-[var(--color-accent)]">{t.common.newBadge}</span>
          )}
        </span>
        <span className="block text-[13.5px] leading-5 text-[var(--color-ink-3)]">{text.desc}</span>
      </span>
    </Link>
  );
}
