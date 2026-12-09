import type { Metadata } from 'next';
import { getCanonicalUrl, getSeoPageBySlug, getSiteSettings } from './seo-store';

export function buildPageMetadata(slug: string, fallbackTitle?: string): Metadata {
  const page = getSeoPageBySlug(slug);
  const settings = getSiteSettings();
  const canonical = getCanonicalUrl(slug);

  if (!page) {
    const title = fallbackTitle ? `${fallbackTitle} | ${settings.businessName}` : settings.businessName;
    return {
      title,
      robots: { index: false, follow: false },
    };
  }

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: [page.primaryKeyword, ...page.relatedKeywords],
    alternates: {
      canonical,
    },
    robots: page.indexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      type: 'website',
      url: canonical,
      title: page.metaTitle,
      description: page.metaDescription,
      siteName: settings.businessName,
      locale: 'en_IN',
      images: page.heroImage
        ? [
            {
              url: page.heroImage,
              alt: page.heroImageAlt || page.h1,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}
