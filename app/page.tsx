'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import { translations } from '@/lib/i18n/translations';
import { CATEGORY_ORDER, TOOLS, getTool, type ToolCategory, type ToolDef } from '@/lib/tools';
import { useRecentTools } from '@/lib/useRecentTools';
import { cn } from '@/lib/utils';
import MatObjects from '@/components/MatObjects';
import ToolRow from '@/components/ToolRow';

function normalize(s: string): string {
  return s.normalize('NFC').toLowerCase();
}

function buildSearchEntries() {
  return TOOLS.map((tool) => {
    const th = translations.th.tools[tool.slug];
    const en = translations.en.tools[tool.slug];
    const haystack = normalize(
      [
        tool.slug,
        tool.slug.replace(/-/g, ' '),
        th.title, th.desc,
        en.title, en.desc,
        ...tool.aliases,
      ].join(' ')
    );
    return { tool, haystack };
  });
}

const SEARCH_ENTRIES = buildSearchEntries();

function tokenize(q: string): string[] {
  const norm = normalize(q.trim());
  if (!norm) return [];
  const matches = norm.match(/[฀-๿]+|[a-z0-9_./%-]+/g);
  return matches ? matches.filter(Boolean) : [];
}

export default function Home() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');
  const recents = useRecentTools()
    .map((slug) => getTool(slug))
    .filter((x): x is ToolDef => Boolean(x))
    .slice(0, 5);

  const labels: Record<ToolCategory | 'all', string> = {
    all: t.home.categoryAll,
    file: t.home.categoryFile,
    image: t.home.categoryImage,
    dev: t.home.categoryDev,
    write: t.home.categoryWrite,
    audio: t.home.categoryAudio,
    fun: t.home.categoryFun,
  };

  const matched = useMemo(() => {
    const tokens = tokenize(query);
    return SEARCH_ENTRIES
      .filter((e) => tokens.every((tok) => e.haystack.includes(tok)))
      .map((e) => e.tool);
  }, [query]);

  const groups = CATEGORY_ORDER
    .filter((key) => category === 'all' || key === category)
    .map((key) => ({ key, items: matched.filter((tool) => tool.category === key) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <section className="mat relative overflow-hidden rounded-2xl">
        <div className="ruler text-white/60" aria-hidden />
        <div className="grid items-center gap-6 px-5 pb-6 pt-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pb-8 lg:pt-6">
          <div>
            <h1 className="text-[32px] leading-[1.35] sm:text-[40px] lg:text-[44px]">
              <span className="block">{t.home.heading1}</span>
              <span className="block">{t.home.heading2}</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[16px] leading-7 text-white/90">{t.home.lead}</p>

            <div className="field mt-6 flex max-w-lg items-center rounded-lg bg-white text-[var(--color-ink-2)]">
              <Search className="ml-4 h-[18px] w-[18px] flex-shrink-0 text-[var(--color-ink-3)]" strokeWidth={1.5} aria-hidden />
              <input
                type="search"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQuery('');
                  if (e.key === 'Enter') document.getElementById('tools')?.scrollIntoView();
                }}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.common.search}
                className="h-[52px] w-full min-w-0 bg-transparent px-3 text-[16px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.common.clear}
                  className="mr-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-md text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)]"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </button>
              )}
            </div>
            <p className="mt-3 text-[14px] text-white/90">{t.home.tagline}</p>
          </div>
          <MatObjects className="mx-auto h-auto w-full max-w-[600px]" />
        </div>
      </section>

      <section id="tools" className="scroll-mt-20 pt-6">
        <h2 className="sr-only">{t.common.allTools}</h2>

        <div role="group" aria-label={t.common.browseByType} className="flex flex-wrap gap-1">
          {(['all', ...CATEGORY_ORDER] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === category}
              onClick={() => setCategory(key)}
              className={cn(
                'h-11 rounded-lg px-4 text-[15px] font-medium',
                key === category
                  ? 'bg-[var(--color-ink-2)] text-white'
                  : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-3)]'
              )}
            >
              {labels[key]}
            </button>
          ))}
        </div>

        {recents.length > 0 && !query && category === 'all' && (
          <p className="mt-4 flex flex-wrap items-center gap-x-5 px-3 text-[14px] text-[var(--color-ink-3)]">
            {t.common.recentTools}
            {recents.map((tool) => (
              <Link
                key={tool.slug}
                href={'/' + tool.slug}
                className="inline-flex min-h-11 items-center font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-deep)] hover:underline"
              >
                {t.tools[tool.slug].title}
              </Link>
            ))}
          </p>
        )}

        <p className="sr-only" role="status">
          {query ? `${groups.reduce((n, g) => n + g.items.length, 0)} ${t.common.toolsUnit}` : ''}
        </p>

        {groups.length === 0 && (
          <div className="px-3 py-16">
            <p className="text-[18px] font-medium text-[var(--color-ink-2)]">
              {t.common.noToolFound} “{query}”
            </p>
            <p className="mt-1 text-[15px] text-[var(--color-ink-3)]">{t.common.noToolHint}</p>
            <button
              type="button"
              onClick={() => { setQuery(''); setCategory('all'); }}
              className="mt-5 h-11 rounded-lg bg-[var(--color-accent)] px-5 text-[15px] font-medium text-white hover:bg-[var(--color-accent-deep)]"
            >
              {t.common.allTools}
            </button>
          </div>
        )}

        {groups.map((g) => (
          <div
            key={g.key}
            className="mt-4 grid gap-x-6 border-t border-[var(--color-line)] pt-4 md:grid-cols-[10rem_1fr]"
          >
            <h3 className="px-3 py-2 text-[18px] text-[var(--color-ink-2)] md:py-3 md:leading-6">{labels[g.key]}</h3>
            <div className="grid gap-x-4 sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((tool) => <ToolRow key={tool.slug} tool={tool} />)}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-16 grid gap-x-6 gap-y-2 border-t border-[var(--color-line)] px-3 py-12 md:grid-cols-2">
        <h2 className="text-[28px] leading-[1.35] text-[var(--color-ink-2)]">{t.home.privacyTitle}</h2>
        <p className="max-w-[56ch] text-[16px] leading-7 text-[var(--color-ink-3)]">{t.home.privacyBody}</p>
      </section>
    </div>
  );
}
