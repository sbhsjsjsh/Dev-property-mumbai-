import Link from 'next/link';
import { getSiteSettings, getLiveSeoPages } from '@/lib/seo-store';

export default function SiteFooter() {
  const settings = getSiteSettings();
  const allLocationPages = getLiveSeoPages().filter((p) => p.pageType === 'location');
  const flagshipLocationPages = allLocationPages.slice(0, 6);

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-white">
              {settings.businessName}
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Independent residential property advisory for homebuyers and NRI investors across Mumbai.
              MahaRERA-verified listings, transparent carpet-area comparisons, and direct developer access.
            </p>
            <p className="font-mono text-xs text-slate-400 tracking-wide">{settings.reraRegistration}</p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-4">Mumbai Micro-Markets</h3>
            <ul className="space-y-2.5 text-sm">
              {flagshipLocationPages.map((page) => (
                <li key={page.id}>
                  <Link
                    href={page.slug}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {page.primaryKeyword}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/locations"
                  className="text-white font-medium hover:underline"
                >
                  Browse All {allLocationPages.length} Mumbai Guides
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Advisory</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/properties" className="text-slate-400 hover:text-white transition-colors">
                  Verified Properties
                </Link>
              </li>
              <li>
                <Link href="/locations" className="text-slate-400 hover:text-white transition-colors">
                  Mumbai Locations
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Schedule Site Visit
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-400 hover:text-white transition-colors">
                  Privacy & RERA Notice
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Mumbai Office</h3>
            <div className="space-y-2.5 text-sm text-slate-400">
              <p>{settings.officeAddress}</p>
              <p className="font-mono text-slate-300 tabular-nums">{settings.contactPhone}</p>
              <p>{settings.contactEmail}</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.businessName} Mumbai. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
            <Link href="/robots.txt" className="hover:text-white transition-colors">
              Robots.txt
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
