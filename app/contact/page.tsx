import Link from 'next/link';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getCanonicalUrl, getSeoPageBySlug, getSiteSettings } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/contact', 'Book Property Site Visit in Mumbai');
}

export default function ContactPage() {
  const page = getSeoPageBySlug('/contact');
  const settings = getSiteSettings();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: getCanonicalUrl('/contact') },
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
              <span className="text-slate-900">Contact &amp; Site Visit</span>
            </nav>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 max-w-3xl">
              {page?.h1 || 'Book a Private Property Site Visit in Mumbai'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">{page?.intro}</p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-slate-950">
                  Mumbai Advisory Office
                </h2>
                <div className="space-y-4 text-sm text-slate-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#0F2942] shrink-0 mt-1" aria-hidden="true" />
                    <span>{settings.officeAddress}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{settings.contactPhone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span>{settings.contactEmail}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span>Mon – Sun · 9:30 AM – 7:30 PM IST</span>
                  </div>
                  <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
                    <ShieldCheck className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs text-slate-600">{settings.reraRegistration}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-950">Popular Mumbai Searches</h3>
                <ul className="space-y-2 text-sm">
                  {page?.internalLinks.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-[#0F2942] hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadCaptureForm
                sourcePage="/contact"
                heading={page?.ctaHeading}
                subheading={page?.ctaSubheading}
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
