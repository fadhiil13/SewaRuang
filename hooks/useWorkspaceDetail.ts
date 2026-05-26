import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Workspace } from '@/types';

export function useWorkspaceDetail(slug: string) {
  return useQuery<Workspace>({
    queryKey: ['workspace', slug],
    queryFn: async () => {
      const res = await api.get<Workspace>(`/workspaces/slug/${slug}`);
      if (!res.data) throw new Error('Workspace tidak ditemukan');
      return res.data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}