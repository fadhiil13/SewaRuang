'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Users, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Workspace } from '@/types';
import PriceTag from '@/components/common/PriceTag';
import RatingStars from '@/components/common/RatingStars';

interface WorkspaceCardProps {
  workspace: Workspace;
  variant?: 'grid' | 'list';
  className?: string;
}

const TYPE_LABELS: Record<Workspace['type'], string> = {
  meeting_room: 'Meeting Room',
  private_office: 'Private Office',
  coworking: 'Coworking',
  event_space: 'Event Space',
};

function PopularBadge() {
  return (
    <span className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-white text-xs font-semibold shadow-sm">
      <Star className="w-3 h-3 fill-white" aria-hidden="true" />
      Populer
    </span>
  );
}

function NewBadge() {
  return (
    <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-teal-500 text-white text-xs font-semibold shadow-sm">
      Baru
    </span>
  );
}

function isNew(workspace: Workspace): boolean {
  // Consider new if rating is 0 and no reviews
  return workspace.reviewCount === 0;
}

function isPopular(workspace: Workspace): boolean {
  return workspace.reviewCount >= 50 && workspace.rating >= 4.5;
}

function FacilityTags({ facilities }: { facilities: string[] }) {
  const shown = facilities.slice(0, 2);
  const rest = facilities.length - 2;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {shown.map((f) => (
        <span
          key={f}
          className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 capitalize"
        >
          {f}
        </span>
      ))}
      {rest > 0 && (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
          +{rest}
        </span>
      )}
    </div>
  );
}

function getLowestPrice(pricing: Workspace['pricing']): number {
  return Math.min(
    pricing.daily,
    pricing.weekly / 7,
    pricing.monthly / 30,
    pricing.yearly / 365
  );
}

export default function WorkspaceCard({ workspace, variant = 'grid', className }: WorkspaceCardProps) {
  const popular = isPopular(workspace);
  const newSpace = !popular && isNew(workspace);
  const mainImage = workspace.images[0] ?? '/images/placeholder-workspace.jpg';
  const lowestPrice = getLowestPrice(workspace.pricing);

  if (variant === 'list') {
    return (
      <Link
        href={`/spaces/${workspace.slug}`}
        className={cn(
          'flex gap-4 bg-white rounded-2xl border border-slate-100 overflow-hidden',
          'hover:shadow-md hover:border-teal-100 transition-all duration-200 group',
          className
        )}
        aria-label={`Lihat detail ${workspace.name}`}
      >
        {/* Image */}
        <div className="relative w-48 sm:w-56 flex-shrink-0 overflow-hidden">
          <Image
            src={mainImage}
            alt={workspace.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 192px, 224px"
          />
          {popular && <PopularBadge />}
          {newSpace && <NewBadge />}
        </div>

        {/* Content */}
        <div className="flex-1 py-4 pr-4 min-w-0 flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">
              {TYPE_LABELS[workspace.type]}
            </span>
            <h3 className="mt-2 font-semibold text-slate-800 text-base leading-snug line-clamp-1 group-hover:text-teal-600 transition-colors">
              {workspace.name}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{workspace.city}</span>
            </p>
            <div className="mt-2">
              <FacilityTags facilities={workspace.facilities} />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
            <div className="flex flex-col gap-1">
              <RatingStars rating={workspace.rating} reviewCount={workspace.reviewCount} size="sm" />
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kapasitas {workspace.capacity} orang</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400 mb-0.5">Mulai dari</div>
              {/* Tambahkan ?? 0 agar jika lowestPrice undefined, ia akan mengirim angka 0 */}
              <PriceTag amount={lowestPrice ?? 0} plan="daily" showPlan size="md" />
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Grid variant
  return (
    <Link
      href={`/spaces/${workspace.slug}`}
      className={cn(
        'flex flex-col bg-white rounded-2xl border border-slate-100 overflow-hidden',
        'hover:shadow-lg hover:border-teal-100 hover:-translate-y-0.5 transition-all duration-200 group',
        className
      )}
      aria-label={`Lihat detail ${workspace.name}`}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={mainImage}
          alt={workspace.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {popular && <PopularBadge />}
        {newSpace && <NewBadge />}

        {/* Capacity chip */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 text-white text-xs backdrop-blur-sm">
          <Users className="w-3 h-3" aria-hidden="true" />
          {workspace.capacity}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full flex-shrink-0">
            {TYPE_LABELS[workspace.type]}
          </span>
        </div>

        <h3 className="mt-1.5 font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:text-teal-600 transition-colors">
          {workspace.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400 line-clamp-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
          {workspace.city}
        </p>

        <div className="mt-2 flex flex-col gap-2">
          <RatingStars rating={workspace.rating} reviewCount={workspace.reviewCount} size="sm" />
          <FacilityTags facilities={workspace.facilities} />
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100">
          <div className="text-xs text-slate-400 mb-0.5">Mulai dari</div>
          {/* Tambahkan ?? 0 agar jika lowestPrice undefined, ia akan mengirim angka 0 */}
          <PriceTag amount={lowestPrice ?? 0} plan="daily" showPlan size="md" />
        </div>
      </div>
    </Link>
  );
}