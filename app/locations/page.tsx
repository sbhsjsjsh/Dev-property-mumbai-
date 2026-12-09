import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyImage from '@/components/PropertyImage';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getLiveSeoPages, getSeoPageBySlug } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/locations', 'Best Residential Locations in Mumbai');
}

export default function LocationsPage() {
  const page = getSeoPageBySlug('/locations');
  const locationPages = getLiveSeoPages().filter((p) => p.pageType === 'location');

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {locationPages.map((loc) => (
                <article
                  key={loc.id}
                  className="flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden"
                >
                  <div className="relative aspect-[4/3] w-full bg-slate-100">
                    <PropertyImage
                      src={loc.heroImage}
                      alt={loc.heroImageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                      fallbackTitle={loc.primaryKeyword}
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500">
                        {loc.locationArea || 'Mumbai'} ·{' '}
                        <span className="font-mono tabular-nums">{loc.priceRange || 'On Request'}</span>
                      </p>
                      <h2 className="font-display text-2xl font-semibold text-slate-950">
                        {loc.primaryKeyword}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {loc.intro}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {loc.avgRateSqFt || 'Verified Rates'}
                      </span>
                      <Link
                        href={loc.slug}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2942] hover:underline"
                      >
                        <span>Explore Guide</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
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
