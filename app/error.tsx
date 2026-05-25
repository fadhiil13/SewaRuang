'use client';

import { useEffect } from 'react';
import Link from 'next/link';


interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log to error reporting service in production
    console.error('[WorkSpace.id Error]', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        {/* SVG Illustration */}
        <div className="flex justify-center mb-10">
          <svg
            viewBox="0 0 280 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-64 h-auto"
          >
            {/* Monitor */}
            <rect x="60" y="30" width="160" height="110" rx="10" fill="#0f1b2d" />
            <rect x="70" y="40" width="140" height="90" rx="6" fill="#162740" />
            {/* Stand */}
            <rect x="120" y="140" width="40" height="20" rx="3" fill="#0f1b2d" opacity="0.6"/>
            <rect x="100" y="158" width="80" height="8" rx="4" fill="#0f1b2d" opacity="0.4"/>

            {/* Error screen content */}
            {/* Warning triangle */}
            <path d="M140 55 L165 98 L115 98 Z" fill="#00c9a7" opacity="0.15" stroke="#00c9a7" strokeWidth="2" strokeLinejoin="round" />
            <line x1="140" y1="68" x2="140" y2="83" stroke="#00c9a7" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="140" cy="90" r="1.5" fill="#00c9a7"/>

            {/* Error text lines */}
            <rect x="115" y="105" width="50" height="5" rx="2.5" fill="white" opacity="0.15"/>
            <rect x="122" y="115" width="36" height="4" rx="2" fill="white" opacity="0.08"/>

            {/* Sparks flying off screen */}
            <line x1="62" y1="55" x2="48" y2="44" stroke="#00c9a7" strokeWidth="2" strokeLinecap="round"/>
            <line x1="218" y1="55" x2="232" y2="44" stroke="#00c9a7" strokeWidth="2" strokeLinecap="round"/>
            <line x1="58" y1="80" x2="42" y2="80" stroke="#00c9a7" strokeWidth="2" strokeLinecap="round"/>
            <line x1="222" y1="80" x2="238" y2="80" stroke="#00c9a7" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="44" cy="44" r="3" fill="#00c9a7" opacity="0.6"/>
            <circle cx="236" cy="44" r="3" fill="#00c9a7" opacity="0.6"/>
            <circle cx="38" cy="80" r="2" fill="#00c9a7" opacity="0.4"/>
          </svg>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-red-50 border border-red-100 rounded-full px-4 py-1 mb-5">
          <span className="w-2 h-2 bg-red-400 rounded-full" />
          <span className="text-red-500 font-medium text-sm font-['DM_Sans']">Terjadi Kesalahan</span>
        </div>

        <h1 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d] mb-3 leading-tight">
          Aduh, Ada yang Salah
        </h1>
        <p className="text-gray-500 text-base font-['DM_Sans'] mb-3 max-w-sm mx-auto leading-relaxed">
          Maaf, terjadi kesalahan yang tidak terduga. Tim kami sudah diberitahu dan sedang memperbaikinya.
        </p>

        {/* Error digest for debugging */}
        {error.digest && (
          <p className="text-gray-400 text-xs font-mono mb-8 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 inline-block">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 bg-[#00c9a7] hover:bg-[#00b496] active:scale-95 text-[#0f1b2d] font-bold px-8 py-3.5 rounded-xl transition-all duration-200 font-['DM_Sans']"
          >
            ↺ Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-gray-300 text-[#0f1b2d] font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 font-['DM_Sans']"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}