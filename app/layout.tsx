import type { Metadata } from "next";
import { JetBrains_Mono, Pridi, Sarabun } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import MotionProvider from "@/components/MotionProvider";
import { Toaster } from 'sonner';
import { generateWebSiteSchema, generateWebApplicationSchema, generateOrganizationSchema } from "@/lib/structured-data";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";

const SITE_URL = 'https://functions.codes';
const SITE_NAME = 'functions.codes';

// Self-hosted at build time — no runtime requests to Google
const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sarabun',
  display: 'swap',
});
const pridi = Pridi({
  subsets: ['thai', 'latin'],
  weight: ['500'],
  variable: '--font-pridi',
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#f7f8f7',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "functions.codes — เครื่องมือออนไลน์ฟรี ใช้ในเบราว์เซอร์",
    template: "%s | functions.codes"
  },
  description: "รวมเครื่องมือออนไลน์ฟรี ใช้งานในเบราว์เซอร์ ไม่มีโฆษณา ไม่ต้องสมัครสมาชิก สำหรับนักเรียน นักศึกษา ครู และคนทำงานทุกสาย",
  keywords: [
    'เครื่องมือออนไลน์ฟรี',
    'แปลงไฟล์',
    'ลบพื้นหลังรูป',
    'บีบอัดรูป',
    'สร้าง QR Code',
    'JSON formatter',
    'free online tools',
    'ad-free tools',
    'file converter',
    'background remover',
    'image compressor',
    'QR code generator',
    'password generator',
    'color palette',
    'lorem ipsum',
    'diff viewer',
    'unit converter',
    'PDF tools',
    'audio editor',
    'markdown editor',
    'client-side tools',
    'privacy-focused tools',
  ],
  authors: [{ name: 'Natthanarong Tiangjit' }],
  creator: 'functions.codes',
  publisher: 'functions.codes',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'th_TH',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'functions.codes — เครื่องมือออนไลน์ฟรี',
    description: 'รวมเครื่องมือออนไลน์ฟรี ใช้ในเบราว์เซอร์ ไม่มีโฆษณา เป็นส่วนตัว',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'functions.codes',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'functions.codes — เครื่องมือออนไลน์ฟรี',
    description: 'รวมเครื่องมือออนไลน์ฟรี ใช้ในเบราว์เซอร์ ไม่มีโฆษณา เป็นส่วนตัว',
    images: ['/og-image.png'],
    creator: '@functionscodes',
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const webSiteSchema = generateWebSiteSchema();
  const webAppSchema = generateWebApplicationSchema();
  const orgSchema = generateOrganizationSchema();

  return (
    <html lang="th" suppressHydrationWarning className={`${sarabun.variable} ${pridi.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col"
      >
        <LanguageProvider>
          <MotionProvider>
          <Navbar />
          <CommandPalette />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
          <Toaster
            richColors
            position="top-center"
            toastOptions={{
              style: {
                fontFamily: 'var(--font-sans)',
                borderRadius: '8px',
              },
            }}
          />
          </MotionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
