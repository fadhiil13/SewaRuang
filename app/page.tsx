'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/common/navbar';
import Footer from '@/components/common/footer';
import { useAuthStore } from '@/stores/AuthStore';

// ─── Animated Counter Hook ───────────────────────────────────────────────────
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, start]);
  return count;
}

// ─── Intersection Observer Hook ──────────────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ─── Types ────────────────────────────────────────────────────────────────────
type SpaceType = 'meeting_room' | 'private_office' | 'coworking' | 'event_space';

// ─── Data ─────────────────────────────────────────────────────────────────────
const SPACE_TYPES = [
  {
    type: 'meeting_room' as SpaceType,
    name: 'Meeting Room',
    desc: 'Ruang rapat profesional dengan fasilitas presentasi lengkap untuk tim kecil hingga besar.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <rect x="4" y="10" width="32" height="22" rx="3" stroke="currentColor" strokeWidth="2"/>
        <path d="M13 10V8M20 10V8M27 10V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <rect x="9" y="16" width="6" height="5" rx="1" fill="currentColor" opacity=".3"/>
        <rect x="17" y="16" width="6" height="5" rx="1" fill="currentColor" opacity=".3"/>
        <rect x="25" y="16" width="6" height="5" rx="1" fill="currentColor" opacity=".3"/>
        <path d="M9 26h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    type: 'private_office' as SpaceType,
    name: 'Private Office',
    desc: 'Kantor privat eksklusif dengan ketenangan penuh, cocok untuk fokus kerja dan meeting klien.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <rect x="6" y="8" width="28" height="26" rx="3" stroke="currentColor" strokeWidth="2"/>
        <path d="M6 16h28" stroke="currentColor" strokeWidth="2"/>
        <path d="M14 8v8" stroke="currentColor" strokeWidth="2"/>
        <rect x="11" y="20" width="18" height="10" rx="2" fill="currentColor" opacity=".2" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="30" cy="12" r="2" fill="currentColor"/>
      </svg>
    ),
  },
  {
    type: 'coworking' as SpaceType,
    name: 'Coworking Space',
    desc: 'Bergabung dengan komunitas profesional kreatif. Networking organik di lingkungan yang inspiring.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <circle cx="14" cy="14" r="5" stroke="currentColor" strokeWidth="2"/>
        <circle cx="26" cy="14" r="5" stroke="currentColor" strokeWidth="2"/>
        <path d="M4 32c0-5.523 4.477-10 10-10h12c5.523 0 10 4.477 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    type: 'event_space' as SpaceType,
    name: 'Event Space',
    desc: 'Venue serbaguna untuk seminar, workshop, peluncuran produk, atau gathering perusahaan.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10">
        <path d="M20 4L24.9 14.1L36 15.6L28 23.4L29.8 34.5L20 29.3L10.2 34.5L12 23.4L4 15.6L15.1 14.1L20 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

const CITIES = [
  { name: 'Malang', count: 47, color: 'from-teal-600 to-teal-800' },
  { name: 'Surabaya', count: 93, color: 'from-blue-700 to-blue-900' },
  { name: 'Jakarta', count: 215, color: 'from-slate-700 to-slate-900' },
  { name: 'Bandung', count: 78, color: 'from-purple-700 to-purple-900' },
  { name: 'Yogyakarta', count: 62, color: 'from-amber-700 to-amber-900' },
  { name: 'Bali', count: 88, color: 'from-rose-700 to-rose-900' },
  { name: 'Medan', count: 41, color: 'from-emerald-700 to-emerald-900' },
  { name: 'Makassar', count: 35, color: 'from-cyan-700 to-cyan-900' },
];

const FEATURES = [
  {
    title: 'Booking Instan',
    desc: 'Konfirmasi otomatis dalam hitungan detik. Tidak ada antrean, tidak ada birokrasi.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
        <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2"/>
        <path d="M16 8v8l5 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: 'Harga Transparan',
    desc: 'Tidak ada biaya tersembunyi. Semua harga tertera jelas sebelum kamu konfirmasi.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
        <rect x="4" y="6" width="24" height="20" rx="3" stroke="currentColor" strokeWidth="2"/>
        <path d="M16 10v2m0 8v2m-4-6h2a2 2 0 014 0h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: 'Pilihan Fleksibel',
    desc: 'Sewa harian, mingguan, bulanan, hingga tahunan. Sesuaikan dengan kebutuhan proyekmu.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
        <path d="M6 16h20M6 10h20M6 22h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="24" cy="22" r="4" stroke="currentColor" strokeWidth="2"/>
      </svg>
    ),
  },
  {
    title: 'Lokasi Strategis',
    desc: 'Tersebar di pusat bisnis & kawasan kreatif kota-kota besar Indonesia.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8">
        <path d="M16 3C11.582 3 8 6.582 8 11c0 6 8 18 8 18s8-12 8-18c0-4.418-3.582-8-8-8z" stroke="currentColor" strokeWidth="2"/>
        <circle cx="16" cy="11" r="3" stroke="currentColor" strokeWidth="2"/>
      </svg>
    ),
  },
];

const TESTIMONIALS = [
  {
    name: 'Arya Wijaya',
    role: 'Founder, Kreasi Digital',
    comment: 'WorkSpace.id mengubah cara saya bekerja. Booking meeting room untuk klien dalam 2 menit, konfirmasi langsung. Tim saya jadi lebih produktif sejak pindah ke coworking via WorkSpace.id.',
    rating: 5,
    city: 'Surabaya',
  },
  {
    name: 'Dinda Paramita',
    role: 'Freelance UX Designer',
    comment: 'Harga transparan dan banyak pilihan di Malang. Saya rutin booking private office mingguan untuk fokus kerja tanpa gangguan. Recommended banget untuk remote workers!',
    rating: 5,
    city: 'Malang',
  },
  {
    name: 'Bimo Santoso',
    role: 'Product Manager, Startup B2B',
    comment: 'Event space-nya keren dan fasilitas lengkap. Kami pakai untuk company offsite 50 orang di Bandung, prosesnya mulus dari booking sampai hari H.',
    rating: 5,
    city: 'Bandung',
  },
];

// ─── Hero Section ─────────────────────────────────────────────────────────────
function HeroSection() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (type) params.set('type', type);
    if (date) params.set('date', date);
    router.push(`/spaces?${params.toString()}`);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a1220] via-[#0f1b2d] to-[#0a1220]" />
      
      {/* Animated Glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#00c9a7]/20 rounded-full blur-[100px] pointer-events-none animate-pulse" style={{ animationDuration: '4s' }} />
      <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-teal-800/20 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#00c9a7]/5 rounded-full blur-[150px] pointer-events-none" />
      
      {/* Dot grid overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 py-16 flex flex-col items-center text-center">
        {/* Badge */}
        {user ? (
          <div className="inline-flex items-center gap-3 bg-teal-500/10 backdrop-blur-xl border border-teal-500/20 rounded-full px-5 py-2 mb-10 shadow-xl shadow-teal-500/10 hover:bg-teal-500/20 transition-colors cursor-default">
            <span className="text-teal-400 text-sm font-semibold tracking-wide">
              👋 Selamat datang kembali, {user.name}!
            </span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full px-5 py-2 mb-10 shadow-xl shadow-black/20 hover:bg-white/10 transition-colors cursor-default">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00c9a7] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00c9a7]"></span>
            </span>
            <span className="text-[#00c9a7] text-sm font-semibold tracking-wide">500+ space tersedia di 20 kota</span>
          </div>
        )}

        <h1 className="font-['Syne'] font-extrabold text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.1] tracking-tight max-w-5xl mb-8">
          Temukan & Sewa <br className="hidden sm:block" />
          <span className="relative inline-block mt-2 sm:mt-0">
            <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-[#00c9a7] to-teal-200">Working Space</span>
            <span className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-[#00c9a7]/0 via-[#00c9a7]/50 to-[#00c9a7]/0 rounded-full" />
          </span>{' '}
          Terbaik
        </h1>

        <p className="text-white/70 text-lg lg:text-xl max-w-2xl mb-14 leading-relaxed font-['DM_Sans']">
          Produktif tanpa batas, harga fleksibel mulai harian hingga tahunan.
          Gabung dengan <strong className="text-white font-medium">10.000+</strong> profesional yang sudah booking lewat WorkSpace.id.
        </p>

        {/* Search bar (Glassmorphism) */}
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-3 max-w-4xl w-full shadow-2xl shadow-black/40 ring-1 ring-white/5">
          <div className="flex flex-col lg:flex-row gap-2">
            <div className="flex-1 bg-white/5 rounded-2xl p-1 transition-colors focus-within:bg-white/10 hover:bg-white/10">
              <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1 px-3 pt-2">Kota</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-transparent border-none px-3 pb-2 text-white text-base font-medium focus:outline-none focus:ring-0 appearance-none cursor-pointer"
              >
                <option value="" className="bg-[#0f1b2d] text-white">Di mana kamu ingin bekerja?</option>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name} className="bg-[#0f1b2d]">{c.name}</option>
                ))}
              </select>
            </div>

            <div className="hidden lg:block w-px bg-white/10 my-2" />

            <div className="flex-1 bg-white/5 rounded-2xl p-1 transition-colors focus-within:bg-white/10 hover:bg-white/10">
              <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1 px-3 pt-2">Tanggal Mulai</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent border-none px-3 pb-2 text-white text-base font-medium focus:outline-none focus:ring-0 appearance-none cursor-pointer [color-scheme:dark]"
              />
            </div>

            <div className="hidden lg:block w-px bg-white/10 my-2" />

            <div className="flex-1 bg-white/5 rounded-2xl p-1 transition-colors focus-within:bg-white/10 hover:bg-white/10">
              <label className="block text-white/50 text-xs font-semibold uppercase tracking-wider mb-1 px-3 pt-2">Tipe Space</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-transparent border-none px-3 pb-2 text-white text-base font-medium focus:outline-none focus:ring-0 appearance-none cursor-pointer"
              >
                <option value="" className="bg-[#0f1b2d]">Pilih tipe</option>
                <option value="meeting_room" className="bg-[#0f1b2d]">Meeting Room</option>
                <option value="private_office" className="bg-[#0f1b2d]">Private Office</option>
                <option value="coworking" className="bg-[#0f1b2d]">Coworking Space</option>
                <option value="event_space" className="bg-[#0f1b2d]">Event Space</option>
              </select>
            </div>

            <div className="flex items-center p-1">
              <button
                onClick={handleSearch}
                className="w-full lg:w-auto bg-[#00c9a7] hover:bg-white active:scale-95 text-[#0f1b2d] font-bold px-8 py-4 rounded-2xl transition-all duration-300 text-sm whitespace-nowrap flex items-center justify-center gap-2 group shadow-lg shadow-[#00c9a7]/20"
              >
                Cari Sekarang
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap justify-center gap-8 mt-12">
          {['✓ Konfirmasi Instan', '✓ Tanpa Biaya Tersembunyi', '✓ Ribuan Pilihan Tersedia'].map((t) => (
            <span key={t} className="text-white/60 text-sm font-medium font-['DM_Sans'] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00c9a7]/50" />
              {t}
            </span>
          ))}
        </div>
      </div>


    </section>
  );
}

// ─── Stats Section ────────────────────────────────────────────────────────────
function StatsSection() {
  const { ref, inView } = useInView();
  const spaces = useCounter(500, 1800, inView);
  const cities = useCounter(20, 1200, inView);
  const bookings = useCounter(10000, 2200, inView);
  const rating = useCounter(48, 1500, inView);

  const stats = [
    { value: spaces, suffix: '+', label: 'Working Space Aktif' },
    { value: cities, suffix: '+', label: 'Kota di Indonesia' },
    { value: bookings, suffix: '+', label: 'Total Booking Berhasil' },
    { value: rating / 10, suffix: '★', label: 'Rating Rata-rata' },
  ];

  return (
    <section ref={ref} className="bg-[#faf9f6] py-10 relative z-20 -mt-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-xl shadow-black/5 p-10 border border-gray-100">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 divide-x divide-gray-100">
            {stats.map((s, i) => (
              <div
                key={i}
                className={`text-center px-4 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 120}ms` }}
              >
                <div className="font-['Syne'] font-black text-4xl lg:text-5xl text-[#0f1b2d] mb-3">
                  {typeof s.value === 'number' && s.label === 'Rating Rata-rata'
                    ? s.value.toFixed(1)
                    : s.value.toLocaleString('id-ID')}
                  <span className="text-[#00c9a7]">{s.suffix}</span>
                </div>
                <div className="text-gray-500 text-sm font-medium font-['DM_Sans'] uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Space Types Section ──────────────────────────────────────────────────────
function SpaceTypesSection() {
  const router = useRouter();
  const { ref, inView } = useInView();

  return (
    <section ref={ref} className="bg-[#faf9f6] py-24 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className={`mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase font-['DM_Sans'] mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00c9a7]" />
              Pilih Sesuai Kebutuhan
            </div>
            <h2 className="font-['Syne'] font-extrabold text-4xl lg:text-5xl text-[#0f1b2d] max-w-xl leading-tight">
              Tipe Space yang Tersedia
            </h2>
          </div>
          <p className="text-gray-500 font-medium max-w-sm text-sm">
            Dari ruang meeting pribadi hingga event space besar, temukan tempat yang sempurna untuk setiap kebutuhan kerja Anda.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SPACE_TYPES.map((s, i) => (
            <div
              key={s.type}
              className={`group bg-white rounded-3xl p-8 border border-gray-100 hover:border-[#00c9a7]/30 hover:shadow-2xl hover:shadow-[#00c9a7]/10 cursor-pointer transition-all duration-500 relative overflow-hidden ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
              onClick={() => router.push(`/spaces?type=${s.type}`)}
            >
              {/* Decorative gradient blob */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-[#00c9a7]/20 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              
              <div className="w-16 h-16 rounded-2xl bg-[#faf9f6] flex items-center justify-center text-[#0f1b2d] mb-8 group-hover:bg-[#00c9a7] group-hover:text-white transition-colors duration-500 relative z-10">
                {s.icon}
              </div>
              
              <h3 className="font-['Syne'] font-bold text-xl text-[#0f1b2d] mb-3 relative z-10">{s.name}</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-['DM_Sans'] mb-8 relative z-10">{s.desc}</p>
              
              <div className="flex items-center gap-2 mt-auto relative z-10">
                <span className="w-8 h-px bg-gray-200 group-hover:bg-[#00c9a7] group-hover:w-12 transition-all duration-300" />
                <span className="text-[#0f1b2d] group-hover:text-[#00c9a7] font-bold text-sm transition-colors duration-300">
                  Jelajahi
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Popular Cities Section ───────────────────────────────────────────────────
function CitiesSection() {
  const router = useRouter();
  const { ref, inView } = useInView();

  const CITY_INITIALS: Record<string, string> = {
    Malang: 'ML', Surabaya: 'SBY', Jakarta: 'JKT', Bandung: 'BDG',
    Yogyakarta: 'JOG', Bali: 'DPS', Medan: 'MDN', Makassar: 'MKS',
  };

  return (
    <section ref={ref} className="bg-white py-24 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className={`mb-16 text-center transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase font-['DM_Sans'] mb-4 mx-auto">
            Tersedia di 20+ Kota
          </div>
          <h2 className="font-['Syne'] font-extrabold text-4xl lg:text-5xl text-[#0f1b2d] leading-tight">
            Destinasi Populer
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {CITIES.map((city, i) => (
            <button
              key={city.name}
              onClick={() => router.push(`/spaces?city=${city.name}`)}
              className={`group relative overflow-hidden rounded-3xl aspect-[4/5] flex flex-col justify-end p-6 text-left transition-all duration-500 shadow-sm hover:shadow-2xl hover:-translate-y-2 ${
                inView ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {/* Gradient background with enhanced hover effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${city.color} opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700`} />
              
              {/* Abstract geometric overlay */}
              <div className="absolute inset-0 opacity-20 mix-blend-overlay bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNmZmYiLz48L3N2Zz4=')] bg-[length:20px_20px]" />
              
              {/* City initial as decorative text */}
              <div className="absolute -top-4 -right-2 font-['Syne'] font-black text-8xl text-white/10 group-hover:text-white/20 transition-colors duration-500 select-none">
                {CITY_INITIALS[city.name]}
              </div>
              
              {/* Bottom gradient for text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
              
              <div className="relative z-10 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md mb-4 flex items-center justify-center border border-white/20 group-hover:bg-[#00c9a7] group-hover:border-[#00c9a7] transition-colors duration-300">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white">
                    <path d="M12 21s-8-4.5-8-11.8A8 8 0 0112 2a8 8 0 018 7.2c0 7.3-8 11.8-8 11.8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="9" r="3" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="font-['Syne'] font-bold text-white text-2xl leading-tight mb-1">{city.name}</div>
                <div className="flex items-center gap-2 text-white/80 text-sm font-medium font-['DM_Sans']">
                  <span>{city.count} Spaces</span>
                  <span className="opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all duration-300">→</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Why Us Section ───────────────────────────────────────────────────────────
function WhyUsSection() {
  const { ref, inView } = useInView();

  return (
    <section ref={ref} className="bg-[#0a1220] py-32 px-6 lg:px-8 relative overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00c9a7]/20 to-transparent" />
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-[#00c9a7]/10 rounded-full blur-[100px]" />
      <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[100px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className={`text-center mb-20 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase font-['DM_Sans'] mb-6 mx-auto backdrop-blur-md">
            Kenapa WorkSpace.id?
          </div>
          <h2 className="font-['Syne'] font-extrabold text-4xl lg:text-5xl text-white leading-tight">
            Dirancang untuk <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00c9a7] to-teal-200">Profesional Modern</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`group bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              {/* Hover Glow */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#00c9a7]/30 rounded-full blur-3xl group-hover:bg-[#00c9a7]/50 transition-colors duration-500" />
              
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00c9a7]/20 to-transparent flex items-center justify-center text-[#00c9a7] mb-6 border border-[#00c9a7]/20 group-hover:scale-110 transition-transform duration-500">
                {f.icon}
              </div>
              <h3 className="font-['Syne'] font-bold text-white text-xl mb-3">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed font-['DM_Sans'] group-hover:text-white/70 transition-colors duration-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials Section ─────────────────────────────────────────────────────
function TestimonialsSection() {
  const { ref, inView } = useInView();

  return (
    <section ref={ref} className="bg-[#faf9f6] py-32 px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute -top-[500px] left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-white rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className={`flex flex-col items-center text-center mb-20 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0f1b2d]/5 text-[#0f1b2d] font-bold text-xs tracking-widest uppercase font-['DM_Sans'] mb-6">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-[#00c9a7]"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            Cerita Pengguna
          </div>
          <h2 className="font-['Syne'] font-extrabold text-4xl lg:text-5xl text-[#0f1b2d] leading-tight max-w-2xl">
            Dipercaya oleh Ribuan Profesional
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={t.name}
              className={`bg-white rounded-[2rem] p-10 shadow-xl shadow-[#0f1b2d]/5 border border-gray-100/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 relative ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              {/* Decorative Quote Icon */}
              <div className="absolute top-10 right-10 text-gray-100">
                <svg width="45" height="36" viewBox="0 0 45 36" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.5 0C6.04416 0 0 6.04416 0 13.5V36H18V13.5H9C9 8.52944 13.0294 4.5 18 4.5V0H13.5ZM40.5 0C33.0442 0 27 6.04416 27 13.5V36H45V13.5H36C36 8.52944 40.0294 4.5 45 4.5V0H40.5Z" />
                </svg>
              </div>

              {/* Stars */}
              <div className="flex gap-1.5 mb-8 relative z-10">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <svg key={j} viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-amber-400">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ))}
              </div>

              <p className="text-gray-600 text-base leading-loose font-['DM_Sans'] mb-10 relative z-10 min-h-[120px]">
                &ldquo;{t.comment}&rdquo;
              </p>

              <div className="flex items-center gap-4 relative z-10 pt-6 border-t border-gray-100">
                <div className="w-12 h-12 rounded-full bg-[#0f1b2d] flex items-center justify-center text-white font-['Syne'] font-bold text-lg shadow-lg shadow-[#0f1b2d]/20">
                  {t.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div className="font-['Syne'] font-bold text-[#0f1b2d] text-base">{t.name}</div>
                  <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider font-['DM_Sans'] mt-1">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────
function CTASection() {
  const { ref, inView } = useInView();
  const { user } = useAuthStore();

  return (
    <section ref={ref} className="py-10 px-6 lg:px-8 bg-[#faf9f6]">
      <div className="max-w-7xl mx-auto relative rounded-[3rem] overflow-hidden">
        {/* Colorful Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#00c9a7] via-[#00a88c] to-[#0f1b2d]" />
        
        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-black/20 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4" />
        
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

        <div className={`relative z-10 px-8 py-24 md:py-32 flex flex-col items-center text-center transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <h2 className="font-['Syne'] font-black text-4xl md:text-5xl lg:text-6xl text-white mb-6 leading-tight max-w-3xl">
            Punya Working Space? <br/>
            <span className="text-[#0f1b2d]">Maksimalkan Potensinya.</span>
          </h2>
          <p className="text-white/90 text-lg md:text-xl font-['DM_Sans'] mb-12 max-w-2xl font-medium">
            Daftarkan propertimu dan jangkau ribuan profesional yang sedang mencari working space terbaik di kotamu hari ini.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {user ? (
              <Link
                href="/dashboard/bookings"
                className="inline-flex items-center justify-center gap-3 bg-[#0f1b2d] hover:bg-black text-white font-bold px-10 py-5 rounded-2xl transition-all duration-300 text-lg group shadow-xl shadow-black/20 w-full sm:w-auto"
              >
                Ke Booking Saya
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            ) : (
              <>
                <Link
                  href="/register?role=owner"
                  className="inline-flex items-center justify-center gap-3 bg-[#0f1b2d] hover:bg-black text-white font-bold px-10 py-5 rounded-2xl transition-all duration-300 text-lg group shadow-xl shadow-black/20 w-full sm:w-auto"
                >
                  Mulai Daftar Gratis
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                <span className="text-white/80 text-sm font-medium px-4 py-2 bg-black/10 rounded-xl backdrop-blur-sm border border-white/10">
                  ⚡ Tanpa komisi 3 bulan
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <main className="font-['DM_Sans']">
      <Navbar transparent={true} />
      <HeroSection />
      <SpaceTypesSection />
      <StatsSection />
      <CitiesSection />
      <WhyUsSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </main>
  );
}