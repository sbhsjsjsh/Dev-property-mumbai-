import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyDirectoryClient from '@/components/PropertyDirectoryClient';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getSeoPageBySlug } from '@/lib/seo-store';
import { MUMBAI_PROPERTIES } from '@/lib/properties-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/properties', 'Verified Flats & Apartments in Mumbai');
}

export default function PropertiesPage() {
  const page = getSeoPageBySlug('/properties');
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Properties', item: getCanonicalUrl('/properties') },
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
              <span className="text-slate-900">Verified Properties</span>
            </nav>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 max-w-3xl">
              {page?.h1 || 'Verified Flats & Apartments in Mumbai'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              {page?.intro ||
                'Compare handpicked 2, 3, 4, and 5 BHK residences across Mumbai’s most liquid residential corridors with verified MahaRERA carpet areas.'}
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <PropertyDirectoryClient properties={MUMBAI_PROPERTIES} sourcePage="/properties" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
