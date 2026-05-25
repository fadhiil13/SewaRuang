import { useQuery } from '@tanstack/react-query';
import api, { ApiResponse } from '@/lib/api';

interface AvailabilityData {
  unavailableDates: string[]; // format: 'YYYY-MM-DD'
}

export function useAvailability(workspaceId: string, month: string) {
  return useQuery<string[]>({
    queryKey: ['availability', workspaceId, month],
    queryFn: async () => {
      const res = await api.get<AvailabilityData>(
        `/workspaces/${workspaceId}/availability`,
        { params: { month } }
      );
      
      if (!res.success || !res.data) {
        return []; // Kembalikan array kosong jika gagal atau tidak ada data
      }
      
      return res.data.unavailableDates;
    },
    enabled: !!workspaceId && !!month,
    staleTime: 1000 * 60 * 5, // 5 menit
  });
}