import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Thai } from 'next/font/google';
import type { ReactNode } from 'react';
import { siteOrigin } from '@/lib/seo';
import './globals.css';

const plex = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

const origin = siteOrigin();

export const metadata: Metadata = {
  // Base for canonical and Open Graph addresses.
  ...(origin ? { metadataBase: new URL(origin) } : {}),
  title: { default: 'Hotel Fleet Card', template: '%s · Hotel Fleet Card' },
  description: 'ระบบจองห้องพักสำหรับองค์กร',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/**
 * Root layout: Thai language, font and base styles.
 * @param props children to render
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className={plex.variable}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
