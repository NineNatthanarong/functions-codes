'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageProvider';
import type { ToolKey } from '@/lib/tools';

/** Encodes https://functions.codes */
const QR_PATH =
  'M0 0h7v1h-7zM8 0h1v1h-1zM10 0h1v1h-1zM12 0h2v1h-2zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h5v1h-5zM16 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h3v1h-3zM13 2h1v1h-1zM15 2h2v1h-2zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h5v1h-5zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h2v1h-2zM14 4h3v1h-3zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h2v1h-2zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM10 7h1v1h-1zM12 7h1v1h-1zM15 7h2v1h-2zM0 8h4v1h-4zM6 8h1v1h-1zM8 8h1v1h-1zM10 8h3v1h-3zM14 8h4v1h-4zM20 8h3v1h-3zM24 8h1v1h-1zM0 9h1v1h-1zM2 9h2v1h-2zM7 9h1v1h-1zM10 9h1v1h-1zM12 9h2v1h-2zM16 9h2v1h-2zM19 9h1v1h-1zM23 9h1v1h-1zM0 10h5v1h-5zM6 10h2v1h-2zM9 10h5v1h-5zM16 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM9 11h2v1h-2zM13 11h3v1h-3zM17 11h1v1h-1zM21 11h2v1h-2zM2 12h2v1h-2zM6 12h1v1h-1zM8 12h3v1h-3zM12 12h3v1h-3zM17 12h2v1h-2zM20 12h1v1h-1zM22 12h3v1h-3zM2 13h4v1h-4zM7 13h1v1h-1zM11 13h2v1h-2zM14 13h7v1h-7zM24 13h1v1h-1zM1 14h1v1h-1zM4 14h3v1h-3zM10 14h2v1h-2zM13 14h2v1h-2zM17 14h2v1h-2zM20 14h1v1h-1zM22 14h2v1h-2zM0 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM15 15h1v1h-1zM19 15h2v1h-2zM24 15h1v1h-1zM3 16h1v1h-1zM5 16h3v1h-3zM10 16h1v1h-1zM12 16h2v1h-2zM15 16h10v1h-10zM8 17h1v1h-1zM10 17h1v1h-1zM13 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1zM24 17h1v1h-1zM0 18h7v1h-7zM10 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h3v1h-3zM0 19h1v1h-1zM6 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM15 19h2v1h-2zM20 19h1v1h-1zM24 19h1v1h-1zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM9 20h1v1h-1zM14 20h1v1h-1zM16 20h6v1h-6zM23 20h1v1h-1zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM8 21h1v1h-1zM10 21h1v1h-1zM14 21h2v1h-2zM17 21h2v1h-2zM20 21h5v1h-5zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM13 22h3v1h-3zM17 22h2v1h-2zM20 22h1v1h-1zM22 22h2v1h-2zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h8v1h-8zM20 23h1v1h-1zM22 23h1v1h-1zM0 24h7v1h-7zM8 24h2v1h-2zM11 24h2v1h-2zM17 24h1v1h-1zM19 24h6v1h-6z';

const WHEEL = ['#f4dc6b', '#e2703a', '#1d4e89', '#f3f0e6', '#a3315b', '#58a58a'];
const MANGO = ['#f3b01c', '#e2703a', '#58813a', '#f7cdbf', '#6b3f1d'];

/** What the tools make, lying on the mat. Each piece opens its tool. */
export default function MatObjects({ className }: { className?: string }) {
  const { t } = useLanguage();

  const piece = (slug: ToolKey, transform: string, children: ReactNode) => (
    <Link href={'/' + slug} aria-label={t.tools[slug].title} className="mat-piece">
      <title>{t.tools[slug].title}</title>
      <g transform={transform}>{children}</g>
    </Link>
  );

  return (
    <svg viewBox="0 0 600 360" className={className} role="group" aria-label={t.common.allTools}>
      <defs>
        <pattern id="mat-checker" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 0h16v16H0z" fill="#fff" />
          <path d="M0 0h8v8H0zM8 8h8v8H8z" fill="#d9dedb" />
        </pattern>
      </defs>

      {/* Two PDF pages */}
      {piece('pdf-tools', 'translate(392 26) rotate(5)', (
        <>
          <path d="M10 8h118v158H10z" fill="#d5ddd8" />
          <path d="M0 0h118v158H0z" fill="#fff" />
          <path d="M14 18h58v8H14z" fill="#25302a" />
          <path d="M14 40h90v4H14zM14 52h84v4H14zM14 64h90v4H14zM14 76h50v4H14z" fill="#b9c2bc" />
          <path d="M14 94h90v44H14z" fill="#eff1ef" />
          <path d="M22 130v-12h12v12zM42 130v-20h12v20zM62 130v-15h12v15zM82 130v-28h12v28z" fill="#1d4e89" />
        </>
      ))}

      {/* A photo, half its background already removed */}
      {piece('bgrm', 'translate(96 34) rotate(-4)', (
        <>
          <path d="M0 0h232v196H0z" fill="#fff" />
          <path d="M12 12h104v172H12z" fill="#f7cdbf" />
          <path d="M116 12h104v172H116z" fill="url(#mat-checker)" />
          <path d="M150 44c34 12 46 50 24 82-20 30-66 38-92 14-22-20-16-52 12-68 22-12 34-34 56-28z" fill="#f3b01c" />
          <path d="M150 44c34 12 46 50 24 82-20 30-66 38-92 14 40 4 74-14 84-46 6-20 0-38-16-50z" fill="#e2703a" />
          <path d="M148 46c2-8 4-12 10-18" stroke="#6b3f1d" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M156 32c12-14 32-14 44-4-12 12-30 14-44 4z" fill="#58813a" />
          <path d="M116 4v188" stroke="var(--color-accent)" strokeWidth="2" />
          <circle cx="116" cy="98" r="9" fill="var(--color-accent)" />
          <path d="M113 94l-4 4 4 4M119 94l4 4-4 4" stroke="#fff" strokeWidth="1.8" fill="none" />
        </>
      ))}

      {/* Colours pulled out of that photo */}
      {piece('color-palette', 'translate(128 262) rotate(-4)', (
        <>
          <path d="M0 0h200v56H0z" fill="#fff" />
          {MANGO.map((c, i) => <path key={c} d={`M${6 + i * 38} 6h36v44h-36z`} fill={c} />)}
        </>
      ))}

      {/* QR sticker, scannable */}
      {piece('qr-generator', 'translate(350 218) rotate(-7)', (
        <>
          <rect width="116" height="116" rx="8" fill="#fff" />
          <path d={QR_PATH} transform="translate(13 13) scale(3.6)" fill="#121a16" shapeRendering="crispEdges" />
        </>
      ))}

      {/* Name wheel */}
      {piece('spin-wheel', 'translate(538 272)', (
        <>
          <circle r="58" fill="#fff" />
          {WHEEL.map((c, i) => (
            <path key={c} d="M0 0V-52A52 52 0 0 1 45.03-26z" transform={`rotate(${i * 60 + 12})`} fill={c} />
          ))}
          <circle r="10" fill="#fff" />
          <path d="M-8-66H8L0-48z" fill="#121a16" />
        </>
      ))}
    </svg>
  );
}
