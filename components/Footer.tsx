'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import { CATEGORY_ORDER, TOOLS, type ToolCategory } from '@/lib/tools';
import Logo from '@/components/Logo';

export default function Footer() {
  const { t } = useLanguage();

  const categoryLabels: Record<ToolCategory, string> = {
    file: t.home.categoryFile,
    image: t.home.categoryImage,
    dev: t.home.categoryDev,
    write: t.home.categoryWrite,
    audio: t.home.categoryAudio,
    fun: t.home.categoryFun,
  };

  return (
    <footer className="border-t border-[var(--color-line)] bg-[var(--color-surface-2)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_3fr] lg:px-8">
        <div className="max-w-sm text-[15px] leading-7 text-[var(--color-ink-3)]">
          <Link href="/" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <p className="mt-2">{t.footer.aboutBody}</p>
          <p className="mt-4">{t.footer.privacyBody}</p>
        </div>

        <div className="columns-2 gap-x-6 sm:columns-3 lg:columns-4">
          {CATEGORY_ORDER.map((cat) => (
            <div key={cat} className="mb-6">
              <p className="mb-1 break-after-avoid text-[14px] font-medium text-[var(--color-ink-2)]">{categoryLabels[cat]}</p>
              <ul>
                {TOOLS.filter((tool) => tool.category === cat).map((tool) => (
                  <li key={tool.slug} className="break-inside-avoid">
                    <Link
                      href={'/' + tool.slug}
                      className="inline-block py-1 text-[14px] leading-5 text-[var(--color-ink-3)] hover:text-[var(--color-accent-deep)] hover:underline"
                    >
                      {t.tools[tool.slug].title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 pb-8 text-[14px] text-[var(--color-ink-3)] sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} functions.codes, {t.footer.copyright}</p>
        <p>
          {t.footer.builtBy}{' '}
          <a
            href="https://www.linkedin.com/in/natthanarong-tiangjit/"
            target="_blank"
            rel="noopener noreferrer"
            title={t.footer.followLinkedIn}
            className="inline-flex min-h-11 items-center font-medium text-[var(--color-ink)] underline underline-offset-4 hover:text-[var(--color-accent-deep)]"
          >
            {t.footer.author}
          </a>
        </p>
      </div>
    </footer>
  );
}
