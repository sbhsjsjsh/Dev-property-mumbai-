import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyImage from '@/components/PropertyImage';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getLiveSeoPageBySlug, getLiveSeoPages } from '@/lib/seo-store';
import { MUMBAI_PROPERTIES } from '@/lib/properties-data';

export const dynamic = 'force-dynamic';

interface DynamicSlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: DynamicSlugPageProps) {
  const { slug } = await params;
  const fullSlug = `/${slug}`;
  const livePage = getLiveSeoPageBySlug(fullSlug);
  if (!livePage) {
    return {
      title: 'Page Not Found | Dev Property',
      robots: { index: false, follow: false },
    };
  }
  return buildPageMetadata(fullSlug);
}

function guessDefaultLocation(slug: string, area?: string): string {
  const haystack = `${slug} ${area || ''}`.toLowerCase();
  if (haystack.includes('dadar')) return 'Dadar West & East';
  if (haystack.includes('worli')) return 'Worli Sea Face';
  if (haystack.includes('bandra')) return 'Bandra West & Pali Hill';
  if (haystack.includes('powai')) return 'Powai Lakefront';
  if (haystack.includes('south-mumbai') || haystack.includes('prabhadevi') || haystack.includes('malabar')) {
    return 'South Mumbai (Prabhadevi / Malabar Hill)';
  }
  if (haystack.includes('thane')) return 'Thane West (Pokhran Rd / Ghodbunder)';
  if (haystack.includes('bkc')) return 'BKC & Santacruz East';
  return 'Open to Advisor Recommendation';
}

export default async function DynamicKeywordSeoPage({ params }: DynamicSlugPageProps) {
  const { slug } = await params;
  const fullSlug = `/${slug}`;
  const page = getLiveSeoPageBySlug(fullSlug);

  if (!page) {
    notFound();
  }

  const matchingProperties = MUMBAI_PROPERTIES.filter((p) => p.locationSlug === page.slug);
  const relatedLivePages = getLiveSeoPages()
    .filter((p) => p.pageType === 'location' && p.slug !== page.slug)
    .slice(0, 4);

  const canonicalUrl = getCanonicalUrl(page.slug);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Mumbai Locations', item: getCanonicalUrl('/locations') },
      { '@type': 'ListItem', position: 3, name: page.primaryKeyword, item: canonicalUrl },
    ],
  };

  const placeSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.metaTitle,
    description: page.metaDescription,
    url: canonicalUrl,
    dateModified: page.lastmod,
    about: {
      '@type': 'Place',
      name: page.locationArea || page.primaryKeyword,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mumbai',
        addressRegion: 'MH',
        addressCountry: 'IN',
      },
    },
  };

  const faqSchema =
    page.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={placeSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <SiteHeader />

      <main className="flex-1">
        {/* Location Hero */}
        <section className="border-b border-slate-200 bg-slate-50 py-10 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2 mb-6">
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/locations" className="hover:text-slate-900">
                Mumbai Locations
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900">{page.primaryKeyword}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <p className="text-xs font-medium text-slate-500">
                  {page.locationArea || 'Mumbai Micro-Market Guide'} · Updated {page.lastmod}
                </p>

                <h1 className="font-display text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-slate-950">
                  {page.h1}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                  {page.intro}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200">
                  <div>
                    <span className="block text-xs text-slate-500">Indicative Price Band</span>
                    <span className="font-mono text-sm font-medium text-slate-950 tabular-nums">
                      {page.priceRange || 'On Request'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">Avg. Carpet Rate</span>
                    <span className="font-mono text-sm font-medium text-slate-950 tabular-nums">
                      {page.avgRateSqFt || 'Verified Comps'}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block text-xs text-slate-500">Brokerage (Primary)</span>
                    <span className="font-mono text-sm font-medium text-slate-950">Zero Buyer Fee</span>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href="#enquiry-form"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] transition-colors whitespace-nowrap"
                  >
                    Get Floor Plans &amp; Cost Sheet
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <PropertyImage
                    src={page.heroImage}
                    alt={page.heroImageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                    fallbackTitle={page.primaryKeyword}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content + Sticky Lead Capture Sidebar */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <article className="lg:col-span-7 space-y-10">
              {/* Matching Curated Properties */}
              {matchingProperties.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
                    Featured RERA-Verified Residences in {page.locationArea?.split(',')[0] || 'This Corridor'}
                  </h2>
                  <div className="space-y-6">
                    {matchingProperties.map((prop) => (
                      <div
                        key={prop.id}
                        className="border border-slate-200 rounded-lg p-5 sm:p-6 bg-white space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-semibold text-slate-950">
                            {prop.title}
                          </h3>
                          <span className="font-mono text-sm font-medium text-slate-950 tabular-nums">
                            {prop.priceDisplay}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {prop.microMarket} · {prop.configurations} ·{' '}
                          <span className="font-mono tabular-nums">{prop.carpetArea}</span> · RERA{' '}
                          <span className="font-mono">{prop.reraId}</span>
                        </p>
                        <ul className="space-y-1 text-sm text-slate-600 pt-1">
                          {prop.highlights.map((item) => (
                            <li key={item}>— {item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Structured SEO Editorial Content (H2 & H3) */}
              {page.sections.map((section) => (
                <div key={section.h2} className="space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                    {section.h2}
                  </h2>
                  <p className="text-base text-slate-700 leading-relaxed">{section.body}</p>

                  {section.subsections && section.subsections.length > 0 && (
                    <div className="space-y-4 pt-2">
                      {section.subsections.map((sub) => (
                        <div
                          key={sub.h3}
                          className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                        >
                          <h3 className="text-lg font-semibold text-slate-950">{sub.h3}</h3>
                          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            {sub.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* FAQ Section */}
              {page.faqs.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <h2 className="font-display text-2xl font-semibold text-slate-950">
                    Frequently Asked Questions
                  </h2>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {page.faqs.map((faq) => (
                      <div key={faq.question} className="p-5 space-y-2">
                        <h3 className="text-base font-semibold text-slate-950">{faq.question}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Internal Links Section */}
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <h2 className="font-display text-xl font-semibold text-slate-950">
                  Explore Related Mumbai Property Guides
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(page.internalLinks.length > 0
                    ? page.internalLinks
                    : relatedLivePages.map((rp) => ({
                        label: rp.primaryKeyword,
                        href: rp.slug,
                        context: rp.locationArea,
                      }))
                  ).map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="p-4 border border-slate-200 rounded-lg hover:border-slate-400 transition-colors flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-sm font-semibold text-slate-950 block">
                          {link.label}
                        </span>
                        {link.context && (
                          <span className="text-xs text-slate-500 mt-0.5 block">{link.context}</span>
                        )}
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </article>

            {/* Right Sidebar: Enquiry CTA Form */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <LeadCaptureForm
                sourcePage={page.slug}
                defaultLocation={guessDefaultLocation(page.slug, page.locationArea)}
                heading={page.ctaHeading}
                subheading={page.ctaSubheading}
                compact
              />
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
