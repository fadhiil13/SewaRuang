import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import api, { ApiResponse } from '@/lib/api';
import type { Workspace } from '@/types';

export interface WorkspaceFilter {
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  facilities?: string[];
  rating?: number;
  sort?: string;
  page?: number;
}

function buildParams(filters: WorkspaceFilter): Record<string, string> {
  const params: Record<string, string> = { limit: '12' };

  if (filters.city) params.city = filters.city;
  if (filters.type) params.type = filters.type;
  if (filters.minPrice !== undefined) params.minPrice = String(filters.minPrice);
  if (filters.maxPrice !== undefined) params.maxPrice = String(filters.maxPrice);
  if (filters.facilities?.length) params.facilities = filters.facilities.join(',');
  if (filters.rating !== undefined) params.rating = String(filters.rating);
  if (filters.sort) params.sort = filters.sort;
  if (filters.page) params.page = String(filters.page);

  return params;
}

// Hook untuk daftar banyak workspace (digunakan di /spaces)
export function useWorkspaces(filters: WorkspaceFilter) {
  return useQuery<ApiResponse<Workspace[]>>({
    queryKey: ['workspaces', filters],
    queryFn: async () => {
      const params = buildParams(filters);
      const qs = new URLSearchParams(params).toString();
      const res = await api.get<Workspace[]>(`/workspaces?${qs}`);
      
      if (!res || !res.success) {
        throw new Error(res?.message || 'Gagal mengambil data workspace');
      }
      
      return res;
    },
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

// Hook untuk detail satu workspace (digunakan di /spaces/[slug])
export function useWorkspace(slug: string) {
  return useQuery<Workspace>({
    queryKey: ['workspace', slug],
    queryFn: async () => {
      const res = await api.get<Workspace>(`/workspaces/slug/${slug}`);
      
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Workspace tidak ditemukan');
      }
      
      return res.data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}

export function useWorkspaceFiltersFromURL(): WorkspaceFilter {
  const searchParams = useSearchParams();

  const facilities = searchParams.get('facilities');
  const rating = searchParams.get('rating');
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const page = searchParams.get('page');

  return {
    city: searchParams.get('city') ?? undefined,
    type: searchParams.get('type') ?? undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    facilities: facilities ? facilities.split(',') : undefined,
    rating: rating ? Number(rating) : undefined,
    sort: searchParams.get('sort') ?? undefined,
    page: page ? Number(page) : 1,
  };
}