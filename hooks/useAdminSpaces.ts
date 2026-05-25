// =====================================================
// src/hooks/useAdminSpaces.ts
// =====================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/lib/api';
import { Workspace, AdminSpaceFilters, ApiResponse } from '@/types';
import { toast } from 'sonner';

interface SpacesPage {
  spaces: Workspace[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── LIST ──────────────────────────────────────────────
export function useAdminSpaces(filters: AdminSpaceFilters = {}) {
  const params = new URLSearchParams();
  if (filters.city) params.set('city', filters.city);
  if (filters.type) params.set('type', filters.type);
  if (filters.isActive !== undefined)
    params.set('isActive', String(filters.isActive));
  if (filters.search) params.set('search', filters.search);
  params.set('page', String(filters.page ?? 1));
  params.set('limit', String(filters.limit ?? 10));

  return useQuery({
    queryKey: ['admin', 'spaces', filters],
    queryFn: async (): Promise<SpacesPage> => {
      const { data } = await api.get<ApiResponse<Workspace[]>>(
        `/workspaces?${params}`
      );
      return {
        spaces: data.data ?? [],
        pagination: data.pagination ?? {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      };
    },
    staleTime: 60_000,
    placeholderData: (prev) => prev,
  });
}

// ── SINGLE ────────────────────────────────────────────
export function useAdminSpace(id: string) {
  return useQuery({
    queryKey: ['admin', 'spaces', id],
    queryFn: async (): Promise<Workspace> => {
      const { data } = await api.get<ApiResponse<Workspace>>(
        `/workspaces/${id}`
      );
      return data.data!;
    },
    enabled: !!id && id !== 'new',
  });
}

// ── CREATE ────────────────────────────────────────────
export function useCreateSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Workspace>) => {
      const { data } = await api.post<ApiResponse<Workspace>>(
        '/workspaces',
        payload
      );
      return data.data!;
    },
    onSuccess: (space) => {
      toast.success(`Space "${space.name}" berhasil dibuat`);
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

// ── UPDATE ────────────────────────────────────────────
export function useUpdateSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<Workspace>;
    }) => {
      const { data } = await api.put<ApiResponse<Workspace>>(
        `/workspaces/${id}`,
        payload
      );
      return data.data!;
    },
    onSuccess: (space) => {
      toast.success(`Space "${space.name}" berhasil diupdate`);
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

// ── TOGGLE ACTIVE ─────────────────────────────────────
export function useToggleSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch<ApiResponse<Workspace>>(
        `/workspaces/${id}/toggle`
      );
      return data.data!;
    },
    onSuccess: (space) => {
      toast.success(
        `Space "${space.name}" ${space.isActive ? 'diaktifkan' : 'dinonaktifkan'}`
      );
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

// ── DELETE ────────────────────────────────────────────
export function useDeleteSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/workspaces/${id}`);
    },
    onSuccess: () => {
      toast.success('Space berhasil dihapus');
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

// ── UPLOAD IMAGES ─────────────────────────────────────
export function useUploadSpaceImages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      files,
    }: {
      id: string;
      files: File[];
    }): Promise<string[]> => {
      const form = new FormData();
      files.forEach((f) => form.append('images', f));
      const { data } = await api.post<ApiResponse<string[]>>(
        `/workspaces/${id}/images`,
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return data.data!;
    },
    onSuccess: () => {
      toast.success('Foto berhasil diupload');
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}