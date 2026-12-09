import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, verifyAdminToken } from '@/lib/admin-auth';
import {
  createSeoPage,
  deleteSeoPage,
  getAllSeoPages,
  getCanonicalUrl,
  getResolvedSiteUrl,
  getSeoStats,
  updateSeoPage,
} from '@/lib/seo-store';
import type { SeoContentSection, InternalLinkItem, FaqItem } from '@/lib/types';

function requireAdmin(req: NextRequest): NextResponse | null {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
  }
  return null;
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeImagePath(val: unknown): string {
  const s = cleanStr(val, 240);
  if (s.startsWith('/images/') && !s.includes('..')) {
    return s;
  }
  return '/images/hero-mumbai-skyline.jpg';
}

function sanitizeInternalHref(href: string): string {
  const trimmed = href.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 160);
  }
  return '/';
}

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const pages = getAllSeoPages().map((page) => ({
    ...page,
    canonicalUrl: getCanonicalUrl(page.slug),
  }));

  return NextResponse.json({
    pages,
    stats: getSeoStats(),
    siteUrl: getResolvedSiteUrl(),
  });
}

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const name = cleanStr(body?.name, 120);
    const slug = cleanStr(body?.slug, 140);
    const primaryKeyword = cleanStr(body?.primaryKeyword, 120);
    const metaTitle = cleanStr(body?.metaTitle, 140) || primaryKeyword;
    const metaDescription = cleanStr(body?.metaDescription, 240);
    const h1 = cleanStr(body?.h1, 160) || primaryKeyword;
    const intro = cleanStr(body?.intro, 800);

    if (!name || !slug || !primaryKeyword || !metaDescription) {
      return NextResponse.json(
        { error: 'Name, slug, primary keyword, and meta description are required.' },
        { status: 400 }
      );
    }

    const relatedKeywords: string[] = Array.isArray(body?.relatedKeywords)
      ? body.relatedKeywords.map((k: unknown) => cleanStr(k, 80)).filter(Boolean).slice(0, 8)
      : typeof body?.relatedKeywords === 'string'
        ? body.relatedKeywords
            .split(',')
            .map((k: string) => k.trim())
            .filter(Boolean)
            .slice(0, 8)
        : [];

    const sections: SeoContentSection[] = Array.isArray(body?.sections)
      ? body.sections
          .map((sec: Record<string, unknown>) => ({
            h2: cleanStr(sec?.h2, 160),
            body: cleanStr(sec?.body, 1600),
            subsections: Array.isArray(sec?.subsections)
              ? sec.subsections
                  .map((sub: Record<string, unknown>) => ({
                    h3: cleanStr(sub?.h3, 140),
                    body: cleanStr(sub?.body, 1000),
                  }))
                  .filter((sub: { h3: string; body: string }) => sub.h3 && sub.body)
              : undefined,
          }))
          .filter((sec: SeoContentSection) => sec.h2 && sec.body)
      : [];

    const internalLinks: InternalLinkItem[] = Array.isArray(body?.internalLinks)
      ? body.internalLinks
          .map((l: Record<string, unknown>) => ({
            label: cleanStr(l?.label, 100),
            href: sanitizeInternalHref(cleanStr(l?.href, 160)),
            context: cleanStr(l?.context, 120) || undefined,
          }))
          .filter((l: InternalLinkItem) => l.label && l.href)
      : [
          { label: 'Explore Verified Mumbai Properties', href: '/properties' },
          { label: 'Compare Best Mumbai Locations', href: '/locations' },
          { label: 'Schedule a Private Mumbai Site Visit', href: '/contact' },
        ];

    const faqs: FaqItem[] = Array.isArray(body?.faqs)
      ? body.faqs
          .map((f: Record<string, unknown>) => ({
            question: cleanStr(f?.question, 200),
            answer: cleanStr(f?.answer, 600),
          }))
          .filter((f: FaqItem) => f.question && f.answer)
      : [];

    const created = createSeoPage({
      name,
      slug,
      pageType: body?.pageType === 'legal' ? 'legal' : 'location',
      primaryKeyword,
      relatedKeywords,
      metaTitle,
      metaDescription,
      h1,
      intro,
      heroImage: sanitizeImagePath(body?.heroImage),
      heroImageAlt: cleanStr(body?.heroImageAlt, 160) || `${primaryKeyword} residences by Dev Property`,
      locationArea: cleanStr(body?.locationArea, 120) || 'Mumbai, Maharashtra',
      priceRange: cleanStr(body?.priceRange, 80) || 'On Request',
      avgRateSqFt: cleanStr(body?.avgRateSqFt, 80) || 'Market Benchmark',
      sections:
        sections.length > 0
          ? sections
          : [
              {
                h2: `Overview of ${primaryKeyword}`,
                body:
                  intro ||
                  `Explore RERA-verified residences and developer-direct opportunities for ${primaryKeyword} with Dev Property Mumbai.`,
              },
            ],
      internalLinks,
      faqs,
      ctaHeading: cleanStr(body?.ctaHeading, 160) || `Request Verified Floor Plans for ${primaryKeyword}`,
      ctaSubheading:
        cleanStr(body?.ctaSubheading, 260) ||
        'Speak with a Mumbai micro-market advisor for direct cost sheets, RERA records, and private site visits.',
      indexable: Boolean(body?.indexable ?? true),
      status: body?.status === 'draft' ? 'draft' : 'live',
    });

    return NextResponse.json(
      {
        page: { ...created, canonicalUrl: getCanonicalUrl(created.slug) },
        stats: getSeoStats(),
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to create SEO page.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const id = cleanStr(body?.id, 100);
    if (!id) {
      return NextResponse.json({ error: 'Page ID is required.' }, { status: 400 });
    }

    const patch: Record<string, unknown> = {};
    if (typeof body?.name === 'string') patch.name = cleanStr(body.name, 120);
    if (typeof body?.slug === 'string') patch.slug = cleanStr(body.slug, 140);
    if (typeof body?.primaryKeyword === 'string') patch.primaryKeyword = cleanStr(body.primaryKeyword, 120);
    if (typeof body?.metaTitle === 'string') patch.metaTitle = cleanStr(body.metaTitle, 140);
    if (typeof body?.metaDescription === 'string') patch.metaDescription = cleanStr(body.metaDescription, 240);
    if (typeof body?.h1 === 'string') patch.h1 = cleanStr(body.h1, 160);
    if (typeof body?.intro === 'string') patch.intro = cleanStr(body.intro, 800);
    if (typeof body?.indexable === 'boolean') patch.indexable = body.indexable;
    if (body?.status === 'live' || body?.status === 'draft') patch.status = body.status;
    if (Array.isArray(body?.relatedKeywords)) {
      patch.relatedKeywords = body.relatedKeywords
        .map((k: unknown) => cleanStr(k, 80))
        .filter(Boolean)
        .slice(0, 8);
    }

    const updated = updateSeoPage(id, patch);
    return NextResponse.json({
      page: { ...updated, canonicalUrl: getCanonicalUrl(updated.slug) },
      stats: getSeoStats(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to update page.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const id = cleanStr(searchParams.get('id'), 100);
    if (!id) {
      return NextResponse.json({ error: 'Page ID is required.' }, { status: 400 });
    }
    deleteSeoPage(id);
    return NextResponse.json({ success: true, stats: getSeoStats() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to delete page.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
