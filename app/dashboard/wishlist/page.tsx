'use client';

// src/app/dashboard/wishlist/page.tsx
import React from 'react';
import Link from 'next/link';
import { useWishlist } from '@/hooks/useWishlist';
import WishlistButton from '@/components/common/WishlistButton';
import type { Workspace } from '@/types';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  }).format(amount);
}

const TYPE_LABEL: Record<string, string> = {
  meeting_room: 'Meeting Room',
  private_office: 'Private Office',
  coworking: 'Coworking',
  event_space: 'Event Space',
};

export default function WishlistPage() {
  const { items } = useWishlist();

  return (
    <div className="space-y-6 pt-8 max-w-5xl mx-auto px-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Favorit Saya</h1>
        <p className="text-sm text-gray-500 mt-1">
          {items.length > 0
            ? `${items.length} workspace tersimpan`
            : 'Belum ada workspace yang disimpan'}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyWishlist />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((ws: Workspace) => (
            <WishlistCard key={ws.id} workspace={ws} />
          ))}
        </div>
      )}
    </div>
  );
}

function WishlistCard({ workspace: ws }: { workspace: Workspace }) {
  const img = ws.images?.[0] ?? '/placeholder-space.jpg';

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        <img
          src={img}
          alt={ws.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <WishlistButton workspace={ws} size="sm" />
        </div>
        <div className="absolute top-3 left-3">
          <span className="px-2 py-0.5 rounded-full bg-white/90 text-gray-700 text-xs font-semibold shadow-sm">
            {TYPE_LABEL[ws.type] ?? ws.type}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-gray-900 truncate">{ws.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{ws.city}</p>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5">
          <span className="text-amber-400">★</span>
          <span className="text-sm font-semibold text-gray-700">{ws.rating?.toFixed(1) ?? '—'}</span>
          {ws.reviewCount > 0 && (
            <span className="text-xs text-gray-400">({ws.reviewCount} ulasan)</span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400">Mulai dari</span>
            <p className="text-base font-extrabold text-teal-600">
              {formatRupiah(ws.pricing?.daily ?? 0)}
              <span className="text-xs font-normal text-gray-400">/hari</span>
            </p>
          </div>
          <Link
            href={`/spaces/${ws.slug}`}
            className="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
          >
            Lihat
          </Link>
        </div>
      </div>
    </div>
  );
}

function EmptyWishlist() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-5">
        <svg className="w-9 h-9 text-rose-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-gray-800">Belum ada favorit</h3>
      <p className="text-sm text-gray-500 mt-1.5 max-w-xs">
        Simpan workspace yang kamu suka dengan menekan ikon hati di halaman workspace.
      </p>
      <Link
        href="/spaces"
        className="mt-6 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
      >
        Jelajahi Workspace
      </Link>
    </div>
  );
}
