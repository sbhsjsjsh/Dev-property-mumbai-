'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  FileText,
  PlusCircle,
  Users,
  Globe,
  LogOut,
  ExternalLink,
  Search,
  Eye,
  Trash2,
  Lock,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import type { BuyerLead, LeadStatus, SeoPage, SiteSettings } from '@/lib/types';

type AdminTab = 'pages' | 'publish' | 'leads' | 'settings';
type PageFilter = 'all' | 'live' | 'draft' | 'indexable' | 'noindex';

interface AdminSeoPage extends SeoPage {
  canonicalUrl: string;
}

interface DashboardStats {
  totalPages: number;
  livePages: number;
  draftPages: number;
  indexablePages: number;
  noindexPages: number;
  sitemapIncludedPages: number;
  totalLeads: number;
  newLeads: number;
}

const IMAGE_CHOICES = [
  { label: 'Mumbai Coastal Skyline', value: '/images/hero-mumbai-skyline.jpg' },
  { label: 'Worli Sea-Facing Residence', value: '/images/property-worli-penthouse.jpg' },
  { label: 'Bandra West Boutique Tower', value: '/images/property-bandra-residences.jpg' },
  { label: 'Dadar Podium High-Rise', value: '/images/property-dadar-tower.jpg' },
  { label: 'Powai Lakeview Terrace', value: '/images/property-powai-lakeview.jpg' },
];

function slugifyKeyword(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned ? `/${cleaned}` : '';
}

export default function AdminDashboardClient() {
  // Token kept strictly in React memory — never persisted in localStorage or sessionStorage
  const [token, setToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('pages');
  const [pages, setPages] = useState<AdminSeoPage[]>([]);
  const [leads, setLeads] = useState<BuyerLead[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [resolvedSiteUrl, setResolvedSiteUrl] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Table filtering & content modal
  const [searchQuery, setSearchQuery] = useState('');
  const [pageFilter, setPageFilter] = useState<PageFilter>('all');
  const [viewingPage, setViewingPage] = useState<AdminSeoPage | null>(null);

  // Publish new SEO page state
  const [newName, setNewName] = useState('');
  const [newPrimaryKeyword, setNewPrimaryKeyword] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newRelatedKeywords, setNewRelatedKeywords] = useState('');
  const [newMetaDescription, setNewMetaDescription] = useState('');
  const [newH1, setNewH1] = useState('');
  const [newIntro, setNewIntro] = useState('');
  const [newLocationArea, setNewLocationArea] = useState('Mumbai, Maharashtra');
  const [newPriceRange, setNewPriceRange] = useState('₹2.50 Cr – ₹6.50 Cr');
  const [newAvgRate, setNewAvgRate] = useState('₹34,000 – ₹46,000 / sq.ft.');
  const [newHeroImage, setNewHeroImage] = useState('/images/property-dadar-tower.jpg');
  const [newSectionH2, setNewSectionH2] = useState('');
  const [newSectionBody, setNewSectionBody] = useState('');
  const [newSubH3, setNewSubH3] = useState('');
  const [newSubBody, setNewSubBody] = useState('');
  const [newStatus, setNewStatus] = useState<'live' | 'draft'>('live');
  const [newIndexable, setNewIndexable] = useState(true);
  const [publishing, setPublishing] = useState(false);

  // Domain & Inspector state
  const [domainInput, setDomainInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [robotsPreview, setRobotsPreview] = useState('');
  const [sitemapPreview, setSitemapPreview] = useState('');
  const [loadingInspectors, setLoadingInspectors] = useState(false);

  const loadAllData = useCallback(async (authToken: string) => {
    setLoadingData(true);
    try {
      const headers = { Authorization: `Bearer ${authToken}` };
      const [pagesRes, leadsRes, settingsRes] = await Promise.all([
        fetch('/api/admin/pages', { headers }),
        fetch('/api/admin/leads', { headers }),
        fetch('/api/admin/settings', { headers }),
      ]);

      if (pagesRes.status === 401 || leadsRes.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const pagesJson = await pagesRes.json();
      const leadsJson = await leadsRes.json();
      const settingsJson = await settingsRes.json();

      setPages(pagesJson.pages || []);
      setStats(pagesJson.stats || null);
      setLeads(leadsJson.leads || []);
      setSettings(settingsJson.settings || null);
      setResolvedSiteUrl(settingsJson.resolvedSiteUrl || pagesJson.siteUrl || '');
      setDomainInput(settingsJson.settings?.domain || '');
    } catch {
      setFeedback({ type: 'error', text: 'Failed to synchronize dashboard data.' });
    } finally {
      setLoadingData(false);
    }
  }, []);

  const loadTechnicalInspectors = useCallback(async () => {
    setLoadingInspectors(true);
    try {
      const [robotsRes, sitemapRes] = await Promise.all([
        fetch('/robots.txt', { cache: 'no-store' }),
        fetch('/sitemap.xml', { cache: 'no-store' }),
      ]);
      setRobotsPreview(await robotsRes.text());
      setSitemapPreview(await sitemapRes.text());
    } catch {
      setRobotsPreview('Unable to load /robots.txt');
      setSitemapPreview('Unable to load /sitemap.xml');
    } finally {
      setLoadingInspectors(false);
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      await loadAllData(data.token);
      await loadTechnicalInspectors();
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setPages([]);
    setLeads([]);
    setStats(null);
    setViewingPage(null);
    setFeedback(null);
  }

  async function handleTogglePageField(
    page: AdminSeoPage,
    field: 'status' | 'indexable'
  ) {
    if (!token) return;
    setFeedback(null);
    const payload =
      field === 'status'
        ? { id: page.id, status: page.status === 'live' ? 'draft' : 'live' }
        : { id: page.id, indexable: !page.indexable };

    try {
      const res = await fetch('/api/admin/pages', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Unable to update page.' });
        return;
      }
      setPages((prev) => prev.map((p) => (p.id === page.id ? data.page : p)));
      setStats(data.stats);
      setFeedback({
        type: 'success',
        text: `Updated "${page.name}" and synchronized /sitemap.xml.`,
      });
      await loadTechnicalInspectors();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update page status.' });
    }
  }

  async function handleDeletePage(page: AdminSeoPage) {
    if (!token || page.isSystemRoute) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/pages?id=${encodeURIComponent(page.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Unable to delete page.' });
        return;
      }
      setPages((prev) => prev.filter((p) => p.id !== page.id));
      setStats(data.stats);
      if (viewingPage?.id === page.id) setViewingPage(null);
      setFeedback({
        type: 'success',
        text: `Removed "${page.slug}" and updated /sitemap.xml.`,
      });
      await loadTechnicalInspectors();
    } catch {
      setFeedback({ type: 'error', text: 'Error deleting page.' });
    }
  }

  async function handlePublishPage(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);
    setPublishing(true);

    try {
      const finalSlug = newSlug.trim() || slugifyKeyword(newPrimaryKeyword);
      const business = settings?.businessName || 'Dev Property';
      const sections = newSectionH2.trim()
        ? [
            {
              h2: newSectionH2.trim(),
              body:
                newSectionBody.trim() ||
                `Comprehensive Mumbai real estate advisory for ${newPrimaryKeyword.trim()}.`,
              subsections:
                newSubH3.trim() && newSubBody.trim()
                  ? [{ h3: newSubH3.trim(), body: newSubBody.trim() }]
                  : undefined,
            },
          ]
        : [];

      const res = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName.trim() || newPrimaryKeyword.trim(),
          slug: finalSlug,
          primaryKeyword: newPrimaryKeyword.trim(),
          relatedKeywords: newRelatedKeywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          metaTitle: `${newPrimaryKeyword.trim()} | ${business}`,
          metaDescription: newMetaDescription.trim(),
          h1: newH1.trim() || newPrimaryKeyword.trim(),
          intro: newIntro.trim(),
          locationArea: newLocationArea.trim(),
          priceRange: newPriceRange.trim(),
          avgRateSqFt: newAvgRate.trim(),
          heroImage: newHeroImage,
          heroImageAlt: `${newPrimaryKeyword.trim()} residences in Mumbai by ${business}`,
          sections,
          status: newStatus,
          indexable: newIndexable,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not publish page.' });
        return;
      }

      setPages((prev) => [...prev, data.page]);
      setStats(data.stats);
      setNewName('');
      setNewPrimaryKeyword('');
      setNewSlug('');
      setNewRelatedKeywords('');
      setNewMetaDescription('');
      setNewH1('');
      setNewIntro('');
      setNewSectionH2('');
      setNewSectionBody('');
      setNewSubH3('');
      setNewSubBody('');
      setActiveTab('pages');
      setFeedback({
        type: 'success',
        text: `Published "${data.page.slug}" — live route active and /sitemap.xml updated automatically.`,
      });
      await loadTechnicalInspectors();
    } catch {
      setFeedback({ type: 'error', text: 'Network error publishing page.' });
    } finally {
      setPublishing(false);
    }
  }

  async function handleLeadStatusChange(leadId: string, nextStatus: LeadStatus) {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: leadId, status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
      }
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update lead status.' });
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ domain: domainInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Unable to save domain settings.' });
        return;
      }
      setSettings(data.settings);
      setResolvedSiteUrl(data.resolvedSiteUrl);
      await loadAllData(token);
      await loadTechnicalInspectors();
      setFeedback({
        type: 'success',
        text: `Domain updated to ${data.resolvedSiteUrl}. Canonical URLs, /robots.txt, and /sitemap.xml synced.`,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Network error saving domain settings.' });
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pages.filter((p) => {
      if (pageFilter === 'live' && p.status !== 'live') return false;
      if (pageFilter === 'draft' && p.status !== 'draft') return false;
      if (pageFilter === 'indexable' && !p.indexable) return false;
      if (pageFilter === 'noindex' && p.indexable) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.primaryKeyword.toLowerCase().includes(q) ||
        p.relatedKeywords.some((k) => k.toLowerCase().includes(q)) ||
        p.metaTitle.toLowerCase().includes(q)
      );
    });
  }, [pages, pageFilter, searchQuery]);

  // --- Unauthenticated View ---
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Link href="/" className="font-display text-xl font-semibold text-slate-950">
                Dev Property
              </Link>
              <Lock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-semibold text-slate-950 pt-2">
              Private SEO &amp; Leads Console
            </h1>
            <p className="text-sm text-slate-600">
              Sign in with your administrator password to manage website pages, sitemap indexing, and
              Mumbai buyer enquiries.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700 mb-1.5">
                Administrator Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Server-verified session · noindex protected</span>
            <Link href="/" className="text-slate-700 hover:text-slate-950 font-medium">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Workspace ---
  const navItems: { id: AdminTab; label: string; icon: typeof FileText; count?: number }[] = [
    { id: 'pages', label: 'SEO Pages', icon: FileText, count: stats?.totalPages },
    { id: 'publish', label: 'Publish New Page', icon: PlusCircle },
    { id: 'leads', label: 'Buyer Leads', icon: Users, count: stats?.totalLeads },
    { id: 'settings', label: 'Domain & Sitemap', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col shrink-0">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-semibold text-slate-950 whitespace-nowrap">
            Dev Property
          </Link>
          <span className="font-mono text-[11px] text-slate-500">Admin</span>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'settings') void loadTechnicalInspectors();
                }}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-slate-200 space-y-2 text-xs text-slate-500">
          <p className="truncate font-mono" title={resolvedSiteUrl}>
            {resolvedSiteUrl}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">
              sitemap.xml
            </a>
            <span aria-hidden="true">·</span>
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">
              robots.txt
            </a>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-500 truncate">
            <span>Dev Property</span>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="font-medium text-slate-950">
              {activeTab === 'pages' && 'SEO Page Inventory'}
              {activeTab === 'publish' && 'Publish Keyword Page'}
              {activeTab === 'leads' && 'Mumbai Buyer Leads'}
              {activeTab === 'settings' && 'Domain, Sitemap & Robots'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void loadAllData(token)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] w-full mx-auto">
          {/* Summary KPI Row */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">Total Pages</p>
                <p className="mt-1 font-mono text-2xl font-medium text-slate-950 tabular-nums">
                  {stats.totalPages}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">Live Pages</p>
                <p className="mt-1 font-mono text-2xl font-medium text-emerald-700 tabular-nums">
                  {stats.livePages}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">Draft Pages</p>
                <p className="mt-1 font-mono text-2xl font-medium text-amber-700 tabular-nums">
                  {stats.draftPages}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">Indexable</p>
                <p className="mt-1 font-mono text-2xl font-medium text-slate-950 tabular-nums">
                  {stats.indexablePages}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">Noindex</p>
                <p className="mt-1 font-mono text-2xl font-medium text-slate-600 tabular-nums">
                  {stats.noindexPages}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500">In Sitemap</p>
                <p className="mt-1 font-mono text-2xl font-medium text-[#0F2942] tabular-nums">
                  {stats.sitemapIncludedPages}
                </p>
              </div>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span className="flex items-center gap-2">
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss notification"
                className="p-1 hover:opacity-70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: SEO PAGES TABLE */}
          {activeTab === 'pages' && (
            <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
                  {(['all', 'live', 'draft', 'indexable', 'noindex'] as PageFilter[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setPageFilter(f)}
                      className={`px-3 py-1.5 text-xs font-medium rounded capitalize transition-colors cursor-pointer whitespace-nowrap ${
                        pageFilter === f
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1 md:w-64">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search slug or keyword..."
                      className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('publish')}
                    className="h-9 px-3.5 text-xs font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] whitespace-nowrap cursor-pointer"
                  >
                    New Page
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Page &amp; Slug</th>
                      <th className="py-3 px-4">Primary &amp; Related Keywords</th>
                      <th className="py-3 px-4 min-w-[260px]">Meta Title &amp; Description</th>
                      <th className="py-3 px-4">Indexing</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {filteredPages.map((page) => (
                      <tr key={page.id} className="hover:bg-slate-50/70 align-top">
                        <td className="py-3.5 px-4 space-y-1">
                          <div className="font-semibold text-slate-950">{page.name}</div>
                          <div className="font-mono text-[11px] text-slate-600 break-all">
                            {page.slug}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                            Updated {page.lastmod}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 space-y-1.5 max-w-[240px]">
                          <div className="font-medium text-slate-900">{page.primaryKeyword}</div>
                          <div className="text-[11px] text-slate-500 leading-relaxed">
                            {page.relatedKeywords.join(' · ') || '—'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 space-y-1.5 max-w-[340px]">
                          <div className="font-medium text-slate-900">
                            {page.metaTitle}{' '}
                            <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                              ({page.metaTitle.length}ch)
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                            {page.metaDescription}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleTogglePageField(page, 'indexable')}
                            className={`text-xs font-medium underline-offset-2 hover:underline cursor-pointer ${
                              page.indexable ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {page.indexable ? 'Indexable' : 'Noindex'}
                          </button>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleTogglePageField(page, 'status')}
                            className={`text-xs font-medium underline-offset-2 hover:underline cursor-pointer ${
                              page.status === 'live' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {page.status === 'live' ? 'Live' : 'Draft'}
                          </button>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingPage(page)}
                              title="View full SEO content"
                              className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {page.status === 'live' && (
                              <a
                                href={page.slug}
                                target="_blank"
                                rel="noreferrer"
                                title="Open live page"
                                className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            {!page.isSystemRoute && (
                              <button
                                type="button"
                                onClick={() => void handleDeletePage(page)}
                                title="Delete page"
                                className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TAB 2: PUBLISH NEW KEYWORD PAGE */}
          {activeTab === 'publish' && (
            <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 max-w-4xl">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-950">
                  Publish New SEO Keyword Page
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Published pages go live immediately at their slug route and automatically synchronize
                  with <span className="font-mono">/sitemap.xml</span> and the SEO dashboard.
                </p>
              </div>

              <form onSubmit={handlePublishPage} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Primary Keyword *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 3 BHK Flats in Lower Parel Mumbai"
                      value={newPrimaryKeyword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewPrimaryKeyword(val);
                        if (!newName) setNewName(val);
                        setNewSlug(slugifyKeyword(val));
                        if (!newH1) setNewH1(`${val}: RERA-Verified Residences`);
                      }}
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      SEO-Friendly Slug *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="/3-bhk-flats-in-lower-parel-mumbai"
                      value={newSlug}
                      onChange={(e) => setNewSlug(e.target.value)}
                      className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Page Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="3 BHK Flats in Lower Parel"
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Auto Meta Title Preview
                    </label>
                    <div className="h-10 px-3 flex items-center text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-md truncate">
                      {newPrimaryKeyword
                        ? `${newPrimaryKeyword} | ${settings?.businessName || 'Dev Property'}`
                        : 'Primary Keyword | Dev Property'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    3–5 Related Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Lower Parel luxury apartments, 3 BHK in South Central Mumbai, RERA flats Lower Parel"
                    value={newRelatedKeywords}
                    onChange={(e) => setNewRelatedKeywords(e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-700">
                      Unique Meta Description * (120–160 chars recommended)
                    </label>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {newMetaDescription.length} chars
                    </span>
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Discover RERA-verified 3 BHK flats in Lower Parel Mumbai with direct developer pricing, carpet-area comparisons, and private site visits by Dev Property."
                    value={newMetaDescription}
                    onChange={(e) => setNewMetaDescription(e.target.value)}
                    className="w-full p-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">H1 Heading *</label>
                    <input
                      type="text"
                      required
                      value={newH1}
                      onChange={(e) => setNewH1(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Featured Visual Asset
                    </label>
                    <select
                      value={newHeroImage}
                      onChange={(e) => setNewHeroImage(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                    >
                      {IMAGE_CHOICES.map((img) => (
                        <option key={img.value} value={img.value}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Micro-Market Area</label>
                    <input
                      type="text"
                      value={newLocationArea}
                      onChange={(e) => setNewLocationArea(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Price Range</label>
                    <input
                      type="text"
                      value={newPriceRange}
                      onChange={(e) => setNewPriceRange(e.target.value)}
                      className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Avg. Carpet Rate</label>
                    <input
                      type="text"
                      value={newAvgRate}
                      onChange={(e) => setNewAvgRate(e.target.value)}
                      className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Introduction Paragraph *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newIntro}
                    onChange={(e) => setNewIntro(e.target.value)}
                    placeholder="Write original, buyer-focused overview of this Mumbai location or property segment..."
                    className="w-full p-3 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Primary H2 Section Heading
                    </label>
                    <input
                      type="text"
                      value={newSectionH2}
                      onChange={(e) => setNewSectionH2(e.target.value)}
                      placeholder="e.g. Connectivity & Lifestyle Advantages"
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      H3 Subheading (Optional)
                    </label>
                    <input
                      type="text"
                      value={newSubH3}
                      onChange={(e) => setNewSubH3(e.target.value)}
                      placeholder="e.g. Carpet Area & Investment Outlook"
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">H2 Content</label>
                    <textarea
                      rows={3}
                      value={newSectionBody}
                      onChange={(e) => setNewSectionBody(e.target.value)}
                      className="w-full p-3 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">H3 Content</label>
                    <textarea
                      rows={3}
                      value={newSubBody}
                      onChange={(e) => setNewSubBody(e.target.value)}
                      className="w-full p-3 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-6 text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as 'live' | 'draft')}
                      className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="live">Publish as Live</option>
                      <option value="draft">Save as Draft</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newIndexable}
                      onChange={(e) => setNewIndexable(e.target.checked)}
                      className="w-4 h-4 accent-[#0F2942]"
                    />
                    <span>Indexable (include in sitemap.xml when Live)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={publishing}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] disabled:opacity-60 cursor-pointer"
                >
                  {publishing ? 'Publishing...' : 'Publish SEO Page & Update Sitemap'}
                </button>
              </form>
            </section>
          )}

          {/* TAB 3: BUYER LEADS */}
          {activeTab === 'leads' && (
            <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-950">Mumbai Buyer Enquiries</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Captured automatically from the homepage, location SEO pages, and contact forms.
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  {leads.length} total leads
                </span>
              </div>

              {leads.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No buyer enquiries recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                        <th className="py-3 px-4">Buyer &amp; Contact</th>
                        <th className="py-3 px-4">Mumbai Brief</th>
                        <th className="py-3 px-4">Source Route</th>
                        <th className="py-3 px-4">Requirement Note</th>
                        <th className="py-3 px-4">Pipeline Stage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {leads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50/70 align-top">
                          <td className="py-3.5 px-4 space-y-1">
                            <div className="font-semibold text-slate-950">{lead.fullName}</div>
                            <div className="font-mono text-slate-700 tabular-nums">{lead.phone}</div>
                            <div className="text-slate-500">{lead.email}</div>
                          </td>
                          <td className="py-3.5 px-4 space-y-1">
                            <div className="font-medium text-slate-900">{lead.preferredLocation}</div>
                            <div className="text-slate-600">
                              {lead.configuration} ·{' '}
                              <span className="font-mono tabular-nums">{lead.budget}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                            {lead.sourcePage}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                            {lead.message || '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={lead.status}
                              onChange={(e) =>
                                void handleLeadStatusChange(lead.id, e.target.value as LeadStatus)
                              }
                              className="h-8 px-2 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0F2942]"
                            >
                              <option value="new">New Lead</option>
                              <option value="contacted">Contacted</option>
                              <option value="site_visit">Site Visit Scheduled</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* TAB 4: DOMAIN, SITEMAP & ROBOTS INSPECTOR */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <section className="bg-white border border-slate-200 rounded-lg p-6 max-w-3xl space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-950">
                    Canonical Domain Configuration
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Leave blank to automatically use the active host environment URL, or set your
                    production domain (e.g. <span className="font-mono">https://devproperty.in</span>)
                    to update canonicals, <span className="font-mono">/robots.txt</span>, and{' '}
                    <span className="font-mono">/sitemap.xml</span>.
                  </p>
                </div>

                <form onSubmit={handleSaveSettings} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="https://yourdomain.com"
                    className="flex-1 h-10 px-3.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
                  />
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="h-10 px-5 text-xs font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {savingSettings ? 'Saving...' : 'Save Domain'}
                  </button>
                </form>

                <p className="text-xs text-slate-500">
                  Active Canonical Origin:{' '}
                  <span className="font-mono text-slate-900">{resolvedSiteUrl}</span>
                </p>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-900">/robots.txt</span>
                    <button
                      type="button"
                      onClick={() => void loadTechnicalInspectors()}
                      className="text-xs text-[#0F2942] hover:underline cursor-pointer"
                    >
                      {loadingInspectors ? 'Loading...' : 'Refresh'}
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono text-slate-700 bg-slate-50 overflow-x-auto max-h-80">
                    {robotsPreview || 'Click Refresh to inspect /robots.txt'}
                  </pre>
                </section>

                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-900">/sitemap.xml</span>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#0F2942] hover:underline"
                    >
                      Open XML
                    </a>
                  </div>
                  <pre className="p-4 text-xs font-mono text-slate-700 bg-slate-50 overflow-x-auto max-h-80">
                    {sitemapPreview || 'Click Refresh to inspect /sitemap.xml'}
                  </pre>
                </section>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Full Content View Modal */}
      {viewingPage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`SEO Content View for ${viewingPage.name}`}
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-950">{viewingPage.name}</h2>
                <p className="font-mono text-xs text-slate-500">{viewingPage.canonicalUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPage(null)}
                aria-label="Close content view"
                className="p-1.5 text-slate-500 hover:text-slate-950 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-md text-xs">
                <div>
                  <span className="text-slate-500 block">Primary Keyword</span>
                  <span className="font-semibold text-slate-950">{viewingPage.primaryKeyword}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status &amp; Indexing</span>
                  <span className="font-semibold text-slate-950">
                    {viewingPage.status.toUpperCase()} ·{' '}
                    {viewingPage.indexable ? 'INDEXABLE' : 'NOINDEX'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Related Keywords</span>
                  <span className="text-slate-800">{viewingPage.relatedKeywords.join(', ')}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Meta Title</span>
                  <span className="font-medium text-slate-950">{viewingPage.metaTitle}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Meta Description</span>
                  <span className="text-slate-800">{viewingPage.metaDescription}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500">H1 &amp; Introduction</h3>
                <p className="font-display text-xl font-semibold text-slate-950">{viewingPage.h1}</p>
                <p className="text-slate-700 leading-relaxed">{viewingPage.intro}</p>
              </div>

              {viewingPage.sections.map((sec) => (
                <div key={sec.h2} className="space-y-2 pt-3 border-t border-slate-200">
                  <h4 className="font-semibold text-slate-950">H2: {sec.h2}</h4>
                  <p className="text-slate-700 leading-relaxed">{sec.body}</p>
                  {sec.subsections?.map((sub) => (
                    <div key={sub.h3} className="pl-4 pt-1 space-y-1">
                      <h5 className="text-xs font-semibold text-slate-900">H3: {sub.h3}</h5>
                      <p className="text-xs text-slate-600 leading-relaxed">{sub.body}</p>
                    </div>
                  ))}
                </div>
              ))}

              {viewingPage.internalLinks.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <h4 className="text-xs font-semibold text-slate-500">Internal Links</h4>
                  <ul className="space-y-1 text-xs">
                    {viewingPage.internalLinks.map((l) => (
                      <li key={l.href} className="flex items-center justify-between">
                        <span className="text-slate-800">{l.label}</span>
                        <span className="font-mono text-slate-500">{l.href}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">Lastmod: {viewingPage.lastmod}</span>
              <div className="flex items-center gap-3">
                {viewingPage.status === 'live' && (
                  <a
                    href={viewingPage.slug}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E]"
                  >
                    Open Live Page
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setViewingPage(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
