// app/loading.tsx — Skeleton untuk halaman utama (landing page)
// Dirender otomatis oleh Next.js App Router saat page.tsx streaming

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:400%_100%] rounded-lg ${className ?? ''}`}
      style={{ animation: 'shimmer 1.6s ease-in-out infinite', backgroundSize: '400% 100%' }}
    />
  );
}

function SkeletonLight({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 rounded-lg ${className ?? ''}`}
      style={{ animation: 'shimmer 1.6s ease-in-out infinite', backgroundSize: '400% 100%' }}
    />
  );
}

export default function Loading() {
  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 100% 0 }
          100% { background-position: -100% 0 }
        }
      `}</style>

      {/* ── Navbar skeleton ── */}
      <div className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#0f1b2d]/80 backdrop-blur flex items-center px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="w-28 h-5" />
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Skeleton className="hidden md:block w-20 h-4" />
          <Skeleton className="hidden md:block w-20 h-4" />
          <Skeleton className="w-24 h-8 rounded-lg" />
        </div>
      </div>

      {/* ── Hero skeleton ── */}
      <section className="min-h-screen bg-[#0f1b2d] flex items-center px-6 lg:px-8 pt-24 pb-16 relative overflow-hidden">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-[#00c9a7]/5 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto w-full">
          {/* Badge */}
          <Skeleton className="w-56 h-7 rounded-full mb-8" />
          {/* Headline */}
          <Skeleton className="w-full max-w-xl h-14 mb-3" />
          <Skeleton className="w-full max-w-lg h-14 mb-3" />
          <Skeleton className="w-72 h-14 mb-8" />
          {/* Subheadline */}
          <Skeleton className="w-full max-w-lg h-5 mb-2" />
          <Skeleton className="w-96 h-5 mb-12" />
          {/* Search bar */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 max-w-4xl">
            <div className="flex flex-col lg:flex-row gap-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex-1">
                  <Skeleton className="w-16 h-3 mb-2" />
                  <Skeleton className="w-full h-10 rounded-xl" />
                </div>
              ))}
              <div className="flex items-end">
                <Skeleton className="w-36 h-10 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#faf9f6] to-transparent" />
      </section>

      {/* ── Stats skeleton ── */}
      <section className="bg-[#0f1b2d] py-16 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[1,2,3,4].map(i => (
            <div key={i} className="text-center">
              <Skeleton className="w-32 h-12 mx-auto mb-2" />
              <Skeleton className="w-24 h-4 mx-auto" />
            </div>
          ))}
        </div>
      </section>

      {/* ── Space types skeleton ── */}
      <section className="bg-[#faf9f6] py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SkeletonLight className="w-40 h-4 mb-3" />
          <SkeletonLight className="w-72 h-10 mb-14" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-2xl p-7 border border-gray-100">
                <SkeletonLight className="w-10 h-10 rounded-xl mb-5" />
                <SkeletonLight className="w-36 h-5 mb-2" />
                <SkeletonLight className="w-full h-4 mb-1.5" />
                <SkeletonLight className="w-4/5 h-4 mb-1.5" />
                <SkeletonLight className="w-3/5 h-4 mb-5" />
                <SkeletonLight className="w-24 h-4" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cities skeleton ── */}
      <section className="bg-white py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SkeletonLight className="w-40 h-4 mb-3" />
          <SkeletonLight className="w-48 h-10 mb-14" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1,2,3,4,5,6,7,8].map(i => (
              <SkeletonLight key={i} className="aspect-[4/3] rounded-2xl" />
            ))}
          </div>
        </div>
      </section>

      {/* ── Why us skeleton ── */}
      <section className="bg-[#0f1b2d] py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="w-40 h-4 mb-3" />
          <Skeleton className="w-80 h-12 mb-16" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1,2,3,4].map(i => (
              <div key={i}>
                <Skeleton className="w-8 h-8 rounded mb-5" />
                <Skeleton className="w-32 h-5 mb-2" />
                <Skeleton className="w-full h-4 mb-1.5" />
                <Skeleton className="w-4/5 h-4" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials skeleton ── */}
      <section className="bg-[#faf9f6] py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SkeletonLight className="w-36 h-4 mb-3" />
          <SkeletonLight className="w-64 h-10 mb-14" />
          <div className="grid md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-8 border border-gray-100">
                <div className="flex gap-1 mb-5">
                  {[1,2,3,4,5].map(j => <SkeletonLight key={j} className="w-5 h-5 rounded" />)}
                </div>
                <SkeletonLight className="w-full h-4 mb-1.5" />
                <SkeletonLight className="w-full h-4 mb-1.5" />
                <SkeletonLight className="w-3/4 h-4 mb-7" />
                <div className="flex items-center gap-3">
                  <SkeletonLight className="w-10 h-10 rounded-full" />
                  <div>
                    <SkeletonLight className="w-28 h-4 mb-1.5" />
                    <SkeletonLight className="w-36 h-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}