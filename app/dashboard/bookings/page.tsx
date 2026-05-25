'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Eye,
  XCircle,
  Upload,
  CalendarDays,
  MapPin,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMyBookings, useCancelBooking } from '@/hooks/useBooking';
import SkeletonCard from '@/components/common/Skeletoncard';
import type { Booking, BookingStatus } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

const STATUS_CONFIG: Record<BookingStatus, { label: string; className: string }> = {
  pending: {
    label: 'Menunggu',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  confirmed: {
    label: 'Dikonfirmasi',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  active: {
    label: 'Aktif',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  completed: {
    label: 'Selesai',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    className: 'bg-rose-100 text-rose-700 border-rose-200',
  },
};

const PLAN_LABELS: Record<string, string> = {
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
};

const STATUS_TABS = [
  { value: '', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'active', label: 'Aktif' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

// ─── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: BookingStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <Badge className={cn('font-semibold text-xs border', cfg.className)}>
      {cfg.label}
    </Badge>
  );
}

// ─── Booking Row ───────────────────────────────────────────────────────────────

function BookingRow({ booking }: { booking: Booking }) {
  const { mutateAsync: cancel, isPending } = useCancelBooking();
  const canCancel = ['pending', 'confirmed'].includes(booking.status);

  async function handleCancel() {
    try {
      await cancel(booking.id);
      toast.success('Booking berhasil dibatalkan.');
    } catch {
      toast.error('Gagal membatalkan booking.');
    }
  }

  return (
    <TableRow className="hover:bg-slate-50/80 transition-colors">
      {/* Workspace */}
      <TableCell className="py-4">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
            {booking.workspace?.images?.[0] ? (
              <Image
                src={booking.workspace.images[0]}
                alt={booking.workspace.name}
                fill
                className="object-cover"
                sizes="48px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <MapPin size={18} />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate max-w-[180px]">
              {booking.workspace?.name ?? '—'}
            </p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin size={11} />
              {booking.workspace?.city ?? '—'}
            </p>
          </div>
        </div>
      </TableCell>

      {/* Plan */}
      <TableCell>
        <Badge variant="outline" className="font-medium text-xs">
          {PLAN_LABELS[booking.plan] ?? booking.plan}
        </Badge>
      </TableCell>

      {/* Dates */}
      <TableCell>
        <div className="space-y-0.5">
          <p className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
            <CalendarDays size={12} className="text-teal-600" />
            {format(new Date(booking.startDate), 'd MMM yyyy', { locale: localeId })}
          </p>
          <p className="text-xs text-slate-400 pl-[18px]">
            s/d {format(new Date(booking.endDate), 'd MMM yyyy', { locale: localeId })}
          </p>
        </div>
      </TableCell>

      {/* Total */}
      <TableCell>
        <span className="text-sm font-bold text-slate-800">
          {formatRupiah(booking.totalPrice)}
        </span>
      </TableCell>

      {/* Status */}
      <TableCell>
        <StatusBadge status={booking.status} />
      </TableCell>

      {/* Actions */}
      <TableCell>
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/bookings/${booking.id}`}>
            <Button size="sm" variant="outline" className="rounded-lg text-xs h-8 px-3">
              <Eye size={13} className="mr-1.5" />
              Detail
            </Button>
          </Link>

          {booking.status === 'pending' && (
            <Link href={`/dashboard/bookings/${booking.id}?upload=1`}>
              <Button
                size="sm"
                variant="outline"
                className="rounded-lg text-xs h-8 px-3 border-teal-300 text-teal-700 hover:bg-teal-50"
              >
                <Upload size={13} className="mr-1.5" />
                Bayar
              </Button>
            </Link>
          )}

          {booking.invoiceUrl && (
            <a href={booking.invoiceUrl} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-lg">
                <FileText size={14} className="text-slate-500" />
              </Button>
            </a>
          )}

          {canCancel && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                  disabled={isPending}
                >
                  <XCircle size={14} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Batalkan Booking?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Apakah kamu yakin ingin membatalkan booking di{' '}
                    <strong>{booking.workspace?.name}</strong>? Tindakan ini
                    tidak dapat dibatalkan.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Tidak, Kembali</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleCancel}
                    className="bg-rose-600 hover:bg-rose-700"
                  >
                    Ya, Batalkan
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────

function EmptyBookings({ activeTab }: { activeTab: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <CalendarDays size={32} className="text-slate-300" />
      </div>
      <p className="text-base font-semibold text-slate-600 mb-1">
        {activeTab
          ? `Tidak ada booking dengan status "${STATUS_TABS.find((t) => t.value === activeTab)?.label}"`
          : 'Belum ada booking'}
      </p>
      <p className="text-sm text-slate-400 mb-6">
        {activeTab
          ? 'Coba pilih kategori status lainnya.'
          : 'Temukan dan pesan working space favoritmu sekarang.'}
      </p>
      {!activeTab && (
        <Link href="/spaces">
          <Button className="rounded-xl bg-teal-600 hover:bg-teal-700">
            Cari Working Space
          </Button>
        </Link>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useMyBookings(
    page,
    activeTab || undefined
  );

  const bookings = data?.data ?? [];
  const pagination = data?.pagination;

  function handleTabChange(tab: string) {
    setActiveTab(tab);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Booking Saya</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola semua riwayat dan reservasi working space kamu
        </p>
      </div>

      {/* Status tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleTabChange(tab.value)}
            className={cn(
              'text-sm px-4 py-2 rounded-full font-medium border transition-all',
              activeTab === tab.value
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-800'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error */}
      {isError && (
        <div className="text-center py-10 text-rose-500 font-medium">
          Gagal memuat data booking. Silakan refresh halaman.
        </div>
      )}

      {/* Table */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3 w-[240px]">
                Workspace
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3">
                Plan
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3">
                Tanggal
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3">
                Total
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3">
                Status
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 uppercase tracking-wide py-3">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonCard key={i} variant="booking-row" />
                ))
              : bookings.map((b) => (
                  <BookingRow key={b.id} booking={b} />
                ))}
          </TableBody>
        </Table>

        {!isLoading && bookings.length === 0 && (
          <EmptyBookings activeTab={activeTab} />
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Menampilkan {bookings.length} dari {pagination.total} booking
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={cn(page <= 1 && 'pointer-events-none opacity-40')}
                />
              </PaginationItem>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <PaginationItem key={p}>
                  <PaginationLink
                    isActive={p === page}
                    onClick={() => setPage(p)}
                    className={cn(
                      'cursor-pointer rounded-xl',
                      p === page && 'bg-teal-600 text-white border-teal-600'
                    )}
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className={cn(
                    page >= pagination.totalPages && 'pointer-events-none opacity-40'
                  )}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}