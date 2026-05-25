'use client';
// =====================================================
// src/app/admin/page.tsx — Admin Dashboard
// =====================================================
import { useState } from 'react';
import {
    Building2,
    CalendarCheck,
    Clock,
    TrendingUp,
    CheckCircle,
    XCircle,
    Eye,
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Line,
    ComposedChart,
    Area,
} from 'recharts';
import { useAdminStats, useRevenueChart, useRecentBookings } from '@/hooks/useAdminStats';
import { useConfirmBooking, useRejectBooking } from '@/hooks/useAdminBookings';
import StatusBadge from '@/components/common/StatusBadge';
import { RejectDialog } from './_components/RejectDialog';
import { BookingDetailModal } from './_components/BookingDetailModal';
import { formatIDR, formatDate } from '@/lib/utils';
import { Booking } from '@/types';
import { cn } from '@/lib/utils';

// ── Stat Card ─────────────────────────────────────────
function StatCard({
    title,
    value,
    icon: Icon,
    color,
    subtext,
    isLoading,
}: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    color: string;
    subtext?: string;
    isLoading?: boolean;
}) {
    return (
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
                        {title}
                    </p>
                    {isLoading ? (
                        <div className="mt-2 h-8 w-28 animate-pulse rounded-lg bg-stone-100" />
                    ) : (
                        <p className="mt-1 text-2xl font-bold text-stone-800">{value}</p>
                    )}
                    {subtext && (
                        <p className="mt-0.5 text-xs text-stone-400">{subtext}</p>
                    )}
                </div>
                <div className={cn('rounded-xl p-2.5', color)}>
                    <Icon size={20} className="text-white" />
                </div>
            </div>
        </div>
    );
}

// ── Custom Tooltip for Chart ──────────────────────────
function RevenueTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-lg">
            <p className="text-xs font-semibold text-stone-600">{label}</p>
            <p className="mt-1 text-sm font-bold text-amber-600">
                {formatIDR(payload[0]?.value ?? 0)}
            </p>
            <p className="text-xs text-stone-400">{payload[1]?.value ?? 0} booking</p>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────
export default function AdminDashboardPage() {
    const { data: stats, isLoading: statsLoading } = useAdminStats();
    const { data: revenue, isLoading: chartLoading } = useRevenueChart(7);
    const { data: recentRaw, isLoading: bookingsLoading } = useRecentBookings(5);

    const confirmBooking = useConfirmBooking();
    const rejectBooking = useRejectBooking();

    const [rejectTarget, setRejectTarget] = useState<string | null>(null);
    const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

    const recentBookings = (recentRaw as Booking[]) ?? [];

    const chartData =
        revenue?.map((r) => ({
            ...r,
            date: new Date(r.date).toLocaleDateString('id-ID', {
                weekday: 'short',
                day: 'numeric',
            }),
        })) ?? [];

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-stone-800">Dashboard</h1>
                    <p className="mt-1 text-sm text-stone-500">
                        Ringkasan aktivitas platform WorkIn.Space
                    </p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Space"
                        value={stats?.totalSpaces ?? 0}
                        icon={Building2}
                        color="bg-blue-500"
                        isLoading={statsLoading}
                    />
                    <StatCard
                        title="Booking Hari Ini"
                        value={stats?.bookingsToday ?? 0}
                        icon={CalendarCheck}
                        color="bg-green-500"
                        isLoading={statsLoading}
                    />
                    <StatCard
                        title="Menunggu Konfirmasi"
                        value={stats?.pendingConfirmations ?? 0}
                        icon={Clock}
                        color="bg-amber-500"
                        isLoading={statsLoading}
                    />
                    <StatCard
                        title="Pendapatan Bulan Ini"
                        value={formatIDR(stats?.revenueThisMonth ?? 0)}
                        icon={TrendingUp}
                        color="bg-purple-500"
                        subtext={
                            stats?.revenueGrowth != null
                                ? `${stats.revenueGrowth > 0 ? '+' : ''}${stats.revenueGrowth}% vs bulan lalu`
                                : undefined
                        }
                        isLoading={statsLoading}
                    />
                </div>

                {/* Revenue Chart */}
                <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-stone-800">
                                Pendapatan 7 Hari Terakhir
                            </h2>
                            <p className="text-xs text-stone-400">Total revenue & jumlah booking</p>
                        </div>
                    </div>
                    {chartLoading ? (
                        <div className="h-56 animate-pulse rounded-lg bg-stone-100" />
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <ComposedChart data={chartData}>
                                <defs>
                                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f0ef" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 11, fill: '#a8a29e' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    yAxisId="revenue"
                                    tickFormatter={(v) =>
                                        v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : `${v / 1_000}rb`
                                    }
                                    tick={{ fontSize: 11, fill: '#a8a29e' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    yAxisId="bookings"
                                    orientation="right"
                                    tick={{ fontSize: 11, fill: '#a8a29e' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip content={<RevenueTooltip />} />
                                <Area
                                    yAxisId="revenue"
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#f59e0b"
                                    strokeWidth={2}
                                    fill="url(#revenueGrad)"
                                />
                                <Bar
                                    yAxisId="bookings"
                                    dataKey="bookings"
                                    fill="#fed7aa"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={24}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Recent Bookings */}
                <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
                        <h2 className="font-semibold text-stone-800">Booking Terbaru</h2>
                        <a
                            href="/admin/bookings"
                            className="text-xs font-medium text-amber-600 hover:underline"
                        >
                            Lihat Semua →
                        </a>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-stone-50">
                                    {['No. Booking', 'User', 'Workspace', 'Paket', 'Total', 'Status', 'Aksi'].map(
                                        (h) => (
                                            <th
                                                key={h}
                                                className="px-4 py-3 text-left text-xs font-semibold text-stone-500 first:pl-6"
                                            >
                                                {h}
                                            </th>
                                        )
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {bookingsLoading
                                    ? Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            {Array.from({ length: 7 }).map((_, j) => (
                                                <td key={j} className="px-4 py-3 first:pl-6">
                                                    <div className="h-4 w-3/4 rounded bg-stone-100" />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                    : recentBookings.map((booking) => (
                                        <tr
                                            key={booking.id}
                                            className="cursor-pointer hover:bg-amber-50/50"
                                            onClick={() => setDetailBooking(booking)}
                                        >
                                            <td className="pl-6 pr-4 py-3 font-mono text-xs text-stone-600">
                                                #{booking.bookingNumber}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="font-medium text-stone-800">
                                                        {booking.user?.name}
                                                    </p>
                                                    <p className="text-xs text-stone-400">
                                                        {booking.user?.email}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-stone-700">
                                                {booking.workspace?.name}
                                            </td>
                                            <td className="px-4 py-3 capitalize text-stone-600">
                                                {booking.plan}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-stone-800">
                                                {formatIDR(booking.totalPrice)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={booking.status} />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div
                                                    className="flex items-center gap-1"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {booking.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() =>
                                                                    confirmBooking.mutate(booking.id)
                                                                }
                                                                disabled={confirmBooking.isPending}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1.5 text-xs font-medium text-green-700 transition-colors hover:bg-green-100 disabled:opacity-50"
                                                            >
                                                                <CheckCircle size={12} />
                                                                Konfirmasi
                                                            </button>
                                                            <button
                                                                onClick={() => setRejectTarget(booking.id)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-100"
                                                            >
                                                                <XCircle size={12} />
                                                                Tolak
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => setDetailBooking(booking)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100"
                                                    >
                                                        <Eye size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Reject Dialog */}
            <RejectDialog
                open={!!rejectTarget}
                onClose={() => setRejectTarget(null)}
                onConfirm={(reason) => {
                    if (rejectTarget) {
                        rejectBooking.mutate(
                            { bookingId: rejectTarget, reason },
                            { onSuccess: () => setRejectTarget(null) }
                        );
                    }
                }}
                isPending={rejectBooking.isPending}
            />

            {/* Detail Modal */}
            <BookingDetailModal
                booking={detailBooking}
                onClose={() => setDetailBooking(null)}
                onConfirm={(id) => confirmBooking.mutate(id)}
                onReject={(id) => {
                    setDetailBooking(null);
                    setRejectTarget(id);
                }}
            />
        </>
    );
}