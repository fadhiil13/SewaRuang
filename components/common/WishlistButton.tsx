'use client';


import React from 'react';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/hooks/useWishlist';
import type { Workspace } from '@/types';

export interface WishlistButtonProps {
    workspace: Workspace;
    className?: string;
    variant?: 'icon' | 'button';
    size?: 'sm' | 'md' | 'lg';
}

export default function WishlistButton({
    workspace,
    className,
    variant = 'icon',
    size = 'md',
}: WishlistButtonProps) {
    const { isWishlisted, toggle, isLoading } = useWishlist();
    const saved = isWishlisted(workspace.id);

    const sizeMap = {
        sm: 'w-8 h-8',
        md: 'w-9 h-9',
        lg: 'w-11 h-11',
    };

    const iconSizeMap = {
        sm: 'w-3.5 h-3.5',
        md: 'w-4 h-4',
        lg: 'w-5 h-5',
    };

    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggle(workspace);
            }}
            disabled={isLoading}
            aria-label={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            aria-pressed={saved}
            className={cn(
                'inline-flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:opacity-50',
                variant === 'icon'
                    ? cn(
                        sizeMap[size],
                        saved
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-200 scale-105'
                            : 'bg-white/90 backdrop-blur-sm text-gray-500 hover:text-rose-500 hover:bg-white shadow-sm'
                    )
                    : cn(
                        'gap-2 px-4 py-2 border text-sm font-medium',
                        saved
                            ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-rose-300 hover:text-rose-500'
                    ),
                className
            )}
        >
            <HeartIcon
                className={cn(
                    iconSizeMap[size],
                    'transition-transform duration-200',
                    saved && 'scale-110'
                )}
                filled={saved}
            />
            {variant === 'button' && (
                <span>{saved ? 'Tersimpan' : 'Simpan'}</span>
            )}
        </button>
    );
}

function HeartIcon({ className, filled }: { className?: string; filled: boolean }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={filled ? 0 : 2}
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
        </svg>
    );
}