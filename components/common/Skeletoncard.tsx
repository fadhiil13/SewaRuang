import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  variant?: 'grid' | 'list' | 'detail' | 'booking-row';
  className?: string;
}

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-slate-200 rounded-md overflow-hidden relative',
        'before:absolute before:inset-0 before:-translate-x-full',
        'before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent',
        'before:animate-shimmer',
        className
      )}
      aria-hidden="true"
    />
  );
}

export default function SkeletonCard({ variant = 'grid', className }: SkeletonCardProps) {

  // ── variant: list ──────────────────────────────────────────
  if (variant === 'list') {
    return (
      <div
        role="status"
        aria-label="Memuat konten..."
        className={cn(
          'flex gap-4 p-4 bg-white rounded-2xl border border-slate-100 overflow-hidden',
          className
        )}
      >
        <Shimmer className="w-48 h-36 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-3 py-1">
          <Shimmer className="w-16 h-5 rounded-full" />
          <Shimmer className="w-3/4 h-5 rounded" />
          <Shimmer className="w-1/2 h-4 rounded" />
          <div className="flex gap-2">
            <Shimmer className="w-24 h-4 rounded" />
            <Shimmer className="w-16 h-4 rounded" />
          </div>
          <Shimmer className="w-28 h-6 rounded" />
        </div>
        <span className="sr-only">Memuat konten...</span>
      </div>
    );
  }

  // ── variant: detail ────────────────────────────────────────
  if (variant === 'detail') {
    return (
      <div
        role="status"
        aria-label="Memuat konten..."
        className={cn('space-y-8', className)}
      >
        {/* Breadcrumb */}
        <div className="flex items-center gap-2">
          <Shimmer className="h-4 w-12" />
          <Shimmer className="h-4 w-4" />
          <Shimmer className="h-4 w-20" />
          <Shimmer className="h-4 w-4" />
          <Shimmer className="h-4 w-32" />
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-3 gap-3 h-[420px]">
          <Shimmer className="col-span-2 rounded-2xl h-full" />
          <div className="grid grid-rows-2 gap-3">
            <Shimmer className="rounded-2xl" />
            <Shimmer className="rounded-2xl" />
          </div>
        </div>

        {/* Content + Sidebar */}
        <div className="grid grid-cols-3 gap-8">
          {/* Kiri */}
          <div className="col-span-2 space-y-6">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Shimmer className="h-6 w-20 rounded-full" />
                <Shimmer className="h-6 w-16 rounded-full" />
              </div>
              <Shimmer className="h-8 w-2/3" />
              <Shimmer className="h-5 w-48" />
              <div className="flex gap-4">
                <Shimmer className="h-5 w-24" />
                <Shimmer className="h-5 w-20" />
              </div>
            </div>
            <div className="space-y-2">
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-4/5" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Shimmer key={i} className="h-12 rounded-xl" />
              ))}
            </div>
            <Shimmer className="h-64 w-full rounded-2xl" />
          </div>

          {/* Kanan / Booking panel */}
          <div className="space-y-4">
            <Shimmer className="h-6 w-32" />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Shimmer key={i} className="h-16 rounded-xl" />
              ))}
            </div>
            <Shimmer className="h-10 w-full rounded-xl" />
            <Shimmer className="h-10 w-full rounded-xl" />
            <Shimmer className="h-24 w-full rounded-xl" />
            <Shimmer className="h-12 w-full rounded-xl" />
          </div>
        </div>

        <span className="sr-only">Memuat konten...</span>
      </div>
    );
  }

  // ── variant: booking-row ───────────────────────────────────
  if (variant === 'booking-row') {
    return (
      <tr
        role="status"
        aria-label="Memuat konten..."
        className={cn('border-b border-slate-100', className)}
      >
        <td className="py-4 px-4">
          <div className="flex items-center gap-3">
            <Shimmer className="h-12 w-12 rounded-xl flex-shrink-0" />
            <div className="space-y-1.5">
              <Shimmer className="h-4 w-36" />
              <Shimmer className="h-3 w-24" />
            </div>
          </div>
        </td>
        <td className="py-4 px-4">
          <Shimmer className="h-6 w-20 rounded-full" />
        </td>
        <td className="py-4 px-4">
          <div className="space-y-1">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-3 w-20" />
          </div>
        </td>
        <td className="py-4 px-4">
          <Shimmer className="h-4 w-24" />
        </td>
        <td className="py-4 px-4">
          <Shimmer className="h-6 w-20 rounded-full" />
        </td>
        <td className="py-4 px-4">
          <div className="flex gap-2">
            <Shimmer className="h-8 w-20 rounded-lg" />
            <Shimmer className="h-8 w-8 rounded-lg" />
          </div>
        </td>
      </tr>
    );
  }

  // ── variant: grid (default) ────────────────────────────────
  return (
    <div
      role="status"
      aria-label="Memuat konten..."
      className={cn(
        'bg-white rounded-2xl border border-slate-100 overflow-hidden',
        className
      )}
    >
      <Shimmer className="w-full h-48 rounded-none" />
      <div className="p-4 space-y-3">
        <Shimmer className="w-16 h-5 rounded-full" />
        <Shimmer className="w-4/5 h-5 rounded" />
        <Shimmer className="w-3/5 h-4 rounded" />
        <div className="flex gap-2 items-center">
          <Shimmer className="w-20 h-4 rounded" />
          <Shimmer className="w-12 h-4 rounded" />
        </div>
        <div className="border-t border-slate-100 pt-3">
          <Shimmer className="w-32 h-6 rounded" />
        </div>
      </div>
      <span className="sr-only">Memuat konten...</span>
    </div>
  );
}