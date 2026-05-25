'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

const SIZE_CLASS = {
  sm: 'w-3.5 h-3.5',
  md: 'w-5 h-5',
};

function Star({
  fill,
  size,
  className,
}: {
  fill: 'full' | 'half' | 'empty';
  size: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span className={cn('relative inline-block', SIZE_CLASS[size], className)} aria-hidden="true">
      {/* Background (empty) star */}
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 w-full h-full"
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="1.5"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      {/* Filled portion */}
      {fill !== 'empty' && (
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 w-full h-full"
          fill="#f59e0b"
          stroke="#f59e0b"
          strokeWidth="1.5"
          style={fill === 'half' ? { clipPath: 'inset(0 50% 0 0)' } : undefined}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      )}
    </span>
  );
}

function getStarFill(index: number, rating: number): 'full' | 'half' | 'empty' {
  if (rating >= index + 1) return 'full';
  if (rating > index && rating < index + 1) return 'half';
  return 'empty';
}

export default function RatingStars({
  rating,
  reviewCount,
  size = 'sm',
  interactive = false,
  onRatingChange,
  className,
}: RatingStarsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayRating = hovered !== null ? hovered : rating;

  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      role={interactive ? 'group' : undefined}
      aria-label={interactive
        ? 'Pilih rating bintang'
        : `Rating: ${rating} dari 5${reviewCount !== undefined ? `, ${reviewCount} ulasan` : ''}`
      }
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => {
          const fill = interactive
            ? (hovered !== null ? (i < hovered ? 'full' : 'empty') : getStarFill(i, rating))
            : getStarFill(i, rating);

          return interactive ? (
            <button
              key={i}
              type="button"
              aria-label={`Beri rating ${i + 1} bintang`}
              onClick={() => onRatingChange?.(i + 1)}
              onMouseEnter={() => setHovered(i + 1)}
              onMouseLeave={() => setHovered(null)}
              className="focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1 rounded-sm"
            >
              <Star fill={fill} size={size} />
            </button>
          ) : (
            <Star key={i} fill={fill} size={size} />
          );
        })}
      </div>

      {!interactive && (
        <>
          <span className={cn('font-semibold text-amber-500', textSize)}>
            {rating.toFixed(1)}
          </span>
          {reviewCount !== undefined && (
            <span className={cn('text-slate-400', textSize)}>
              ({reviewCount.toLocaleString('id-ID')})
            </span>
          )}
        </>
      )}
    </div>
  );
}