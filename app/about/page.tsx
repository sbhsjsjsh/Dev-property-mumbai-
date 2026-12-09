import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyImage from '@/components/PropertyImage';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getSeoPageBySlug, getSiteSettings } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/about', 'RERA Property Consultants in Mumbai');
}

export default function AboutPage() {
  const page = getSeoPageBySlug('/about');
  const settings = getSiteSettings();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'About', item: getCanonicalUrl('/about') },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-slate-50 py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
                <Link href="/" className="hover:text-slate-900">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-slate-900">About Dev Property</span>
              </nav>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950">
                {page?.h1 || 'MahaRERA-Registered Property Consultants in Mumbai'}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{page?.intro}</p>
              <p className="font-mono text-xs text-slate-500 pt-1">{settings.reraRegistration}</p>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <PropertyImage
                  src={page?.heroImage || '/images/property-dadar-tower.jpg'}
                  alt={page?.heroImageAlt || 'Dev Property Mumbai architectural advisory'}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {page?.sections.map((section) => (
              <div key={section.h2} className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                  {section.h2}
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">{section.body}</p>
                {section.subsections && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
                    {section.subsections.map((sub) => (
                      <div key={sub.h3} className="p-6 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <h3 className="text-base font-semibold text-slate-950">{sub.h3}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{sub.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-slate-50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <LeadCaptureForm
              sourcePage="/about"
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
