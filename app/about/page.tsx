'use client';

import Navbar from '@/components/common/navbar';
import Footer from '@/components/common/footer';
import Link from 'next/link';

const TEAM = [
  { initials: 'AW', name: 'Arya Wijaya', role: 'CEO & Co-founder' },
  { initials: 'DP', name: 'Dinda Paramita', role: 'CPO & Co-founder' },
  { initials: 'BS', name: 'Bimo Santoso', role: 'CTO' },
  { initials: 'NR', name: 'Nadia Rahayu', role: 'Head of Operations' },
];

const VALUES = [
  {
    title: 'Transparansi Penuh',
    desc: 'Harga yang kamu lihat adalah harga yang kamu bayar. Tidak ada biaya tersembunyi, tidak ada kejutan di akhir.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
        <rect x="4" y="8" width="32" height="24" rx="4" stroke="currentColor" strokeWidth="2" />
        <path d="M4 16h32" stroke="currentColor" strokeWidth="2" />
        <path d="M12 24h8M28 24h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5" />
      </svg>
    ),
  },
  {
    title: 'Kualitas Terjamin',
    desc: 'Setiap space yang terdaftar melewati proses verifikasi tim kami untuk memastikan standar kualitas dan keamanan terpenuhi.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
        <path d="M20 4L24 12.5L33 13.8L26.5 20L28 29L20 24.5L12 29L13.5 20L7 13.8L16 12.5L20 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Kemudahan Akses',
    desc: 'Platform kami dirancang untuk memberikan pengalaman booking yang semulus dan secepat mungkin — dari pencarian hingga konfirmasi.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
        <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="2" />
        <path d="M20 10v10l6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Komunitas Produktif',
    desc: 'Kami percaya bahwa lingkungan kerja yang tepat mendorong produktivitas dan inovasi. Itu misi kami untuk setiap pengguna.',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
        <circle cx="14" cy="16" r="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="26" cy="16" r="5" stroke="currentColor" strokeWidth="2" />
        <path d="M4 34c0-5.523 4.477-10 10-10h12c5.523 0 10 4.477 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const STATS = [
  { value: '500+', label: 'Space Aktif' },
  { value: '20+', label: 'Kota di Indonesia' },
  { value: '10K+', label: 'Pengguna Aktif' },
  { value: '4.8★', label: 'Rating Rata-rata' },
];

export default function AboutPage() {
  return (
    <main className="font-['DM_Sans'] bg-[#faf9f6] min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-[#0a1220] to-[#0f1b2d]">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-[#00c9a7]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00c9a7]/10 border border-[#00c9a7]/20 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-8">
            Tentang Kami
          </div>
          <h1 className="font-['Syne'] font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight mb-6">
            Membangun Masa Depan{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00c9a7] to-teal-200">
              Bekerja Lebih Baik
            </span>
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            WorkSpace.id lahir dari satu keyakinan sederhana: setiap profesional berhak mendapatkan ruang kerja yang mendukung produktivitas mereka — kapan saja, di mana saja, dengan harga yang adil.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 divide-x divide-gray-100">
          {STATS.map((s) => (
            <div key={s.label} className="text-center px-4">
              <div className="font-['Syne'] font-black text-4xl lg:text-5xl text-[#0f1b2d] mb-2">
                {s.value}
              </div>
              <div className="text-gray-500 text-sm font-medium uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-6">
              Cerita Kami
            </div>
            <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d] mb-6 leading-tight">
              Dimulai dari Masalah Nyata
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-[15px]">
              <p>
                Pada 2023, tim kami mengalami sendiri betapa frustrasinya mencari ruang meeting yang layak di Jakarta — harus menelepon satu per satu, tidak tahu harga pasti, dan sering kali sudah penuh ketika sampai di lokasi.
              </p>
              <p>
                Dari frustrasi itu, WorkSpace.id lahir. Kami membangun platform yang menghubungkan pemilik ruang berkualitas dengan para profesional yang membutuhkannya — secara transparan, cepat, dan dapat diandalkan.
              </p>
              <p>
                Hari ini, kami hadir di 20+ kota dengan 500+ space yang telah terverifikasi, melayani lebih dari 10.000 profesional aktif setiap bulannya.
              </p>
            </div>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Didirikan', value: '2023', color: 'from-teal-500 to-teal-600' },
                { label: 'Kota', value: '20+', color: 'from-[#0f1b2d] to-[#162740]' },
                { label: 'Tim', value: '45+', color: 'from-[#0f1b2d] to-[#162740]' },
                { label: 'Space Aktif', value: '500+', color: 'from-teal-500 to-teal-600' },
              ].map((card) => (
                <div
                  key={card.label}
                  className={`bg-gradient-to-br ${card.color} rounded-3xl p-8 text-white`}
                >
                  <div className="font-['Syne'] font-black text-3xl mb-1">{card.value}</div>
                  <div className="text-white/70 text-sm font-medium">{card.label}</div>
                </div>
              ))}
            </div>
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-[#00c9a7]/10 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-4">
              Nilai Kami
            </div>
            <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d]">
              Prinsip yang Memandu Kami
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="group bg-[#faf9f6] rounded-3xl p-8 border border-gray-100 hover:border-[#00c9a7]/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[#0f1b2d] mb-6 group-hover:bg-[#00c9a7] group-hover:text-white transition-colors duration-500">
                  {v.icon}
                </div>
                <h3 className="font-['Syne'] font-bold text-[#0f1b2d] text-base mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 px-6 lg:px-8 bg-[#faf9f6]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-4">
              Tim Kami
            </div>
            <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d]">
              Orang-orang di Balik WorkSpace.id
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((member) => (
              <div key={member.name} className="bg-white rounded-3xl p-8 border border-gray-100 text-center hover:shadow-lg transition-shadow duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00c9a7] to-teal-600 flex items-center justify-center text-white font-['Syne'] font-black text-xl mx-auto mb-4">
                  {member.initials}
                </div>
                <div className="font-['Syne'] font-bold text-[#0f1b2d] text-sm mb-1">{member.name}</div>
                <div className="text-gray-500 text-xs">{member.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 lg:px-8 bg-[#0f1b2d]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-white mb-4">
            Bergabunglah Bersama Kami
          </h2>
          <p className="text-white/60 mb-10 max-w-xl mx-auto">
            Jadilah bagian dari komunitas profesional yang produktif. Daftar gratis dan mulai menjelajahi ribuan pilihan working space terbaik.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 bg-[#00c9a7] hover:bg-white text-[#0f1b2d] font-bold px-10 py-4 rounded-2xl transition-all duration-200 text-sm"
            >
              Daftar Gratis
            </Link>
            <Link
              href="/spaces"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-10 py-4 rounded-2xl transition-all duration-200 text-sm"
            >
              Lihat Space
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
