import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Workspace } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export function useWorkspaceDetail(slug: string) {
  return useQuery<Workspace>({
    queryKey: ['workspace', slug],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Workspace>>(`/workspaces/${slug}`);
      if (!data || !data.data) throw new Error('Workspace tidak ditemukan');
      return data.data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}