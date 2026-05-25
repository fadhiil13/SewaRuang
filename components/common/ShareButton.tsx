'use client';

import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// ─── Icons ────────────────────────────────────────────────────────────────────
function LinkIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
    );
}

function WhatsAppIcon() {
    return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
    );
}

function TwitterXIcon() {
    return (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

function ShareIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
    );
}

// ─── Props ────────────────────────────────────────────────────────────────────
export interface ShareButtonProps {
    title: string;
    text?: string;
    url?: string; // defaults to window.location.href
    className?: string;
    variant?: 'icon' | 'button';
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function ShareButton({
    title,
    text,
    url,
    className,
    variant = 'button',
}: ShareButtonProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const shareUrl = url ?? (typeof window !== 'undefined' ? window.location.href : '');
    const shareText = text ?? title;

    // Close on outside click
    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ── Actions ──────────────────────────────────────────────────────────────
    const handleNativeShare = async () => {
        try {
            await navigator.share({ title, text: shareText, url: shareUrl });
        } catch {
            // User cancelled or not supported — fallback to dropdown
            setOpen(true);
        }
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            toast.success('Link berhasil disalin!');
        } catch {
            toast.error('Gagal menyalin link');
        }
        setOpen(false);
    };

    const handleWhatsApp = () => {
        const msg = encodeURIComponent(`${shareText}\n${shareUrl}`);
        window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
        setOpen(false);
    };

    const handleTwitter = () => {
        const msg = encodeURIComponent(`${shareText} ${shareUrl}`);
        window.open(`https://twitter.com/intent/tweet?text=${msg}`, '_blank', 'noopener,noreferrer');
        setOpen(false);
    };

    const handleClick = () => {
        if (typeof navigator !== 'undefined' && 'share' in navigator) {
            handleNativeShare();
        } else {
            setOpen((v) => !v);
        }
    };

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={handleClick}
                aria-label="Bagikan halaman ini"
                aria-haspopup="true"
                aria-expanded={open}
                className={cn(
                    'inline-flex items-center gap-2 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
                    variant === 'button'
                        ? 'px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium shadow-sm'
                        : 'p-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-600',
                    className
                )}
            >
                <ShareIcon />
                {variant === 'button' && <span>Bagikan</span>}
            </button>

            {/* Dropdown */}
            {open && (
                <div
                    role="menu"
                    aria-label="Opsi berbagi"
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in slide-in-from-top-2 duration-150"
                >
                    <ShareMenuItem icon={<LinkIcon />} label="Salin Link" onClick={handleCopyLink} />
                    <ShareMenuItem
                        icon={<WhatsAppIcon />}
                        label="WhatsApp"
                        onClick={handleWhatsApp}
                        iconColor="text-[#25D366]"
                    />
                    <ShareMenuItem
                        icon={<TwitterXIcon />}
                        label="Twitter / X"
                        onClick={handleTwitter}
                        iconColor="text-gray-900"
                    />
                </div>
            )}
        </div>
    );
}

function ShareMenuItem({
    icon, label, onClick, iconColor,
}: {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    iconColor?: string;
}) {
    return (
        <button
            role="menuitem"
            type="button"
            onClick={onClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
            <span className={cn('flex-shrink-0', iconColor)}>{icon}</span>
            {label}
        </button>
    );
}