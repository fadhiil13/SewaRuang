'use client';
// =====================================================
// src/app/admin/_components/AdminSidebar.tsx
// =====================================================
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Building2,
    CalendarCheck,
    Users,
    BarChart3,
    Settings,
    LogOut,
    Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/AuthStore';
import { toast } from 'sonner';

const NAV_ITEMS = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/spaces', label: 'Working Space', icon: Building2 },
    { href: '/admin/bookings', label: 'Booking', icon: CalendarCheck },
    { href: '/admin/users', label: 'User', icon: Users },
    { href: '/admin/reports', label: 'Laporan', icon: BarChart3 },
    { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();

    function handleLogout() {
        logout();
        toast.success('Berhasil logout');
        router.push('/login');
    }

    function isActive(href: string, exact?: boolean) {
        return exact ? pathname === href : pathname.startsWith(href);
    }

    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-60 flex-col border-r border-stone-200 bg-white shadow-sm">
            {/* Logo */}
            <div className="flex h-16 items-center gap-2.5 border-b border-stone-200 px-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 shadow-sm">
                    <Zap size={16} className="text-white" fill="white" />
                </div>
                <div>
                    <p className="text-sm font-bold leading-tight text-stone-800">
                        WorkIn.Space
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-widest text-amber-500">
                        Admin Panel
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-0.5">
                    {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
                        const active = isActive(href, exact);
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    className={cn(
                                        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                                        active
                                            ? 'bg-amber-50 text-amber-700'
                                            : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                                    )}
                                >
                                    <Icon
                                        size={18}
                                        className={cn(
                                            'shrink-0 transition-colors',
                                            active ? 'text-amber-600' : 'text-stone-400 group-hover:text-stone-600'
                                        )}
                                    />
                                    {label}
                                    {active && (
                                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-500" />
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User Info + Logout */}
            <div className="border-t border-stone-200 p-3">
                {user && (
                    <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-stone-50 px-3 py-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-stone-800">
                                {user.name}
                            </p>
                            <p className="truncate text-[10px] text-stone-400">{user.email}</p>
                        </div>
                    </div>
                )}
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-500 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut size={16} />
                    Keluar
                </button>
            </div>
        </aside>
    );
}