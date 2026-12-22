'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import { openCommandPalette } from '@/components/CommandPalette';
import Logo from '@/components/Logo';

export default function Navbar() {
  const pathname = usePathname();
  const { locale, toggle, t } = useLanguage();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [
    { href: '/', label: t.nav.tools },
    { href: '/file-converter', label: t.nav.fileConverter },
    { href: '/bgrm', label: t.nav.bgrm },
    { href: '/qr-generator', label: t.nav.qr },
  ].map((link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setOpen(false)}
      aria-current={pathname === link.href ? 'page' : undefined}
      className={cn(
        'flex min-h-11 items-center rounded-lg px-3 text-[15px]',
        pathname === link.href
          ? 'font-medium text-[var(--color-accent)]'
          : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-3)]'
      )}
    >
      {link.label}
    </Link>
  ));

  return (
    <nav className="sticky top-0 z-sticky bg-[var(--color-page)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="mr-4 flex min-h-11 items-center">
          <Logo />
        </Link>

        <div className="hidden lg:flex">{links}</div>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={t.common.search}
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 text-[15px] text-[var(--color-ink)] hover:bg-[var(--color-surface-3)]"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
            <span className="hidden sm:inline">{t.common.search}</span>
            <kbd className="hidden rounded border border-[var(--color-line)] bg-white px-1.5 text-[12px] leading-5 text-[var(--color-ink-3)] md:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggle}
            lang={locale === 'th' ? 'en' : 'th'}
            aria-label={locale === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'}
            className="h-11 min-w-11 rounded-lg px-3 text-[15px] text-[var(--color-ink)] hover:bg-[var(--color-surface-3)]"
          >
            {locale === 'th' ? 'EN' : 'ไทย'}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-surface-3)] lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 border-b border-[var(--color-line)] bg-[var(--color-page)] px-4 pb-4 sm:px-6 lg:hidden">
          {links}
        </div>
      )}
    </nav>
  );
}
