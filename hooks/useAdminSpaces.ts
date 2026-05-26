// =====================================================
// src/hooks/useAdminSpaces.ts
// =====================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/lib/api';
import { Workspace, AdminSpaceFilters } from '@/types';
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
      const res = await api.get<Workspace[]>(`/workspaces?${params}`);
      return {
        spaces: res.data ?? [],
        pagination: res.pagination ?? {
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
      const res = await api.get<Workspace>(`/workspaces/${id}`);
      if (!res.data) throw new Error('Space tidak ditemukan');
      return res.data;
    },
    enabled: !!id && id !== 'new',
  });
}

// ── CREATE ────────────────────────────────────────────
export function useCreateSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Workspace>) => {
      const res = await api.post<Workspace>('/workspaces', payload);
      if (!res.data) throw new Error('Gagal membuat space');
      return res.data;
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
      const res = await api.put<Workspace>(`/workspaces/${id}`, payload);
      if (!res.data) throw new Error('Gagal mengupdate space');
      return res.data;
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
      const res = await api.patch<Workspace>(`/workspaces/${id}/toggle`);
      if (!res.data) throw new Error('Gagal toggle space');
      return res.data;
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
      const res = await api.upload<string[]>(`/workspaces/${id}/images`, form);
      if (!res.data) throw new Error('Gagal upload foto');
      return res.data;
    },
    onSuccess: () => {
      toast.success('Foto berhasil diupload');
      qc.invalidateQueries({ queryKey: ['admin', 'spaces'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}