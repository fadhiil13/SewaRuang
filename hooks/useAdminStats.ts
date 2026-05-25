// =====================================================
// src/hooks/useAdminStats.ts
// =====================================================
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AdminStats, RevenueData, ApiResponse } from '@/types';

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async (): Promise<AdminStats> => {
      const { data } = await api.get<ApiResponse<AdminStats>>('/admin/stats');
      return data.data!;
    },
    staleTime: 60_000,
  });
}

export function useRevenueChart(days = 7) {
  return useQuery({
    queryKey: ['admin', 'revenue', days],
    queryFn: async (): Promise<RevenueData[]> => {
      const { data } = await api.get<ApiResponse<RevenueData[]>>(
        `/admin/revenue?days=${days}`
      );
      return data.data!;
    },
    staleTime: 5 * 60_000,
  });
}

export function useRecentBookings(limit = 5) {
  return useQuery({
    queryKey: ['admin', 'bookings', 'recent', limit],
    queryFn: async () => {
      const { data } = await api.get(`/admin/bookings?limit=${limit}&sort=createdAt&order=desc`);
      return (data as ApiResponse<unknown>).data;
    },
    staleTime: 30_000,
  });
}