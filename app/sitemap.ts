import type { MetadataRoute } from 'next';
import { getCanonicalUrl, getIndexableLivePages } from '@/lib/seo-store';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = getIndexableLivePages();

  return pages.map((page) => {
    const isHome = page.slug === '/';
    const isCore = page.pageType === 'core';
    return {
      url: getCanonicalUrl(page.slug),
      lastModified: new Date(page.lastmod),
      changeFrequency: isHome ? 'daily' : isCore ? 'weekly' : 'weekly',
      priority: isHome ? 1.0 : isCore ? 0.9 : 0.85,
    };
  });
}
