import Link from 'next/link';

// Tambahkan baris ini untuk mengatasi error 'cn'
import { cn } from '@/lib/utils';

// Pertahankan ikon UI standar dari Lucide
import { MapPin, Phone, Mail, Building2 } from 'lucide-react';

// Import ikon merek dari react-icons
import { FaInstagram, FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';

// ... (sisa kodemu di bawahnya tetap sama)

interface FooterProps {
  className?: string;
}

const SOCIAL_LINKS = [
  { icon: <FaInstagram className="w-4 h-4" />, href: 'https://instagram.com/workspace.id', label: 'Instagram WorkSpace.id' },
  { icon: <FaTwitter className="w-4 h-4" />, href: 'https://twitter.com/workspace.id', label: 'Twitter WorkSpace.id' },
  { icon: <FaLinkedin className="w-4 h-4" />, href: 'https://linkedin.com/company/workspace.id', label: 'LinkedIn WorkSpace.id' },
  { icon: <FaFacebook className="w-4 h-4" />, href: 'https://facebook.com/workspace.id', label: 'Facebook WorkSpace.id' },
];

const LAYANAN_LINKS = [
  { label: 'Cari Space', href: '/spaces' },
  { label: 'Meeting Room', href: '/spaces?type=meeting_room' },
  { label: 'Private Office', href: '/spaces?type=private_office' },
  { label: 'Coworking Space', href: '/spaces?type=coworking' },
  { label: 'Event Space', href: '/spaces?type=event_space' },
];

const PERUSAHAAN_LINKS = [
  { label: 'Tentang Kami', href: '/about' },
  { label: 'Cara Kerja', href: '/how-it-works' },
  { label: 'Blog', href: '/blog' },
  { label: 'Karir', href: '/careers' },
  { label: 'Daftarkan Space', href: '/list-your-space' },
];

export default function Footer({ className }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      role="contentinfo"
      className={cn('bg-[#0f172a] text-slate-300', className)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group" aria-label="WorkSpace.id">
              <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                <Building2 size={20} color="#fff" strokeWidth={2.5} />
              </div>
              <span className="font-['Sora'] font-bold text-2xl text-white tracking-tight">
                WorkSpace<span className="text-teal-400">.</span>id
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Platform booking working space terpercaya untuk produktivitas maksimal di Indonesia.
              Temukan ruang kerja ideal Anda sekarang.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_LINKS.map(({ icon, href, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-slate-400 hover:bg-teal-500 hover:text-white transition-all duration-200"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Layanan Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-4">
              Layanan
            </h3>
            <ul className="space-y-2.5" role="list">
              {LAYANAN_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Perusahaan Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-4">
              Perusahaan
            </h3>
            <ul className="space-y-2.5" role="list">
              {PERUSAHAAN_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-4">
              Kontak
            </h3>
            <ul className="space-y-3" role="list">
              <li>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
                  aria-label="Lihat alamat di peta"
                >
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-teal-500" />
                  <span>Jl. Sudirman No. 123,<br />Jakarta Selatan, 12190</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+6221123456789"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
                  aria-label="Telepon kami"
                >
                  <Phone className="w-4 h-4 shrink-0 text-teal-500" />
                  +62 21 1234 56789
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@workspace.id"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-teal-400 transition-colors duration-150"
                  aria-label="Kirim email kepada kami"
                >
                  <Mail className="w-4 h-4 shrink-0 text-teal-500" />
                  hello@workspace.id
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 pt-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {currentYear} WorkSpace.id. Hak cipta dilindungi undang-undang.</p>
            <div className="flex items-center gap-4">
              <Link href="/privacy-policy" className="hover:text-teal-400 transition-colors duration-150">
                Kebijakan Privasi
              </Link>
              <span className="text-white/20">|</span>
              <Link href="/terms" className="hover:text-teal-400 transition-colors duration-150">
                Syarat &amp; Ketentuan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}