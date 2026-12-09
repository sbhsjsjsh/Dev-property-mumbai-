import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin, Phone, ShieldCheck } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import PropertyImage from '@/components/PropertyImage';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getLiveSeoPages, getSeoPageBySlug, getSiteSettings } from '@/lib/seo-store';
import { MUMBAI_LOCATIONS_SUMMARY, MUMBAI_PROPERTIES } from '@/lib/properties-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/', 'Real Estate in Mumbai');
}

const ADVISORY_STEPS = [
  {
    num: '01.',
    title: 'Requirement & Commute Audit',
    description:
      'We align your workplace corridor, school proximity, carpet-area needs, and capital outlay against actual registered Index-II sale transactions across Mumbai.',
  },
  {
    num: '02.',
    title: 'MahaRERA & Title Due Diligence',
    description:
      'Every shortlisted residence is screened for clear land title, MahaRERA completion milestones, OC status, and developer delivery track record before your visit.',
  },
  {
    num: '03.',
    title: 'Structured Private Site Visits',
    description:
      'Tour two to three vetted properties in one efficient itinerary with floor-plate orientation, sunlight, acoustic, and all-inclusive cost-sheet comparisons.',
  },
  {
    num: '04.',
    title: 'Direct Developer Cost Negotiation',
    description:
      'Negotiate payment schedules, floor-rise waivers, and parking allocations directly with developer desks—with zero brokerage charged to buyers on primary launches.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Before working with Dev Property, we spent four weekends visiting overpriced under-construction towers in Central Mumbai. Their advisor benchmarked actual registered rates around Shivaji Park and helped us close an OC-received 3 BHK in Dadar West ₹28 Lakh below initial ask.',
    name: 'Siddharth & Aditi Gokhale',
    role: 'Cardiologist & Architect · Acquired 3 BHK in Dadar West (2026)',
  },
  {
    quote:
      'Buying a sea-facing flat in Worli from Singapore meant we needed reliable carpet-area and RERA checks. Dev Property ran video walkthroughs across three towers and handled direct developer cost sheets and registration timelines smoothly.',
    name: 'Vikramaditya Nair',
    role: 'Managing Director, Private Credit · Acquired 4 BHK in Worli (2025)',
  },
];

export default function HomePage() {
  const page = getSeoPageBySlug('/');
  const settings = getSiteSettings();
  const featuredProperties = MUMBAI_PROPERTIES.filter((p) => p.featured);
  const liveLocationPages = getLiveSeoPages().filter((p) => p.pageType === 'location');

  const faqSchema =
    page && page.faqs.length > 0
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

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page?.metaTitle || 'Real Estate in Mumbai | Dev Property',
    url: getCanonicalUrl('/'),
    description: page?.metaDescription,
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <JsonLd data={webPageSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-xs sm:text-sm font-medium text-slate-500">
                  Mumbai Residential Advisory · {settings.reraRegistration}
                </p>

                <h1 className="font-display text-[clamp(2.25rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-tight text-slate-950">
                  {page?.h1 || 'Verified Real Estate in Mumbai for Discerning Homebuyers'}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  {page?.intro ||
                    'Acquire MahaRERA-verified 2, 3, 4, and 5 BHK residences across Worli, Dadar, Bandra West, Powai, South Mumbai, and Thane with direct developer cost sheets and zero buyer brokerage.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#enquiry-form"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] transition-colors whitespace-nowrap"
                  >
                    <span>Book Private Site Visit</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link
                    href="/properties"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-slate-900 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap"
                  >
                    <span>Explore Verified Homes</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                  <span>Zero Buyer Brokerage on Primary Launches</span>
                  <span aria-hidden="true">·</span>
                  <span>Direct Developer Cost Sheets</span>
                  <span aria-hidden="true">·</span>
                  <span>NRI Acquisition Desk</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px] sm:min-h-[380px] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                  <PropertyImage
                    src="/images/hero-mumbai-skyline.jpg"
                    alt="Sea-facing luxury residential skyline along Worli and South Mumbai coastline overlooking the Bandra-Worli Sea Link at sunset"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    fallbackTitle="Mumbai Waterfront Residences"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-5 sm:p-6">
                    <p className="text-xs text-slate-200">
                      Worli Sea Face &amp; South Mumbai Coastal Corridor · 3, 4 &amp; 5 BHK Inventory
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Proof Strip */}
          <div className="border-t border-slate-200 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
                  ₹1,850 Cr+
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Mumbai residential value advised (2019–2026)
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
                  640+
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Homebuyer &amp; NRI families represented
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
                  100%
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  MahaRERA verified project disclosures
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
                  &lt; 2 hrs
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Advisor response with floor plans &amp; cost sheet
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Mumbai Residences (Asymmetric Grid) */}
        <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-slate-500 mb-2">Curated Inventory</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                  Featured RERA-Verified Residences in Mumbai
                </h2>
              </div>
              <Link
                href="/properties"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View all 6 verified Mumbai projects</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {featuredProperties.map((property, index) => {
                const isMarquee = index === 0;
                return (
                  <article
                    key={property.id}
                    className={`${
                      isMarquee ? 'lg:col-span-7' : index === 1 ? 'lg:col-span-5' : 'lg:col-span-6'
                    } flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-slate-100 ${
                        isMarquee ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      }`}
                    >
                      <PropertyImage
                        src={property.image}
                        alt={property.imageAlt}
                        fill
                        sizes={isMarquee ? '(max-width: 1024px) 100vw, 60vw' : '(max-width: 1024px) 100vw, 45vw'}
                        className="object-cover"
                        fallbackTitle={property.title}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
                      <div className="space-y-2.5">
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span>{property.zone}</span>
                          <span aria-hidden="true">·</span>
                          <span>{property.possession}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{property.reraId}</span>
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-slate-950">
                          {property.title}
                        </h3>
                        <p className="text-sm text-slate-600">{property.microMarket}</p>
                        <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                          <span className="font-mono font-medium text-slate-950 tabular-nums">
                            {property.priceDisplay}
                          </span>
                          <span className="text-slate-600">{property.configurations}</span>
                          <span className="font-mono text-xs text-slate-500 tabular-nums">
                            {property.carpetArea}
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                        <Link
                          href={property.locationSlug}
                          className="text-sm font-semibold text-[#0F2942] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Explore {property.microMarket.split(',')[0]} Guide</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <a
                          href="#enquiry-form"
                          className="text-xs font-medium text-slate-700 hover:text-slate-950 whitespace-nowrap"
                        >
                          Request Cost Sheet
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mumbai Micro-Markets Table & Internal SEO Hub */}
        <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-slate-500 mb-2">2026 Price Benchmarks</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                  Target Mumbai Locations &amp; Micro-Market Guides
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Compare per-square-foot carpet pricing, transit upgrades, and verified residences across
                  Mumbai’s highest-demand neighbourhoods.
                </p>
              </div>
              <Link
                href="/locations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Full Mumbai location directory</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3.5 px-5">Mumbai Corridor</th>
                      <th className="py-3.5 px-5">Avg. Carpet Rate</th>
                      <th className="py-3.5 px-5">Typical Ticket Size</th>
                      <th className="py-3.5 px-5 hidden md:table-cell">Key Connectivity</th>
                      <th className="py-3.5 px-5 text-right">Location Guide</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {MUMBAI_LOCATIONS_SUMMARY.map((loc) => (
                      <tr key={loc.slug} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-5">
                          <Link
                            href={loc.slug}
                            className="font-semibold text-slate-950 hover:text-[#0F2942] hover:underline"
                          >
                            {loc.name}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5 md:hidden">{loc.connectivity}</p>
                        </td>
                        <td className="py-4 px-5 font-mono text-xs sm:text-sm text-slate-900 tabular-nums whitespace-nowrap">
                          {loc.avgRate}
                        </td>
                        <td className="py-4 px-5 font-mono text-xs sm:text-sm text-slate-700 tabular-nums whitespace-nowrap">
                          {loc.priceBand}
                        </td>
                        <td className="py-4 px-5 text-slate-600 hidden md:table-cell">
                          {loc.connectivity}
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <Link
                            href={loc.slug}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2942] hover:underline"
                          >
                            <span>View Guide</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Curated Dev Property Mumbai Navigational Guides Preview */}
            {liveLocationPages.length > MUMBAI_LOCATIONS_SUMMARY.length && (
              <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Popular Dev Property Mumbai Guides ({liveLocationPages.length} Live Pages)
                  </h3>
                  <Link
                    href="/locations"
                    className="text-xs font-semibold text-[#0F2942] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Explore all {liveLocationPages.length} Mumbai guides</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5 text-sm">
                  {liveLocationPages
                    .filter((p) => !MUMBAI_LOCATIONS_SUMMARY.some((m) => m.slug === p.slug))
                    .slice(0, 8)
                    .map((extra) => (
                      <Link
                        key={extra.id}
                        href={extra.slug}
                        className="text-[#0F2942] font-medium hover:underline inline-flex items-center gap-1 truncate"
                      >
                        <span className="truncate">{extra.primaryKeyword}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Advisory Mechanism + Adjacent Buyer Proof */}
        <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">Buyer Representation</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 max-w-2xl">
                A Transparent Process Built for Mumbai Homebuyers
              </h2>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {ADVISORY_STEPS.map((step) => (
                  <div key={step.num} className="space-y-3 pt-4 border-t border-slate-200">
                    <span className="font-mono text-sm font-medium text-slate-500 tabular-nums">
                      {step.num}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-950">{step.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Attributable Testimonials directly adjacent to Advisory Claims */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-200">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.name}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-5"
                >
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                    “{item.quote}”
                  </p>
                  <footer className="text-xs sm:text-sm">
                    <p className="font-semibold text-slate-950">{item.name}</p>
                    <p className="text-slate-500 mt-0.5">{item.role}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Primary Conversion Section */}
        <section className="py-16 sm:py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <p className="text-xs font-medium text-slate-500">Direct Mumbai Advisory Desk</p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                  {page?.ctaHeading || 'Request a Curated Mumbai Property Shortlist'}
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  {page?.ctaSubheading ||
                    'Share your preferred location, configuration, and budget to receive verified floor plans and direct developer cost sheets within 2 business hours.'}
                </p>

                <div className="space-y-4 pt-4 border-t border-slate-200 text-sm text-slate-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#0F2942] shrink-0 mt-1" aria-hidden="true" />
                    <span>{settings.officeAddress}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{settings.contactPhone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span>{settings.reraRegistration}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <LeadCaptureForm sourcePage="/" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
