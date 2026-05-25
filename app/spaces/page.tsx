'use client';

import { useCallback, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Star,
  LayoutGrid,
  List,
  ChevronRight,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Wifi,
  Car,
  Wind,
  Coffee,
  Monitor,
  Printer,
  Lock,
} from 'lucide-react';
import { useWorkspaces, useWorkspaceFiltersFromURL, type WorkspaceFilter } from '@/hooks/useWorkspaces';
import SkeletonCard from '@/components/common/Skeletoncard';
import WorkspaceCard from '@/components/workspace/WorkspaceCard';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import type { Workspace } from '@/types';

// ─── Constants ────────────────────────────────────────────────────────────────

const SPACE_TYPES = [
  { value: 'meeting_room', label: 'Meeting Room' },
  { value: 'private_office', label: 'Private Office' },
  { value: 'coworking', label: 'Coworking' },
  { value: 'event_space', label: 'Event Space' },
];

const FACILITY_OPTIONS = [
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'parkir', label: 'Parkir', icon: Car },
  { value: 'ac', label: 'AC', icon: Wind },
  { value: 'pantry', label: 'Pantry', icon: Coffee },
  { value: 'proyektor', label: 'Proyektor', icon: Monitor },
  { value: 'print', label: 'Print', icon: Printer },
  { value: 'locker', label: 'Locker', icon: Lock },
];

const SORT_OPTIONS = [
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'rating_desc', label: 'Rating Tertinggi' },
  { value: 'newest', label: 'Terbaru' },
];

const MAX_PRICE = 5_000_000;

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

// ─── Sidebar Filter ────────────────────────────────────────────────────────────

interface FilterState {
  types: string[];
  facilities: string[];
  priceRange: [number, number];
  rating: number;
}

function SidebarFilter({
  city,
  initial,
  onApply,
  onReset,
}: {
  city?: string;
  initial: FilterState;
  onApply: (f: FilterState) => void;
  onReset: () => void;
}) {
  const router = useRouter();
  const [local, setLocal] = useState<FilterState>(initial);

  const toggleType = (v: string) =>
    setLocal((p) => ({
      ...p,
      types: p.types.includes(v) ? p.types.filter((x) => x !== v) : [...p.types, v],
    }));

  const toggleFacility = (v: string) =>
    setLocal((p) => ({
      ...p,
      facilities: p.facilities.includes(v)
        ? p.facilities.filter((x) => x !== v)
        : [...p.facilities, v],
    }));

  return (
    <aside className="w-[280px] shrink-0 space-y-6">
      {/* City */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-0.5">Kota</p>
          <p className="text-base font-bold text-slate-800">{city ?? 'Semua Kota'}</p>
        </div>
        <button
          onClick={() => router.push('/spaces')}
          className="text-xs text-teal-600 hover:text-teal-700 font-medium underline underline-offset-2"
        >
          Ganti kota
        </button>
      </div>

      <hr className="border-slate-200" />

      {/* Type */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-slate-700">Tipe Space</p>
        {SPACE_TYPES.map(({ value, label }) => (
          <label key={value} className="flex items-center gap-2.5 cursor-pointer group">
            <Checkbox
              checked={local.types.includes(value)}
              onCheckedChange={() => toggleType(value)}
              className="rounded-md"
            />
            <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
              {label}
            </span>
          </label>
        ))}
      </div>

      <hr className="border-slate-200" />

      {/* Price */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-slate-700">Harga per Hari</p>
        <Slider
          min={0}
          max={MAX_PRICE}
          step={50_000}
          value={local.priceRange}
          onValueChange={(v) => setLocal((p) => ({ ...p, priceRange: v as [number, number] }))}
          className="mt-2"
        />
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{formatRupiah(local.priceRange[0])}</span>
          <span>{formatRupiah(local.priceRange[1])}</span>
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Facilities */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-slate-700">Fasilitas</p>
        <div className="grid grid-cols-2 gap-y-2 gap-x-3">
          {FACILITY_OPTIONS.map(({ value, label, icon: Icon }) => (
            <label key={value} className="flex items-center gap-2 cursor-pointer group">
              <Checkbox
                checked={local.facilities.includes(value)}
                onCheckedChange={() => toggleFacility(value)}
                className="rounded-md"
              />
              <div className="flex items-center gap-1.5 text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                <Icon size={13} />
                {label}
              </div>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Rating */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-slate-700">Rating Minimum</p>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((r) => (
            <button
              key={r}
              onClick={() => setLocal((p) => ({ ...p, rating: p.rating === r ? 0 : r }))}
              className="focus:outline-none"
            >
              <Star
                size={22}
                className={cn(
                  'transition-colors',
                  r <= local.rating
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-slate-200 text-slate-200 hover:fill-amber-200 hover:text-amber-200'
                )}
              />
            </button>
          ))}
          {local.rating > 0 && (
            <span className="text-xs text-slate-500 ml-1">{local.rating}+ bintang</span>
          )}
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <Button
          onClick={() => onApply(local)}
          className="w-full bg-teal-600 hover:bg-teal-700 rounded-xl"
        >
          <SlidersHorizontal size={15} className="mr-2" />
          Terapkan Filter
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const reset: FilterState = {
              types: [],
              facilities: [],
              priceRange: [0, MAX_PRICE],
              rating: 0,
            };
            setLocal(reset);
            onReset();
          }}
          className="w-full rounded-xl border-slate-300 text-slate-600"
        >
          <X size={15} className="mr-2" />
          Reset
        </Button>
      </div>
    </aside>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <svg width="180" height="140" viewBox="0 0 180 140" fill="none" className="mb-6 opacity-80">
        <rect x="20" y="30" width="140" height="90" rx="12" fill="#f1f5f9" />
        <rect x="35" y="48" width="60" height="8" rx="4" fill="#cbd5e1" />
        <rect x="35" y="62" width="40" height="6" rx="3" fill="#e2e8f0" />
        <rect x="35" y="74" width="50" height="6" rx="3" fill="#e2e8f0" />
        <rect x="35" y="90" width="80" height="16" rx="8" fill="#e2e8f0" />
        <line x1="134" y1="94" x2="146" y2="106" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        <line x1="146" y1="94" x2="134" y2="106" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
      </svg>
      <p className="text-lg font-semibold text-slate-700 mb-1">
        Tidak ada space yang sesuai filter
      </p>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">
        Coba ubah atau hapus beberapa filter untuk melihat lebih banyak pilihan.
      </p>
      <Button
        onClick={onReset}
        variant="outline"
        className="rounded-xl border-teal-300 text-teal-700 hover:bg-teal-50"
      >
        <X size={15} className="mr-2" />
        Reset Filter
      </Button>
    </div>
  );
}

// ─── Pagination helper ─────────────────────────────────────────────────────────

function buildPageItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'ellipsis', total];
  if (current >= total - 3) return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function SpacesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlFilters = useWorkspaceFiltersFromURL();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading, isError } = useWorkspaces(urlFilters);

  const workspaces: Workspace[] = data?.data ?? [];
  const pagination = data?.pagination;
  const city = urlFilters.city;

  const initialFilter: FilterState = {
    types: urlFilters.type ? [urlFilters.type] : [],
    facilities: urlFilters.facilities ?? [],
    priceRange: [urlFilters.minPrice ?? 0, urlFilters.maxPrice ?? MAX_PRICE],
    rating: urlFilters.rating ?? 0,
  };

  const pushParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === '') params.delete(k);
        else params.set(k, v);
      });
      params.set('page', '1');
      router.push(`/spaces?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleApplyFilter = (f: FilterState) => {
    pushParams({
      type: f.types[0],
      facilities: f.facilities.join(',') || undefined,
      minPrice: f.priceRange[0] > 0 ? String(f.priceRange[0]) : undefined,
      maxPrice: f.priceRange[1] < MAX_PRICE ? String(f.priceRange[1]) : undefined,
      rating: f.rating > 0 ? String(f.rating) : undefined,
    });
  };

  const handleReset = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    router.push(`/spaces?${params.toString()}`);
  };

  const handleSort = (sort: string) => pushParams({ sort });

  const handlePage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`/spaces?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-teal-600 transition-colors">Home</Link>
          <ChevronRight size={14} />
          {city ? (
            <>
              <span className="text-slate-600">{city}</span>
              <ChevronRight size={14} />
              <span className="text-slate-800 font-medium">Hasil Pencarian</span>
            </>
          ) : (
            <span className="text-slate-800 font-medium">Semua Working Space</span>
          )}
        </nav>

        <div className="flex gap-8 items-start">
          <SidebarFilter
            city={city}
            initial={initialFilter}
            onApply={handleApplyFilter}
            onReset={handleReset}
          />

          <main className="flex-1 min-w-0 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h1 className="text-xl font-bold text-slate-900">
                {isLoading ? (
                  <span className="inline-block h-6 w-56 bg-slate-200 rounded animate-pulse" />
                ) : (
                  <>
                    <span className="text-teal-600">{pagination?.total ?? 0}</span> working space
                    {city ? ` di ${city}` : ''}
                  </>
                )}
              </h1>

              <div className="flex items-center gap-3">
                <Select value={urlFilters.sort ?? 'newest'} onValueChange={handleSort}>
                  <SelectTrigger className="w-44 rounded-xl text-sm border-slate-300 h-9">
                    <ArrowUpDown size={13} className="mr-1.5 text-slate-400" />
                    <SelectValue placeholder="Urutkan" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex rounded-xl border border-slate-300 overflow-hidden h-9">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'px-3 flex items-center justify-center transition-colors',
                      viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-500 hover:bg-slate-100'
                    )}
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'px-3 flex items-center justify-center transition-colors',
                      viewMode === 'list' ? 'bg-teal-600 text-white' : 'text-slate-500 hover:bg-slate-100'
                    )}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filter badges */}
            {(urlFilters.type || (urlFilters.facilities?.length ?? 0) > 0 || urlFilters.rating) && (
              <div className="flex flex-wrap gap-2">
                {urlFilters.type && (
                  <Badge variant="secondary" className="rounded-full pl-3 pr-2 py-1 gap-1.5 bg-teal-50 text-teal-700 border-teal-200">
                    {SPACE_TYPES.find((t) => t.value === urlFilters.type)?.label}
                    <button onClick={() => pushParams({ type: undefined })}>
                      <X size={12} />
                    </button>
                  </Badge>
                )}
                {urlFilters.facilities?.map((f) => (
                  <Badge key={f} variant="secondary" className="rounded-full pl-3 pr-2 py-1 gap-1.5 bg-teal-50 text-teal-700 border-teal-200 capitalize">
                    {f}
                    <button onClick={() => pushParams({ facilities: urlFilters.facilities?.filter((x) => x !== f).join(',') })}>
                      <X size={12} />
                    </button>
                  </Badge>
                ))}
                {urlFilters.rating && (
                  <Badge variant="secondary" className="rounded-full pl-3 pr-2 py-1 gap-1.5 bg-teal-50 text-teal-700 border-teal-200">
                    ≥{urlFilters.rating} bintang
                    <button onClick={() => pushParams({ rating: undefined })}>
                      <X size={12} />
                    </button>
                  </Badge>
                )}
              </div>
            )}

            {/* Error */}
            {isError && (
              <div className="text-center py-12 text-rose-500 font-medium">
                Gagal memuat data. Silakan coba lagi.
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonCard key={i} variant="grid" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonCard key={i} variant="list" />
                  ))}
                </div>
              )
            )}

            {/* Empty */}
            {!isLoading && !isError && workspaces.length === 0 && (
              <EmptyState onReset={handleReset} />
            )}

            {/* Results */}
            {!isLoading && !isError && workspaces.length > 0 && (
              <>
                <div className={cn(
                  viewMode === 'grid' 
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                    : "flex flex-col gap-4"
                )}>
                  {workspaces.map((ws) => (
                    <WorkspaceCard key={ws.id} workspace={ws} variant={viewMode} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <Pagination className="mt-4">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => handlePage(Math.max(1, (urlFilters.page ?? 1) - 1))}
                          className={cn((urlFilters.page ?? 1) <= 1 && 'pointer-events-none opacity-40')}
                        />
                      </PaginationItem>
                      {buildPageItems(urlFilters.page ?? 1, pagination.totalPages).map((item, i) =>
                        item === 'ellipsis' ? (
                          <PaginationItem key={`e-${i}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        ) : (
                          <PaginationItem key={item}>
                            <PaginationLink
                              isActive={item === (urlFilters.page ?? 1)}
                              onClick={() => handlePage(item)}
                              className={cn(
                                'cursor-pointer rounded-xl',
                                item === (urlFilters.page ?? 1) && 'bg-teal-600 text-white border-teal-600'
                              )}
                            >
                              {item}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      )}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => handlePage(Math.min(pagination.totalPages, (urlFilters.page ?? 1) + 1))}
                          className={cn((urlFilters.page ?? 1) >= pagination.totalPages && 'pointer-events-none opacity-40')}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}