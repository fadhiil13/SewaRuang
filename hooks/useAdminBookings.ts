// =====================================================
// src/hooks/useAdminBookings.ts
// =====================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/lib/api';
import { Booking, AdminBookingFilters } from '@/types';
import { toast } from 'sonner';

interface BookingsPage {
  bookings: Booking[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useAdminBookings(filters: AdminBookingFilters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.city) params.set('city', filters.city);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.search) params.set('search', filters.search);
  params.set('page', String(filters.page ?? 1));
  params.set('limit', String(filters.limit ?? 10));

  return useQuery({
    queryKey: ['admin', 'bookings', filters],
    queryFn: async (): Promise<BookingsPage> => {
      const res = await api.get<Booking[]>(`/admin/bookings?${params}`);
      return {
        bookings: res.data ?? [],
        pagination: res.pagination ?? {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      };
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useConfirmBooking() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const res = await api.patch<Booking>(`/bookings/${bookingId}/confirm`);
      if (!res.data) throw new Error('Data tidak ditemukan');
      return res.data;
    },
    onSuccess: () => {
      toast.success('Booking berhasil dikonfirmasi');
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useRejectBooking() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason: string;
    }) => {
      const res = await api.patch<Booking>(`/bookings/${bookingId}/reject`, {
        reason,
      });
      if (!res.data) throw new Error('Data tidak ditemukan');
      return res.data;
    },
    onSuccess: () => {
      toast.success('Booking ditolak');
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}