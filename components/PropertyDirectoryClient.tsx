'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { PropertyListing } from '@/lib/types';
import PropertyImage from './PropertyImage';
import LeadCaptureForm from './LeadCaptureForm';

const ZONES = [
  'All Zones',
  'South Mumbai',
  'Central Mumbai',
  'Western Suburbs',
  'Eastern Suburbs',
  'Thane',
] as const;

interface PropertyDirectoryClientProps {
  properties: PropertyListing[];
  sourcePage: string;
}

export default function PropertyDirectoryClient({
  properties,
  sourcePage,
}: PropertyDirectoryClientProps) {
  const [selectedZone, setSelectedZone] = useState<string>('All Zones');
  const [maxBudgetCr, setMaxBudgetCr] = useState<number>(30);
  const [selectedLocationForForm, setSelectedLocationForForm] = useState<string>('Dadar West & East');
  const [selectedMessageForForm, setSelectedMessageForForm] = useState<string>('');

  const filtered = properties.filter((item) => {
    const zoneOk = selectedZone === 'All Zones' || item.zone === selectedZone;
    const budgetOk = item.priceMinCr <= maxBudgetCr;
    return zoneOk && budgetOk;
  });

  function handleRequestProperty(property: PropertyListing) {
    const locMap: Record<string, string> = {
      '/property-in-dadar-mumbai': 'Dadar West & East',
      '/luxury-flats-in-worli-mumbai': 'Worli Sea Face',
      '/flats-for-sale-in-bandra-west': 'Bandra West & Pali Hill',
      '/2-bhk-flats-in-powai-mumbai': 'Powai Lakefront',
      '/sea-facing-apartments-in-south-mumbai': 'South Mumbai (Prabhadevi / Malabar Hill)',
      '/new-residential-projects-in-thane-west': 'Thane West (Pokhran Rd / Ghodbunder)',
    };
    setSelectedLocationForForm(locMap[property.locationSlug] || 'Open to Advisor Recommendation');
    setSelectedMessageForForm(
      `Interested in ${property.title} (${property.microMarket}) — please share verified floor plans, RERA details (${property.reraId}), and direct developer cost sheet.`
    );
    const el = document.getElementById('enquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return (
    <div className="space-y-12">
      {/* Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg w-fit">
          {ZONES.map((zone) => (
            <button
              key={zone}
              type="button"
              onClick={() => setSelectedZone(zone)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedZone === zone
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {zone}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-700">
          <label htmlFor="budget-filter" className="font-medium whitespace-nowrap">
            Starting up to:
          </label>
          <select
            id="budget-filter"
            value={maxBudgetCr}
            onChange={(e) => setMaxBudgetCr(Number(e.target.value))}
            className="h-10 px-3 text-sm bg-white border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0F2942]"
          >
            <option value={30}>Any Budget</option>
            <option value={3}>Up to ₹3 Cr</option>
            <option value={5}>Up to ₹5 Cr</option>
            <option value={10}>Up to ₹10 Cr</option>
            <option value={15}>Up to ₹15 Cr</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-12 px-6 text-center bg-slate-50 border border-slate-200 rounded-lg space-y-3">
          <p className="text-base font-medium text-slate-900">
            No listings match the current zone and budget filter.
          </p>
          <p className="text-sm text-slate-600">
            Reset filters or submit your exact requirement below for off-market Mumbai inventory.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedZone('All Zones');
              setMaxBudgetCr(30);
            }}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((property) => (
            <article
              key={property.id}
              className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <PropertyImage
                  src={property.image}
                  alt={property.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  fallbackTitle={property.title}
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{property.zone}</span>
                    <span aria-hidden="true">·</span>
                    <span>{property.possession}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{property.reraId}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-950">
                      {property.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">{property.microMarket}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="block text-slate-500">Indicative Price</span>
                      <span className="font-mono font-medium text-slate-950 tabular-nums">
                        {property.priceDisplay}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">RERA Carpet Area</span>
                      <span className="font-mono font-medium text-slate-950 tabular-nums">
                        {property.carpetArea}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                    {property.highlights.slice(0, 2).map((hl) => (
                      <li key={hl} className="leading-relaxed">
                        — {hl}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleRequestProperty(property)}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Request Cost Sheet
                  </button>
                  <Link
                    href={property.locationSlug}
                    className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Area Guide</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Synchronized Lead Form */}
      <div className="pt-4">
        <LeadCaptureForm
          key={`${selectedLocationForForm}-${selectedMessageForForm}`}
          sourcePage={sourcePage}
          defaultLocation={selectedLocationForForm}
          defaultMessage={selectedMessageForForm}
          heading="Get Direct Developer Pricing & Floor Plans"
          subheading="Select any residence above or submit your custom brief to receive MahaRERA carpet-area comparisons and private viewing slots."
        />
      </div>
    </div>
  );
}
