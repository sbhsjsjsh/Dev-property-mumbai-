import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import LocationsDirectoryClient, {
  type LocationDirectoryItem,
} from '@/components/LocationsDirectoryClient';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getLiveSeoPages, getSeoPageBySlug } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/locations', 'Best Residential Locations in Mumbai');
}

function classifyGuide(id: string): LocationDirectoryItem['category'] {
  const match = /^page-nav-(\d+)$/.exec(id);
  if (!match) return 'corridors';
  const num = Number(match[1]);
  if (num <= 40) return 'corridors';
  if (num <= 70) return 'segments';
  return 'advisory';
}

export default function LocationsPage() {
  const page = getSeoPageBySlug('/locations');
  const locationPages = getLiveSeoPages().filter((p) => p.pageType === 'location');

  const directoryItems: LocationDirectoryItem[] = locationPages.map((loc) => ({
    id: loc.id,
    slug: loc.slug,
    primaryKeyword: loc.primaryKeyword,
    locationArea: loc.locationArea || 'Mumbai, Maharashtra',
    priceRange: loc.priceRange || 'On Request',
    avgRateSqFt: loc.avgRateSqFt || 'Verified Rates',
    intro: loc.intro,
    heroImage: loc.heroImage,
    heroImageAlt: loc.heroImageAlt,
    category: classifyGuide(loc.id),
  }));

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Locations', item: getCanonicalUrl('/locations') },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-slate-50 py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900">Mumbai Locations</span>
            </nav>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 max-w-3xl">
              {page?.h1 || 'Best Residential Locations in Mumbai: 2026 Micro-Market Guide'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              {page?.intro ||
                'Explore dedicated micro-market price benchmarks, transit connectivity, and curated residential inventory across Mumbai.'}
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <LocationsDirectoryClient items={directoryItems} />
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-slate-50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <LeadCaptureForm
              sourcePage="/locations"
              heading={page?.ctaHeading}
              subheading={page?.ctaSubheading}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
