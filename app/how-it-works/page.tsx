'use client';

import Navbar from '@/components/common/navbar';
import Footer from '@/components/common/footer';
import Link from 'next/link';

const STEPS = [
  {
    number: '01',
    title: 'Cari & Temukan Space',
    desc: 'Gunakan filter pencarian kami untuk menemukan working space yang sesuai kota, tipe, kapasitas, dan anggaran kamu. Tersedia ratusan pilihan di seluruh kota besar Indonesia.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <circle cx="22" cy="22" r="14" stroke="currentColor" strokeWidth="2.5" />
        <path d="M32 32L42 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M17 22h10M22 17v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Pilih Paket & Tanggal',
    desc: 'Tentukan paket sewa yang paling sesuai kebutuhanmu — harian, mingguan, bulanan, atau tahunan. Semua harga transparan tanpa biaya tersembunyi.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="6" y="10" width="36" height="32" rx="4" stroke="currentColor" strokeWidth="2.5" />
        <path d="M6 20h36" stroke="currentColor" strokeWidth="2.5" />
        <path d="M16 6v8M32 6v8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="14" y="27" width="6" height="6" rx="1" fill="currentColor" opacity=".4" />
        <rect x="28" y="27" width="6" height="6" rx="1" fill="currentColor" opacity=".4" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Konfirmasi & Bayar',
    desc: 'Buat akun atau masuk, lengkapi detail booking, lalu lakukan pembayaran dengan aman. Konfirmasi dikirimkan langsung ke email kamu dalam hitungan detik.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="6" y="12" width="36" height="26" rx="4" stroke="currentColor" strokeWidth="2.5" />
        <path d="M6 22h36" stroke="currentColor" strokeWidth="2.5" />
        <path d="M14 32h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5" />
        <circle cx="34" cy="32" r="3" fill="currentColor" opacity=".5" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Datang & Produktif',
    desc: 'Tunjukkan kode booking di tempat dan langsung gunakan space-mu. Tidak ada antrean, tidak ada kerumitan — cukup hadir dan mulai bekerja.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <path d="M24 6L30.18 18.52L44 20.56L34 30.32L36.36 44L24 37.48L11.64 44L14 30.32L4 20.56L17.82 18.52L24 6Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const FAQS = [
  {
    q: 'Apakah saya perlu mendaftar untuk memesan?',
    a: 'Ya, kamu perlu membuat akun gratis untuk menyelesaikan pemesanan. Pendaftaran hanya membutuhkan email dan password, selesai dalam 1 menit.',
  },
  {
    q: 'Berapa metode pembayaran yang tersedia?',
    a: 'Kami mendukung transfer bank, kartu kredit/debit, dan dompet digital (GoPay, OVO, Dana). Semua pembayaran diproses dengan enkripsi keamanan standar industri.',
  },
  {
    q: 'Apakah bisa membatalkan booking?',
    a: 'Kebijakan pembatalan berbeda per space. Kamu bisa melihat ketentuan pembatalan sebelum melakukan konfirmasi pemesanan di halaman detail space.',
  },
  {
    q: 'Bagaimana jika space tidak sesuai deskripsi?',
    a: 'Hubungi tim support kami dalam 24 jam setelah kedatangan. Kami akan meninjau kasus dan memberikan refund jika keluhan terbukti valid.',
  },
  {
    q: 'Apakah bisa memesan untuk tim/grup?',
    a: 'Tentu! Beberapa space memiliki kapasitas grup besar. Gunakan filter kapasitas di halaman pencarian untuk menemukan space yang sesuai jumlah peserta.',
  },
];

export default function HowItWorksPage() {
  return (
    <main className="font-['DM_Sans'] bg-[#faf9f6] min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-[#0a1220] to-[#0f1b2d]">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#00c9a7]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00c9a7]/10 border border-[#00c9a7]/20 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-8">
            Panduan Penggunaan
          </div>
          <h1 className="font-['Syne'] font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight mb-6">
            Cara Kerja{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00c9a7] to-teal-200">
              WorkSpace.id
            </span>
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            Booking working space premium hanya dalam 4 langkah mudah. Dari pencarian hingga siap bekerja, semua bisa selesai dalam hitungan menit.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {STEPS.map((step, i) => (
              <div
                key={step.number}
                className="relative bg-white rounded-3xl p-10 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group"
              >
                {/* Step number watermark */}
                <div className="absolute -top-4 -right-2 font-['Syne'] font-black text-8xl text-[#0f1b2d]/5 select-none group-hover:text-[#00c9a7]/10 transition-colors duration-500">
                  {step.number}
                </div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-[#faf9f6] flex items-center justify-center text-[#0f1b2d] mb-6 group-hover:bg-[#00c9a7] group-hover:text-white transition-colors duration-500">
                    {step.icon}
                  </div>
                  <div className="text-[#00c9a7] font-bold text-sm tracking-widest uppercase mb-2">
                    Langkah {step.number}
                  </div>
                  <h2 className="font-['Syne'] font-bold text-xl text-[#0f1b2d] mb-3">
                    {step.title}
                  </h2>
                  <p className="text-gray-500 leading-relaxed text-sm">{step.desc}</p>
                </div>

                {/* Arrow connector (not on last) */}
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white border border-gray-100 rounded-full flex items-center justify-center text-[#00c9a7] shadow-sm">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 lg:px-8 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] font-bold text-xs tracking-widest uppercase mb-4">
              FAQ
            </div>
            <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d]">
              Pertanyaan yang Sering Ditanyakan
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <details
                key={i}
                className="group bg-[#faf9f6] rounded-2xl border border-gray-100 overflow-hidden"
              >
                <summary className="flex items-center justify-between px-7 py-5 cursor-pointer list-none select-none">
                  <span className="font-semibold text-[#0f1b2d] text-sm pr-4">{faq.q}</span>
                  <span className="w-6 h-6 flex-shrink-0 rounded-full bg-[#00c9a7]/10 text-[#00c9a7] flex items-center justify-center text-lg font-bold group-open:rotate-45 transition-transform duration-300">
                    +
                  </span>
                </summary>
                <p className="px-7 pb-6 text-gray-500 text-sm leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 lg:px-8 bg-[#faf9f6]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-['Syne'] font-extrabold text-3xl lg:text-4xl text-[#0f1b2d] mb-4">
            Siap Mencoba?
          </h2>
          <p className="text-gray-500 mb-10 max-w-xl mx-auto">
            Temukan ribuan working space premium yang menunggu untuk kamu jelajahi.
          </p>
          <Link
            href="/spaces"
            className="inline-flex items-center gap-2 bg-[#0f1b2d] hover:bg-[#162740] text-white font-bold px-10 py-4 rounded-2xl transition-all duration-200 text-sm"
          >
            Jelajahi Spaces
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
              <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
