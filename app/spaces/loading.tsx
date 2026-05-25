import SkeletonCard from '@/components/common/Skeletoncard';

export default function SpacesLoading() {
  return (
    <div className="flex gap-8 max-w-7xl mx-auto px-4 py-8">
      {/* Sidebar skeleton */}
      <aside className="w-[280px] shrink-0 space-y-4">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-3/4" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 bg-slate-200 rounded w-full" />
            ))}
          </div>
          <div className="h-10 bg-slate-200 rounded-xl w-full" />
        </div>
      </aside>

      {/* Grid skeleton */}
      <div className="flex-1 space-y-6">
        {/* Header */}
        <div className="animate-pulse flex items-center justify-between">
          <div className="h-6 bg-slate-200 rounded w-48" />
          <div className="flex gap-3">
            <div className="h-9 bg-slate-200 rounded-xl w-36" />
            <div className="h-9 bg-slate-200 rounded-xl w-24" />
          </div>
        </div>

        {/* Card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} variant="grid" />
          ))}
        </div>
      </div>
    </div>
  );
}