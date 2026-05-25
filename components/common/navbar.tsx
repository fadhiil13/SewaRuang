'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, X, ChevronDown, LayoutDashboard, CalendarCheck, LogOut, User, ShieldCheck, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/AuthStore';

interface NavbarProps {
  transparent?: boolean;
  className?: string;
}

const NAV_LINKS = [
  { label: 'Cari Space', href: '/spaces' },
  { label: 'Cara Kerja', href: '/how-it-works' },
  { label: 'Tentang Kami', href: '/about' },
];

export default function Navbar({ transparent = false, className }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  const isTransparent = transparent && !scrolled;

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    router.push('/');
  };

  return (
    <>
      <header
        role="banner"
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isTransparent
            ? 'bg-transparent'
            : transparent ? 'bg-[#0f1b2d]/95 backdrop-blur-md shadow-lg shadow-black/20' : 'bg-white shadow-sm border-b border-slate-100',
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 group"
              aria-label="WorkSpace.id — Kembali ke Beranda"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                <Building2 size={20} color="#fff" strokeWidth={2.5} />
              </div>
              <span className={cn("font-['Sora'] font-bold text-xl tracking-tight transition-colors duration-300", transparent ? 'text-white' : 'text-slate-800')}>
                WorkSpace<span className="text-teal-400">.</span>id
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'text-sm font-medium transition-colors duration-200 hover:text-teal-500',
                    transparent ? 'text-white/90' : 'text-slate-600'
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Desktop Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              {mounted ? (
                user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="true"
                    aria-label="Menu akun pengguna"
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors duration-200',
                      transparent
                        ? 'hover:bg-white/10 text-white'
                        : 'hover:bg-slate-100 text-slate-700'
                    )}
                  >
                    <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
                      {user.avatar
                        ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        : user.name.charAt(0).toUpperCase()
                      }
                    </div>
                    <span className="text-sm font-medium max-w-[120px] truncate">{user.name}</span>
                    <ChevronDown className={cn('w-4 h-4 transition-transform duration-200', dropdownOpen && 'rotate-180')} />
                  </button>

                  {dropdownOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-100 py-1 overflow-hidden"
                    >
                      <DropdownItem href="/dashboard/profile" icon={<User className="w-4 h-4" />} onClick={() => setDropdownOpen(false)}>
                        Profil
                      </DropdownItem>
                      <DropdownItem href="/dashboard/bookings" icon={<CalendarCheck className="w-4 h-4" />} onClick={() => setDropdownOpen(false)}>
                        Booking Saya
                      </DropdownItem>
                      {user.role === 'admin' && (
                        <DropdownItem href="/admin" icon={<ShieldCheck className="w-4 h-4" />} onClick={() => setDropdownOpen(false)}>
                          Admin Panel
                        </DropdownItem>
                      )}
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors duration-150"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={cn(
                      'text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200',
                      transparent
                        ? 'text-white hover:bg-white/10'
                        : 'text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="text-sm font-medium px-4 py-2 rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition-colors duration-200"
                  >
                    Daftar
                  </Link>
                </>
              )
            ) : null}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className={cn(
                'md:hidden p-2 rounded-lg transition-colors',
                transparent ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
              )}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Slide-in Drawer */}
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-2xl flex flex-col animate-slide-in-right">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-400 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <Building2 size={18} color="#fff" strokeWidth={2.5} />
                </div>
                <span className="font-['Sora'] font-bold text-xl tracking-tight text-slate-800">
                  WorkSpace<span className="text-teal-400">.</span>id
                </span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1" aria-label="Navigasi mobile">
              {NAV_LINKS.map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors font-medium"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-100 space-y-2">
              {mounted ? (user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2 mb-2">
                    <div className="w-9 h-9 rounded-full bg-teal-500 flex items-center justify-center text-white font-semibold overflow-hidden flex-shrink-0">
                      {user.avatar
                        ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        : user.name.charAt(0).toUpperCase()
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link href="/dashboard/profile" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors text-sm">
                    <User className="w-4 h-4" /> Profil
                  </Link>
                  <Link href="/dashboard/bookings" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors text-sm">
                    <CalendarCheck className="w-4 h-4" /> Booking Saya
                  </Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors text-sm">
                      <ShieldCheck className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors text-sm">
                    <LogOut className="w-4 h-4" /> Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setDrawerOpen(false)} className="block w-full text-center py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors">
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setDrawerOpen(false)} className="block w-full text-center py-2.5 rounded-lg bg-teal-500 text-white font-medium text-sm hover:bg-teal-600 transition-colors">
                    Daftar
                  </Link>
                </>
              )
            ) : null}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.25s cubic-bezier(0.32, 0.72, 0, 1);
        }
      `}</style>
    </>
  );
}

function DropdownItem({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-600 transition-colors duration-150"
    >
      {icon}
      {children}
    </Link>
  );
}