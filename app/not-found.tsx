import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center px-6">
      <div className="text-center max-w-lg">
        {/* SVG Illustration */}
        <div className="flex justify-center mb-10">
          <svg
            viewBox="0 0 320 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-72 h-auto"
          >
            {/* Floor */}
            <ellipse cx="160" cy="210" rx="120" ry="16" fill="#0f1b2d" opacity="0.06" />

            {/* Building body */}
            <rect x="80" y="70" width="160" height="140" rx="8" fill="#0f1b2d" />
            <rect x="88" y="78" width="144" height="124" rx="6" fill="#162740" />

            {/* Windows - lit */}
            <rect x="100" y="92" width="30" height="22" rx="3" fill="#00c9a7" opacity="0.9" />
            <rect x="145" y="92" width="30" height="22" rx="3" fill="#00c9a7" opacity="0.5" />
            <rect x="190" y="92" width="30" height="22" rx="3" fill="#00c9a7" opacity="0.9" />

            {/* Windows - dark */}
            <rect x="100" y="126" width="30" height="22" rx="3" fill="#0a1220" />
            <rect x="145" y="126" width="30" height="22" rx="3" fill="#00c9a7" opacity="0.3" />
            <rect x="190" y="126" width="30" height="22" rx="3" fill="#0a1220" />

            {/* Door */}
            <rect x="145" y="168" width="30" height="42" rx="4" fill="#0a1220" />
            <circle cx="171" cy="190" r="2.5" fill="#00c9a7" />

            {/* 404 big text on building */}
            <text x="160" y="165" textAnchor="middle" fontFamily="'Syne', sans-serif" fontWeight="900" fontSize="22" fill="#00c9a7" opacity="0.15">404</text>

            {/* Confused character */}
            <circle cx="258" cy="140" r="22" fill="#00c9a7" />
            <circle cx="251" cy="136" r="3" fill="#0f1b2d" />
            <circle cx="263" cy="136" r="3" fill="#0f1b2d" />
            {/* Confused mouth */}
            <path d="M251 147 Q257 143 263 147" stroke="#0f1b2d" strokeWidth="2" strokeLinecap="round" />
            {/* Question mark */}
            <text x="270" y="122" fontFamily="sans-serif" fontWeight="900" fontSize="20" fill="#00c9a7">?</text>
            {/* Body */}
            <rect x="248" y="163" width="20" height="28" rx="6" fill="#0f1b2d" />
            <line x1="248" y1="176" x2="235" y2="185" stroke="#0f1b2d" strokeWidth="4" strokeLinecap="round" />
            <line x1="268" y1="176" x2="281" y2="185" stroke="#0f1b2d" strokeWidth="4" strokeLinecap="round" />
            <line x1="252" y1="191" x2="249" y2="210" stroke="#0f1b2d" strokeWidth="4" strokeLinecap="round" />
            <line x1="264" y1="191" x2="267" y2="210" stroke="#0f1b2d" strokeWidth="4" strokeLinecap="round" />

            {/* Stars/sparkles */}
            <circle cx="48" cy="90" r="3" fill="#00c9a7" opacity="0.4" />
            <circle cx="68" cy="60" r="2" fill="#00c9a7" opacity="0.3" />
            <circle cx="285" cy="75" r="2.5" fill="#00c9a7" opacity="0.4" />
            <circle cx="35" cy="130" r="2" fill="#00c9a7" opacity="0.25" />
          </svg>
        </div>

        {/* Text */}
        <div className="inline-flex items-center gap-2 bg-[#00c9a7]/10 border border-[#00c9a7]/20 rounded-full px-4 py-1 mb-5">
          <span className="text-[#00c9a7] font-mono font-bold text-sm">404</span>
        </div>

        <h1 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d] mb-3 leading-tight">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-gray-500 text-base font-['DM_Sans'] mb-9 max-w-sm mx-auto leading-relaxed">
          Sepertinya working space yang kamu cari sudah dipindahkan, atau mungkin tidak pernah ada di sini.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-[#0f1b2d] hover:bg-[#162740] text-white font-bold px-8 py-3.5 rounded-xl transition-all duration-200 font-['DM_Sans']"
          >
            ← Kembali ke Beranda
          </Link>
          <Link
            href="/spaces"
            className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-[#00c9a7]/40 text-[#0f1b2d] font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 font-['DM_Sans']"
          >
            Jelajahi Spaces
          </Link>
        </div>
      </div>
    </main>
  );
}