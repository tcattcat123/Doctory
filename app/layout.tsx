import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Medicall — Знакомство с врачом за 7 минут',
  description:
    'ИИ-помощник для подбора категории врача и галерея специалистов в формате Reels. 7-минутное знакомство бесплатно.',
  openGraph: {
    title: 'Medicall — Знакомство с врачом за 7 минут',
    description:
      'ИИ-помощник для подбора категории врача и галерея специалистов в формате Reels. 7-минутное знакомство бесплатно.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Medicall — Знакомство с врачом за 7 минут',
    description:
      'ИИ-помощник для подбора категории врача и галерея специалистов в формате Reels. 7-минутное знакомство бесплатно.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#F8FAFC',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={manrope.variable}>
      <body
        className="bg-[#F8FAFC] text-slate-900 antialiased selection:bg-sky-200 selection:text-slate-900 overflow-hidden"
        style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
