'use client';
// =====================================================
// src/app/admin/spaces/page.tsx — CRUD Working Space
// =====================================================
import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  Pencil,
  Trash2,
  Loader2,
  MapPin,
} from 'lucide-react';
import {
  useAdminSpaces,
  useToggleSpace,
  useDeleteSpace,
} from '@/hooks/useAdminSpaces';
import { AdminTable, Column } from '@/components/admin/AdminTable';
import { Workspace, AdminSpaceFilters, WorkspaceType } from '@/types';
import {
  formatIDR,
  TYPE_LABEL,
  INDONESIAN_CITIES,
} from '@/lib/utils';
import { cn } from '@/lib/utils';

// ── Delete Confirm Dialog ─────────────────────────────
function DeleteDialog({
  space,
  onClose,
  onConfirm,
  isPending,
}: {
  space: Workspace | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  if (!space) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <Trash2 size={20} className="text-red-600" />
        </div>
        <h3 className="mt-3 font-semibold text-stone-800">Hapus Space?</h3>
        <p className="mt-1 text-sm text-stone-500">
          Space <span className="font-medium">&quot;{space.name}&quot;</span>{' '}
          akan dihapus permanen dan tidak bisa dikembalikan.
        </p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────
export default function AdminSpacesPage() {
  const [filters, setFilters] = useState<AdminSpaceFilters>({
    page: 1,
    limit: 10,
  });
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Workspace | null>(null);

  const { data, isLoading } = useAdminSpaces(filters);
  const toggleSpace = useToggleSpace();
  const deleteSpace = useDeleteSpace();

  function applySearch() {
    setFilters((f) => ({ ...f, search: search || undefined, page: 1 }));
  }

  const columns: Column<Workspace>[] = [
    {
      key: 'image',
      header: 'Foto',
      render: (row) => (
        <div className="h-10 w-14 overflow-hidden rounded-lg bg-stone-100">
          {row.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.images[0]}
              alt={row.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-stone-300">
              <MapPin size={16} />
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Nama',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-stone-800">{row.name}</p>
          <p className="text-xs text-stone-400">{row.slug}</p>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'Kota',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-stone-600">
          <MapPin size={12} className="text-stone-400" />
          {row.city}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Tipe',
      render: (row) => (
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {TYPE_LABEL[row.type]}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Harga/Hari',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-stone-800">
          {formatIDR(row.pricing.daily)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSpace.mutate(row.id);
          }}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
            row.isActive
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
          )}
        >
          {row.isActive ? (
            <ToggleRight size={14} />
          ) : (
            <ToggleLeft size={14} />
          )}
          {row.isActive ? 'Aktif' : 'Nonaktif'}
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Link
            href={`/admin/spaces/${row.id}/edit`}
            className="rounded-lg p-2 text-stone-500 hover:bg-amber-50 hover:text-amber-600"
          >
            <Pencil size={15} />
          </Link>
          <button
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-stone-800">Working Space</h1>
            <p className="text-sm text-stone-500">
              Kelola semua space yang terdaftar di platform
            </p>
          </div>
          <Link
            href="/admin/spaces/new/edit"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-600"
          >
            <Plus size={16} />
            Tambah Space
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applySearch()}
              placeholder="Cari nama space..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <select
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                city: e.target.value || undefined,
                page: 1,
              }))
            }
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          >
            <option value="">Semua Kota</option>
            {INDONESIAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                type: (e.target.value as WorkspaceType) || undefined,
                page: 1,
              }))
            }
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          >
            <option value="">Semua Tipe</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                isActive:
                  e.target.value === '' ? undefined : e.target.value === 'true',
                page: 1,
              }))
            }
            className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-400"
          >
            <option value="">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>

        {/* Table */}
        <AdminTable<Workspace>
          data={data?.spaces ?? []}
          columns={columns}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          pagination={
            data?.pagination
              ? {
                  ...data.pagination,
                  onPageChange: (page) =>
                    setFilters((f) => ({ ...f, page })),
                }
              : undefined
          }
          emptyMessage="Belum ada working space. Tambah space pertama Anda!"
        />
      </div>

      <DeleteDialog
        space={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSpace.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            });
          }
        }}
        isPending={deleteSpace.isPending}
      />
    </>
  );
}