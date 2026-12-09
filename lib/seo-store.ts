import fs from 'fs';
import path from 'path';
import type { SeoPage, BuyerLead, SiteSettings } from './types';
import { SEED_SEO_PAGES, SEED_LEADS, DEFAULT_SITE_SETTINGS } from './seed-pages';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const PAGES_FILE = path.join(DATA_DIR, 'seo-pages.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'site-settings.json');

const RESERVED_SLUGS = new Set([
  '/admin',
  '/api',
  '/robots.txt',
  '/sitemap.xml',
  '/_next',
  '/favicon.ico',
]);

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    ensureDataDir();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export function normalizeSlug(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (trimmed === '/' || trimmed === '') return '/';
  const cleaned = trimmed
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned ? `/${cleaned}` : '/';
}

export function isReservedSlug(slug: string): boolean {
  const norm = normalizeSlug(slug);
  if (RESERVED_SLUGS.has(norm)) return true;
  return norm.startsWith('/admin/') || norm.startsWith('/api/') || norm.startsWith('/_next/');
}

export function formatMetaTitle(primaryKeyword: string, businessName = 'Dev Property'): string {
  const cleanKw = primaryKeyword.trim().replace(/\s*\|\s*Dev Property$/i, '').trim();
  return `${cleanKw} | ${businessName}`;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// --- Settings ---
export function getSiteSettings(): SiteSettings {
  return readJsonFile<SiteSettings>(SETTINGS_FILE, DEFAULT_SITE_SETTINGS);
}

export function updateSiteSettings(partial: Partial<SiteSettings>): SiteSettings {
  const current = getSiteSettings();
  const updated: SiteSettings = {
    ...current,
    ...partial,
    updatedAt: getTodayIsoDate(),
  };
  writeJsonFile(SETTINGS_FILE, updated);
  return updated;
}

export function getResolvedSiteUrl(): string {
  const settings = getSiteSettings();
  const candidates = [settings.domain, process.env.SITE_URL, process.env.APP_URL];
  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'string') {
      const trimmed = candidate.trim().replace(/\/+$/, '');
      if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
        return trimmed;
      }
    }
  }
  return 'http://localhost:3000';
}

export function getCanonicalUrl(slug: string): string {
  const base = getResolvedSiteUrl();
  const norm = normalizeSlug(slug);
  return norm === '/' ? base : `${base}${norm}`;
}

// --- SEO Pages ---
export function getAllSeoPages(): SeoPage[] {
  return readJsonFile<SeoPage[]>(PAGES_FILE, SEED_SEO_PAGES);
}

export function getLiveSeoPages(): SeoPage[] {
  return getAllSeoPages().filter((p) => p.status === 'live');
}

export function getIndexableLivePages(): SeoPage[] {
  return getAllSeoPages().filter((p) => p.status === 'live' && p.indexable === true);
}

export function getSeoPageBySlug(slug: string): SeoPage | undefined {
  const norm = normalizeSlug(slug);
  return getAllSeoPages().find((p) => normalizeSlug(p.slug) === norm);
}

export function getLiveSeoPageBySlug(slug: string): SeoPage | undefined {
  const page = getSeoPageBySlug(slug);
  if (!page || page.status !== 'live') return undefined;
  return page;
}

export function createSeoPage(pageData: Omit<SeoPage, 'id' | 'createdAt' | 'lastmod'>): SeoPage {
  const pages = getAllSeoPages();
  const normSlug = normalizeSlug(pageData.slug);
  if (isReservedSlug(normSlug)) {
    throw new Error('This slug is reserved for system routes.');
  }
  if (pages.some((p) => normalizeSlug(p.slug) === normSlug)) {
    throw new Error(`A page with slug "${normSlug}" already exists.`);
  }

  const settings = getSiteSettings();
  const today = getTodayIsoDate();
  const newPage: SeoPage = {
    ...pageData,
    id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug: normSlug,
    metaTitle: formatMetaTitle(pageData.metaTitle || pageData.primaryKeyword, settings.businessName),
    lastmod: today,
    createdAt: today,
  };

  pages.push(newPage);
  writeJsonFile(PAGES_FILE, pages);
  return newPage;
}

export function updateSeoPage(id: string, patch: Partial<SeoPage>): SeoPage {
  const pages = getAllSeoPages();
  const idx = pages.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new Error('Page not found.');
  }

  const existing = pages[idx];
  const nextSlug = patch.slug !== undefined && !existing.isSystemRoute ? normalizeSlug(patch.slug) : existing.slug;
  if (nextSlug !== existing.slug) {
    if (isReservedSlug(nextSlug)) {
      throw new Error('This slug is reserved for system routes.');
    }
    if (pages.some((p) => p.id !== id && normalizeSlug(p.slug) === nextSlug)) {
      throw new Error(`A page with slug "${nextSlug}" already exists.`);
    }
  }

  const settings = getSiteSettings();
  const nextPrimaryKeyword = patch.primaryKeyword ?? existing.primaryKeyword;
  const nextMetaTitle =
    patch.metaTitle !== undefined
      ? formatMetaTitle(patch.metaTitle, settings.businessName)
      : patch.primaryKeyword !== undefined
        ? formatMetaTitle(nextPrimaryKeyword, settings.businessName)
        : existing.metaTitle;

  const updated: SeoPage = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: nextSlug,
    primaryKeyword: nextPrimaryKeyword,
    metaTitle: nextMetaTitle,
    isSystemRoute: existing.isSystemRoute,
    lastmod: getTodayIsoDate(),
  };

  pages[idx] = updated;
  writeJsonFile(PAGES_FILE, pages);
  return updated;
}

export function deleteSeoPage(id: string): void {
  const pages = getAllSeoPages();
  const target = pages.find((p) => p.id === id);
  if (!target) {
    throw new Error('Page not found.');
  }
  if (target.isSystemRoute) {
    throw new Error('Core system routes cannot be deleted. You may set them to noindex instead.');
  }
  const filtered = pages.filter((p) => p.id !== id);
  writeJsonFile(PAGES_FILE, filtered);
}

export function getSeoStats() {
  const pages = getAllSeoPages();
  const leads = getAllLeads();
  const live = pages.filter((p) => p.status === 'live').length;
  const draft = pages.filter((p) => p.status === 'draft').length;
  const indexable = pages.filter((p) => p.indexable).length;
  const noindex = pages.filter((p) => !p.indexable).length;
  const sitemapIncluded = pages.filter((p) => p.status === 'live' && p.indexable).length;

  return {
    totalPages: pages.length,
    livePages: live,
    draftPages: draft,
    indexablePages: indexable,
    noindexPages: noindex,
    sitemapIncludedPages: sitemapIncluded,
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.status === 'new').length,
  };
}

// --- Buyer Leads ---
export function getAllLeads(): BuyerLead[] {
  return readJsonFile<BuyerLead[]>(LEADS_FILE, SEED_LEADS);
}

export function createBuyerLead(
  leadData: Omit<BuyerLead, 'id' | 'status' | 'createdAt'>
): BuyerLead {
  const leads = getAllLeads();
  const lead: BuyerLead = {
    ...leadData,
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  leads.unshift(lead);
  writeJsonFile(LEADS_FILE, leads);
  return lead;
}

export function updateLeadStatus(id: string, status: BuyerLead['status']): BuyerLead {
  const leads = getAllLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) {
    throw new Error('Lead not found.');
  }
  leads[idx] = { ...leads[idx], status };
  writeJsonFile(LEADS_FILE, leads);
  return leads[idx];
}
