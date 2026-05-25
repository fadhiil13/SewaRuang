import SkeletonCard from '@/components/common/Skeletoncard';

export default function BookingsLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-pulse space-y-2">
        <div className="h-7 bg-slate-200 rounded w-40" />
        <div className="h-4 bg-slate-200 rounded w-64" />
      </div>

      {/* Filter tabs */}
      <div className="animate-pulse flex items-center gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-9 bg-slate-200 rounded-full w-24" />
        ))}
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {['Workspace', 'Plan', 'Tanggal', 'Total', 'Status', 'Aksi'].map((h) => (
                <th key={h} className="text-left py-3 px-4">
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} variant="booking-row" />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="animate-pulse flex items-center justify-between">
        <div className="h-4 bg-slate-200 rounded w-32" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-9 w-9 bg-slate-200 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}