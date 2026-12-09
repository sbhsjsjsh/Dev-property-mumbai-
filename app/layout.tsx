import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { getResolvedSiteUrl, getSiteSettings } from '@/lib/seo-store';
import JsonLd from '@/components/JsonLd';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getResolvedSiteUrl()),
  title: 'Real Estate in Mumbai | Dev Property',
  description:
    'Explore RERA-verified real estate in Mumbai with Dev Property. Direct developer pricing, private site visits, and advisory across Worli, Bandra, Dadar, and Powai.',
  openGraph: {
    title: 'Real Estate in Mumbai | Dev Property',
    description:
      'Explore RERA-verified real estate in Mumbai with Dev Property. Direct developer pricing, private site visits, and advisory across Worli, Bandra, Dadar, and Powai.',
    type: 'website',
    siteName: 'Dev Property',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Real Estate in Mumbai | Dev Property',
    description:
      'Explore RERA-verified real estate in Mumbai with Dev Property. Direct developer pricing and private site visits.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSiteSettings();
  const siteUrl = getResolvedSiteUrl();

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: settings.businessName,
    url: siteUrl,
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    areaServed: {
      '@type': 'City',
      name: 'Mumbai',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.officeAddress,
      addressLocality: 'Mumbai',
      addressRegion: 'MH',
      postalCode: '400051',
      addressCountry: 'IN',
    },
  };

  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable} ${ibmMono.variable}`}>
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-white text-slate-900 selection:bg-[#0F2942] selection:text-white"
      >
        <JsonLd data={orgSchema} />
        {children}
      </body>
    </html>
  );
}
