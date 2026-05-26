// =====================================================
// src/hooks/useAdminStats.ts
// =====================================================
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AdminStats, RevenueData } from '@/types';

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async (): Promise<AdminStats> => {
      const res = await api.get<AdminStats>('/admin/stats');
      if (!res.data) throw new Error('Gagal mengambil stats');
      return res.data;
    },
    staleTime: 60_000,
  });
}

export function useRevenueChart(days = 7) {
  return useQuery({
    queryKey: ['admin', 'revenue', days],
    queryFn: async (): Promise<RevenueData[]> => {
      const res = await api.get<RevenueData[]>(`/admin/revenue?days=${days}`);
      if (!res.data) throw new Error('Gagal mengambil data revenue');
      return res.data;
    },
    staleTime: 5 * 60_000,
  });
}

export function useRecentBookings(limit = 5) {
  return useQuery({
    queryKey: ['admin', 'bookings', 'recent', limit],
    queryFn: async () => {
      const res = await api.get<unknown>(
        `/admin/bookings?limit=${limit}&sort=createdAt&order=desc`
      );
      if (!res.data) throw new Error('Gagal mengambil recent bookings');
      return res.data;
    },
    staleTime: 30_000,
  });
}