'use client';
// =====================================================
// src/app/admin/bookings/page.tsx — Manajemen Booking
// =====================================================
import { useState } from 'react';
import {
    Search,
    CheckCircle,
    XCircle,
    Eye,
    Filter,
    CalendarRange,
} from 'lucide-react';
import {
    useAdminBookings,
    useConfirmBooking,
    useRejectBooking,
} from '@/hooks/useAdminBookings';
import { AdminTable, Column } from '@/components/admin/AdminTable';
import StatusBadge from '@/components/common/StatusBadge';
import { RejectDialog } from '../_components/RejectDialog';
import { BookingDetailModal } from '../_components/BookingDetailModal'
import {
    formatIDR,
    formatDate,
    PLAN_LABEL,
    INDONESIAN_CITIES,
} from '@/lib/utils';
import { Booking, AdminBookingFilters, BookingStatus } from '@/types';

const STATUS_OPTIONS: { value: BookingStatus | ''; label: string }[] = [
    { value: '', label: 'Semua Status' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'confirmed', label: 'Dikonfirmasi' },
    { value: 'active', label: 'Aktif' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

export default function AdminBookingsPage() {
    const [filters, setFilters] = useState<AdminBookingFilters>({
        page: 1,
        limit: 10,
    });
    const [search, setSearch] = useState('');
    const [rejectTarget, setRejectTarget] = useState<string | null>(null);
    const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

    const { data, isLoading } = useAdminBookings(filters);
    const confirmBooking = useConfirmBooking();
    const rejectBooking = useRejectBooking();

    const columns: Column<Booking>[] = [
        {
            key: 'bookingNumber',
            header: 'No. Booking',
            render: (row) => (
                <span className="font-mono text-xs font-medium text-stone-600">
                    #{row.bookingNumber}
                </span>
            ),
        },
        {
            key: 'user',
            header: 'User',
            render: (row) => (
                <div>
                    <p className="font-medium text-stone-800">{row.user?.name}</p>
                    <p className="text-xs text-stone-400">{row.user?.email}</p>
                </div>
            ),
        },
        {
            key: 'workspace',
            header: 'Workspace',
            render: (row) => (
                <div>
                    <p className="font-medium text-stone-700">{row.workspace?.name}</p>
                    <p className="text-xs text-stone-400">{row.workspace?.city}</p>
                </div>
            ),
        },
        {
            key: 'plan',
            header: 'Paket',
            render: (row) => (
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    {PLAN_LABEL[row.plan]}
                </span>
            ),
        },
        {
            key: 'dates',
            header: 'Tanggal',
            render: (row) => (
                <div className="text-xs text-stone-600">
                    <p>{formatDate(row.startDate)}</p>
                    <p className="text-stone-400">→ {formatDate(row.endDate)}</p>
                </div>
            ),
        },
        {
            key: 'totalPrice',
            header: 'Total',
            sortable: true,
            render: (row) => (
                <span className="font-semibold text-stone-800">
                    {formatIDR(row.totalPrice)}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: 'actions',
            header: 'Aksi',
            render: (row) => (
                <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    {row.status === 'pending' && (
                        <>
                            <button
                                onClick={() => confirmBooking.mutate(row.id)}
                                disabled={confirmBooking.isPending}
                                title="Konfirmasi"
                                className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-50"
                            >
                                <CheckCircle size={16} />
                            </button>
                            <button
                                onClick={() => setRejectTarget(row.id)}
                                title="Tolak"
                                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            >
                                <XCircle size={16} />
                            </button>
                        </>
                    )}
                    <button
                        onClick={() => setDetailBooking(row)}
                        title="Lihat Detail"
                        className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
                    >
                        <Eye size={16} />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="space-y-5">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-stone-800">Manajemen Booking</h1>
                    <p className="text-sm text-stone-500">
                        Kelola dan pantau semua booking dari pelanggan
                    </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                    <Filter size={16} className="text-stone-400" />

                    <div className="relative flex-1 min-w-48">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                        />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setFilters((f) => ({
                                        ...f,
                                        search: search || undefined,
                                        page: 1,
                                    }));
                                }
                            }}
                            placeholder="Cari nama user atau no. booking..."
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-8 pr-3 text-sm outline-none focus:border-amber-400 focus:bg-white"
                        />
                    </div>

                    <select
                        onChange={(e) =>
                            setFilters((f) => ({
                                ...f,
                                status: (e.target.value as BookingStatus) || undefined,
                                page: 1,
                            }))
                        }
                        className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-400"
                    >
                        {STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>

                    <select
                        onChange={(e) =>
                            setFilters((f) => ({
                                ...f,
                                city: e.target.value || undefined,
                                page: 1,
                            }))
                        }
                        className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-400"
                    >
                        <option value="">Semua Kota</option>
                        {INDONESIAN_CITIES.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2">
                        <CalendarRange size={14} className="text-stone-400" />
                        <input
                            type="date"
                            onChange={(e) =>
                                setFilters((f) => ({
                                    ...f,
                                    startDate: e.target.value || undefined,
                                    page: 1,
                                }))
                            }
                            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-400"
                        />
                        <span className="text-stone-400">–</span>
                        <input
                            type="date"
                            onChange={(e) =>
                                setFilters((f) => ({
                                    ...f,
                                    endDate: e.target.value || undefined,
                                    page: 1,
                                }))
                            }
                            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-400"
                        />
                    </div>
                </div>

                {/* Stats Bar */}
                {data?.pagination && (
                    <p className="text-sm text-stone-500">
                        Total{' '}
                        <span className="font-semibold text-stone-800">
                            {data.pagination.total}
                        </span>{' '}
                        booking ditemukan
                    </p>
                )}

                {/* Table */}
                <AdminTable<Booking>
                    data={data?.bookings ?? []}
                    columns={columns}
                    keyExtractor={(row) => row.id}
                    isLoading={isLoading}
                    onRowClick={(row) => setDetailBooking(row)}
                    pagination={
                        data?.pagination
                            ? {
                                ...data.pagination,
                                onPageChange: (page) =>
                                    setFilters((f) => ({ ...f, page })),
                            }
                            : undefined
                    }
                    emptyMessage="Tidak ada booking yang ditemukan"
                />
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