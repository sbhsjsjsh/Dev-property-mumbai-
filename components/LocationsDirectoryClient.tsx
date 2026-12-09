'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import PropertyImage from './PropertyImage';

export interface LocationDirectoryItem {
  id: string;
  slug: string;
  primaryKeyword: string;
  locationArea: string;
  priceRange: string;
  avgRateSqFt: string;
  intro: string;
  heroImage: string;
  heroImageAlt: string;
  category: 'corridors' | 'segments' | 'advisory';
}

interface LocationsDirectoryClientProps {
  items: LocationDirectoryItem[];
}

export default function LocationsDirectoryClient({ items }: LocationsDirectoryClientProps) {
  const [category, setCategory] = useState<'all' | 'corridors' | 'segments' | 'advisory'>('all');
  const [query, setQuery] = useState('');

  const featuredItems = useMemo(() => items.slice(0, 6), [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.primaryKeyword.toLowerCase().includes(q) ||
        item.locationArea.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [items, category, query]);

  return (
    <div className="space-y-14">
      {/* Flagship 6 Visual Location Cards */}
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 mb-6">
          Flagship Mumbai Micro-Markets
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredItems.map((loc) => (
            <article
              key={loc.id}
              className="flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <div className="relative aspect-[4/3] w-full bg-slate-100">
                <PropertyImage
                  src={loc.heroImage}
                  alt={loc.heroImageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  fallbackTitle={loc.primaryKeyword}
                />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    {loc.locationArea} ·{' '}
                    <span className="font-mono tabular-nums">{loc.priceRange}</span>
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-slate-950">
                    {loc.primaryKeyword}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {loc.intro}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {loc.avgRateSqFt}
                  </span>
                  <Link
                    href={loc.slug}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2942] hover:underline"
                  >
                    <span>Explore Guide</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Complete Searchable Directory of All Dev Property Mumbai Guides */}
      <div className="pt-8 border-t border-slate-200 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
              Complete Dev Property Mumbai Directory ({items.length} Guides)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Browse dedicated RERA-verified guides across Mumbai neighbourhoods, property configurations,
              and advisory desks.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search suburb, BHK, or guide..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              { id: 'all', label: `All (${items.length})` },
              { id: 'corridors', label: 'Mumbai Suburbs' },
              { id: 'segments', label: 'Property Types & BHK' },
              { id: 'advisory', label: 'Dev Property Services' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === tab.id
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600">
            No Mumbai guides matched your search. Try a different suburb or clear the search input.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => (
              <Link
                key={item.id}
                href={item.slug}
                className="p-4 bg-white border border-slate-200 rounded-lg hover:border-slate-400 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-950 leading-snug">
                      {item.primaryKeyword}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-slate-500">{item.locationArea}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-600 tabular-nums">
                  <span className="truncate">{item.priceRange}</span>
                  <span className="text-slate-400 truncate">{item.avgRateSqFt}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
