import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { ApiResponse } from '@/lib/api';
import type { Booking, BookingPlan } from '@/types';

interface CreateBookingPayload {
  workspaceId: string;
  plan: BookingPlan;
  startDate: string;
  endDate: string;
  paymentMethod: string;
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateBookingPayload) => {
      const res = await api.post<Booking>('/bookings', payload);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Gagal membuat booking');
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useMyBookings(page = 1, status?: string) {
  return useQuery<ApiResponse<Booking[]>>({
    queryKey: ['bookings', 'me', page, status],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (status) params.set('status', status);
      const res = await api.get<Booking[]>(`/bookings/me?${params}`);
      if (!res.success) {
        throw new Error(res.message || 'Gagal mengambil data booking');
      }
      return res;
    },
  });
}

export function useBookingDetail(id: string) {
  return useQuery<Booking>({
    queryKey: ['bookings', id],
    queryFn: async () => {
      const res = await api.get<Booking>(`/bookings/${id}`);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Booking tidak ditemukan');
      }
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.patch<Booking>(`/bookings/${id}/cancel`);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Gagal membatalkan booking');
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useUploadPaymentProof() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) => {
      const form = new FormData();
      form.append('proof', file);
      const res = await api.upload<Booking>(`/bookings/${id}/payment-proof`, form);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Gagal mengunggah bukti pembayaran');
      }
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['bookings', id] });
    },
  });
}