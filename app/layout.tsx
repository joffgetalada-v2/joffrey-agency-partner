import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { Instrument_Serif } from 'next/font/google';
import { site, siteUrl } from '@/config/site';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Analytics } from '@/components/Analytics';
import { EnhanceScript, HeadScript } from '@/components/EnhanceScript';
import './globals.css';
import './sections.css';
import './print.css';

const instrumentSerif = Instrument_Serif({
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-instrument',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.title,
  description: site.description,
  applicationName: 'Joffrey Getalada',
  authors: [{ name: site.name, url: site.portfolioUrl }],
  creator: site.name,
  keywords: [
    'white-label Shopify developer',
    'Shopify developer for agencies',
    'Shopify Plus developer',
    'outsourced Shopify development',
    'overflow Shopify developer',
    'Shopify theme development',
    'Shopify migration',
    'Shopify speed optimisation',
    'Core Web Vitals',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Joffrey Getalada',
    title: site.title,
    description: site.description,
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#151513',
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <HeadScript />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <EnhanceScript />
        <Analytics />
      </body>
    </html>
  );
}
