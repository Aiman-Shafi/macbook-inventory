'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Camera, ChevronRight, Laptop, PackageCheck, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { formatBDT } from '@/lib/format/currency';
import { buildListingTitle } from '@/lib/listings/template-builder';
import type { UnitRecord } from '@/types/inventory';

type InventoryRow = UnitRecord & { days_in_stock: number };

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700',
  ready: 'bg-sky-100 text-sky-800',
  published: 'bg-emerald-100 text-emerald-800',
  reserved: 'bg-amber-100 text-amber-800',
  sold: 'bg-purple-100 text-purple-800',
  returned: 'bg-rose-100 text-rose-800',
  archived: 'bg-slate-100 text-slate-400',
};

// Stock only lists what customers can buy: drafts live in Intake, sold units in Sales
const STATUS_CHIPS: { value: string; label: string }[] = [
  { value: 'published,reserved', label: 'For sale' },
  { value: 'published', label: 'Available' },
  { value: 'reserved', label: 'On hold' },
];

const CHIPS = ['M1', 'M1 Pro', 'M2', 'M2 Pro', 'M3', 'M3 Pro', 'M4', 'M4 Pro', 'Intel'];
const RAMS = [8, 16, 18, 24, 32, 36, 48, 64];
const AGES = [
  { value: '15', label: '15+ days' },
  { value: '30', label: '30+ days (slow)' },
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
        active ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
      }`}
    >
      {children}
    </button>
  );
}

export default function InventoryPage() {
  const [showAdd, setShowAdd] = useState(false);
  const [units, setUnits] = useState<InventoryRow[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('published,reserved');
  const [chip, setChip] = useState('');
  const [ram, setRam] = useState('');
  const [minDays, setMinDays] = useState('');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = [chip, ram, minDays].filter(Boolean).length;

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    if (chip) params.set('chip', chip);
    if (ram) params.set('ram', ram);
    if (minDays) params.set('minDays', minDays);

    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/inventory?${params.toString()}`)
        .then((r) => r.json())
        .then((d) => {
          setUnits(d.units ?? []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [q, status, chip, ram, minDays]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-bold text-slate-900">Stock</h1>
          <span className="text-xs font-medium text-slate-500">
            {loading ? '…' : `${units.length} unit${units.length === 1 ? '' : 's'}`}
          </span>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            aria-expanded={showAdd}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" /> Add MacBook
          </button>
          {showAdd && (
            <>
              <button type="button" aria-label="Close" className="fixed inset-0 z-30 cursor-default" onClick={() => setShowAdd(false)} />
              <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <Link href="/intake/sealed" className="flex items-start gap-3 px-4 py-3 active:bg-slate-50">
                  <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">Brand-new (sealed)</span>
                    <span className="block text-xs text-slate-500">Pick from Apple&apos;s list, no photos</span>
                  </span>
                </Link>
                <Link
                  href="/intake/new"
                  className="flex w-full items-start gap-3 border-t border-slate-100 px-4 py-3 text-left active:bg-slate-50"
                >
                  <Camera className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">Used</span>
                    <span className="block text-xs text-slate-500">Photograph the screens, AI reads specs</span>
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Search + filter button in one row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Serial, MB-code or model"
            className="w-full rounded-xl border-0 bg-slate-200/70 py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters(true)}
          aria-label="Filters"
          className="relative rounded-xl bg-slate-200/70 px-3 text-slate-700"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {STATUS_CHIPS.map((c) => (
          <Chip key={c.value} active={status === c.value} onClick={() => setStatus(c.value)}>
            {c.label}
          </Chip>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chip && <FilterTag label={chip} onClear={() => setChip('')} />}
          {ram && <FilterTag label={`${ram} GB`} onClear={() => setRam('')} />}
          {minDays && <FilterTag label={`${minDays}+ days`} onClear={() => setMinDays('')} />}
        </div>
      )}

      {/* Results: thumbnail rows (Shopify Products on Mobbin) */}
      {loading ? (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-center gap-3 p-3">
              <div className="h-14 w-14 animate-pulse rounded-xl bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
              </div>
            </li>
          ))}
        </ul>
      ) : units.length === 0 ? (
        <div className="rounded-2xl bg-white px-6 py-12 text-center">
          <Laptop className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            {q || activeFilterCount > 0 ? 'No matching units' : 'Nothing for sale yet'}
          </p>
          <p className="text-xs text-slate-500">
            {q || activeFilterCount > 0
              ? 'Try another search or clear the filters.'
              : 'Units appear here once you publish them from Intake.'}
          </p>
          {!q && activeFilterCount === 0 && (
            <Link
              href="/intake"
              className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Go to Intake
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm">
          {units.map((u) => {
            const cover =
              u.unit_photos?.find((p) => p.is_cover && p.display_path) ??
              u.unit_photos?.find((p) => p.kind === 'product' && p.display_path);
            const price = u.discount_price || u.selling_price;
            return (
              <li key={u.id}>
                <Link
                  href={`/units/${u.id}`}
                  className="flex items-center gap-3 p-3 active:bg-slate-50"
                >
                  <Thumb src={cover?.display_path} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {u.model_family ? buildListingTitle(u) : 'Specs pending'}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs text-slate-500">
                      <span className="font-mono">{u.internal_code}</span>
                      <span>·</span>
                      <span className={u.days_in_stock >= 30 ? 'font-medium text-rose-600' : ''}>
                        {u.days_in_stock}d
                      </span>
                      {u.condition_grade === 'sealed' && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-emerald-700">New</span>
                        </>
                      )}
                      {u.cycle_count !== null && u.cycle_count !== undefined && (
                        <>
                          <span>·</span>
                          <span>{u.cycle_count} cycles</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        STATUS_BADGE[u.status] || 'bg-slate-100'
                      }`}
                    >
                      {u.status === 'published' ? 'For sale' : u.status === 'reserved' ? 'On hold' : u.status}
                    </span>
                    {price ? (
                      <span className="text-xs font-bold text-slate-900">{formatBDT(price)}</span>
                    ) : (
                      <span className="text-[11px] text-slate-400">No price</span>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* Filter sheet */}
      {showFilters && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center"
          onClick={() => setShowFilters(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            onClick={(e) => e.stopPropagation()}
            className="w-full space-y-4 rounded-t-3xl bg-white px-5 pb-8 pt-2.5 sm:max-w-md sm:rounded-3xl"
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={() => {
                  setChip('');
                  setRam('');
                  setMinDays('');
                }}
                className="text-sm font-medium text-sky-700"
              >
                Clear all
              </button>
            </div>
            <FilterGroup title="Chip">
              {CHIPS.map((c) => (
                <Chip key={c} active={chip === c} onClick={() => setChip(chip === c ? '' : c)}>
                  {c}
                </Chip>
              ))}
            </FilterGroup>
            <FilterGroup title="Memory">
              {RAMS.map((r) => (
                <Chip key={r} active={ram === String(r)} onClick={() => setRam(ram === String(r) ? '' : String(r))}>
                  {r} GB
                </Chip>
              ))}
            </FilterGroup>
            <FilterGroup title="Time in stock">
              {AGES.map((a) => (
                <Chip
                  key={a.value}
                  active={minDays === a.value}
                  onClick={() => setMinDays(minDays === a.value ? '' : a.value)}
                >
                  {a.label}
                </Chip>
              ))}
            </FilterGroup>
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-semibold text-white"
            >
              Show {units.length} unit{units.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterTag({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 py-1 pl-2.5 pr-1 text-xs font-medium text-sky-800">
      {label}
      <button type="button" onClick={onClear} aria-label={`Remove ${label}`} className="rounded-full p-0.5">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

/** Cover photo with a laptop placeholder when missing or unloadable */
function Thumb({ src }: { src?: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Laptop className="h-6 w-6 text-slate-300" />
        </div>
      )}
    </div>
  );
}
