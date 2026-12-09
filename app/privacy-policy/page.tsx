import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { getSeoPageBySlug } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata('/privacy-policy', 'Privacy Policy and RERA Disclaimer');
}

export default function PrivacyPolicyPage() {
  const page = getSeoPageBySlug('/privacy-policy');

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <SiteHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
            <Link href="/" className="hover:text-slate-900">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900">Privacy &amp; RERA Disclaimer</span>
          </nav>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-950">
            {page?.h1 || 'Privacy Policy & MahaRERA Advisory Disclaimer'}
          </h1>

          <p className="text-base text-slate-600 leading-relaxed">{page?.intro}</p>

          <div className="space-y-6 pt-4 border-t border-slate-200">
            {page?.sections.map((section) => (
              <section key={section.h2} className="space-y-2">
                <h2 className="font-display text-2xl font-semibold text-slate-950">{section.h2}</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
