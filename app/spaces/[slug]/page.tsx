'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
    MapPin,
    Star,
    Users,
    Clock,
    ChevronRight,
    X,
    ChevronLeft,
    ChevronRight as ChevronRightIcon,
    MessageSquare,
    ThumbsUp,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useWorkspace } from '@/hooks/useWorkspaces';
import FacilityIcon from '@/components/workspace/FacilityIcon';
import BookingPanel from '@/components/workspace/BookingPanel';
import SkeletonCard from '@/components/common/Skeletoncard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

// ─── Dynamic import MapView (no SSR) ──────────────────────────────────────────

const MapView = dynamic(
    () => import('@/components/workspace/MapView'),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-72 rounded-2xl bg-slate-200 animate-pulse" />
        ),
    }
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRupiah(n: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(n);
}

const TYPE_LABELS: Record<string, string> = {
    meeting_room: 'Meeting Room',
    private_office: 'Private Office',
    coworking: 'Coworking',
    event_space: 'Event Space',
};

// ─── Mock Reviews (sampai endpoint tersedia) ───────────────────────────────────

const MOCK_REVIEWS = [
    {
        id: '1',
        name: 'Budi Santoso',
        avatar: null,
        date: '2026-04-10',
        rating: 5,
        comment: 'Tempatnya sangat nyaman dan bersih. WiFi cepat, staff ramah. Cocok banget buat kerja seharian!',
    },
    {
        id: '2',
        name: 'Sari Dewi',
        avatar: null,
        date: '2026-04-05',
        rating: 4,
        comment: 'Lokasi strategis, mudah dijangkau. AC-nya dingin. Minus-nya parkir agak sempit di jam sibuk.',
    },
    {
        id: '3',
        name: 'Rizky Pratama',
        avatar: null,
        date: '2026-03-28',
        rating: 5,
        comment: 'Sudah 3 bulan langganan di sini. Fasilitas lengkap, pantry selalu ada kopi gratis. Recommended!',
    },
    {
        id: '4',
        name: 'Anita Rahma',
        avatar: null,
        date: '2026-03-15',
        rating: 4,
        comment: 'Meeting room-nya bagus, proyektor jernih. Booking mudah lewat app. Akan balik lagi.',
    },
    {
        id: '5',
        name: 'Dani Kusuma',
        avatar: null,
        date: '2026-03-01',
        rating: 3,
        comment: 'Tempatnya oke tapi harga agak tinggi dibanding kompetitor. Perlu lebih banyak stopkontak.',
    },
];

const TERMS = [
    {
        title: 'Syarat Pemesanan',
        content: 'Pemesanan harus dilakukan minimal 1 hari sebelum tanggal penggunaan. Konfirmasi booking akan dikirim via email setelah pembayaran diverifikasi oleh tim kami.',
    },
    {
        title: 'Kebijakan Pembatalan',
        content: 'Pembatalan gratis hingga 24 jam sebelum tanggal mulai. Pembatalan kurang dari 24 jam dikenakan biaya 50% dari total pembayaran. Tidak ada refund untuk no-show.',
    },
    {
        title: 'Peraturan Penggunaan',
        content: 'Dilarang merokok di seluruh area. Dilarang membawa hewan peliharaan. Pengguna bertanggung jawab atas kerusakan fasilitas. Kapasitas maksimal harus dipatuhi.',
    },
    {
        title: 'Jam Operasional',
        content: 'Senin–Jumat: 07.00–22.00 WIB. Sabtu: 08.00–18.00 WIB. Minggu & Hari Libur Nasional: Tutup. Akses 24 jam tersedia untuk paket bulanan dan tahunan.',
    },
    {
        title: 'Pembayaran',
        content: 'Pembayaran dilakukan di muka sebelum akses diberikan. Metode yang diterima: Transfer Bank, Virtual Account, dan E-Wallet (GoPay, OVO, Dana). Invoice akan dikirim via email.',
    },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    size={size}
                    className={cn(
                        i < Math.round(rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-200 text-slate-200'
                    )}
                />
            ))}
        </div>
    );
}

function ReviewCard({
    review,
}: {
    review: (typeof MOCK_REVIEWS)[0];
}) {
    return (
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm shrink-0">
                        {review.name.charAt(0)}
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-800">{review.name}</p>
                        <p className="text-xs text-slate-400">
                            {format(new Date(review.date), 'd MMMM yyyy', { locale: localeId })}
                        </p>
                    </div>
                </div>
                <StarRating rating={review.rating} size={13} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
            <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-600 transition-colors">
                <ThumbsUp size={12} />
                Helpful
            </button>
        </div>
    );
}

// ─── Image Gallery ─────────────────────────────────────────────────────────────

function ImageGallery({ images, name }: { images: string[]; name: string }) {
    const [lightbox, setLightbox] = useState<number | null>(null);
    const [showAll, setShowAll] = useState(false);

    const main = images[0] ?? '/placeholder-space.jpg';
    const secondary = images[1] ?? '/placeholder-space.jpg';
    const tertiary = images[2] ?? '/placeholder-space.jpg';

    function prev() {
        setLightbox((i) =>
            i === null ? 0 : (i - 1 + images.length) % images.length
        );
    }
    function next() {
        setLightbox((i) =>
            i === null ? 0 : (i + 1) % images.length
        );
    }

    return (
        <>
            {/* Gallery grid */}
            <div className="grid grid-cols-3 gap-2.5 h-[420px] relative">
                {/* Main image */}
                <div
                    className="col-span-2 relative rounded-2xl overflow-hidden cursor-pointer group"
                    onClick={() => setLightbox(0)}
                >
                    <Image
                        src={main}
                        alt={name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 1280px) 60vw, 800px"
                        priority
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </div>

                {/* Right thumbnails */}
                <div className="grid grid-rows-2 gap-2.5">
                    <div
                        className="relative rounded-2xl overflow-hidden cursor-pointer group"
                        onClick={() => setLightbox(1)}
                    >
                        <Image
                            src={secondary}
                            alt={`${name} 2`}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="25vw"
                        />
                    </div>
                    <div
                        className="relative rounded-2xl overflow-hidden cursor-pointer group"
                        onClick={() => setLightbox(2)}
                    >
                        <Image
                            src={tertiary}
                            alt={`${name} 3`}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="25vw"
                        />
                        {/* Overlay "+N foto" */}
                        {images.length > 3 && (
                            <div
                                className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowAll(true);
                                }}
                            >
                                <span className="text-white font-bold text-xl">
                                    +{images.length - 3}
                                </span>
                                <span className="text-white/80 text-xs">foto lainnya</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Lihat semua foto button */}
                <button
                    onClick={() => setLightbox(0)}
                    className="absolute bottom-4 right-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-semibold px-3 py-2 rounded-xl shadow-md hover:bg-white transition-colors"
                >
                    <MessageSquare size={13} />
                    Lihat semua foto
                </button>
            </div>

            {/* Lightbox */}
            {lightbox !== null && (
                <div
                    className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
                    onClick={() => setLightbox(null)}
                >
                    <button
                        className="absolute top-4 right-4 text-white bg-white/10 rounded-full p-2.5 hover:bg-white/20 transition-colors"
                        onClick={() => setLightbox(null)}
                    >
                        <X size={20} />
                    </button>

                    <button
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/10 rounded-full p-2.5 hover:bg-white/20 transition-colors"
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                    >
                        <ChevronLeft size={24} />
                    </button>

                    <div
                        className="relative w-[90vw] max-w-5xl h-[85vh]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Image
                            src={images[lightbox] ?? '/placeholder-space.jpg'}
                            alt={`${name} ${lightbox + 1}`}
                            fill
                            className="object-contain"
                            sizes="90vw"
                        />
                    </div>

                    <button
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/10 rounded-full p-2.5 hover:bg-white/20 transition-colors"
                        onClick={(e) => { e.stopPropagation(); next(); }}
                    >
                        <ChevronRightIcon size={24} />
                    </button>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                        {images.map((_, i) => (
                            <button
                                key={i}
                                onClick={(e) => { e.stopPropagation(); setLightbox(i); }}
                                className={cn(
                                    'w-2 h-2 rounded-full transition-all',
                                    i === lightbox ? 'bg-white scale-125' : 'bg-white/40'
                                )}
                            />
                        ))}
                    </div>

                    <div className="absolute bottom-4 right-4 text-white/50 text-sm">
                        {lightbox + 1} / {images.length}
                    </div>
                </div>
            )}
        </>
    );
}

// ─── Rating Distribution ───────────────────────────────────────────────────────

function RatingDistribution({ rating, reviewCount }: { rating: number; reviewCount: number }) {
    // Mock distribusi
    const distribution = [
        { star: 5, pct: 65 },
        { star: 4, pct: 20 },
        { star: 3, pct: 10 },
        { star: 2, pct: 3 },
        { star: 1, pct: 2 },
    ];

    return (
        <div className="flex gap-8 items-center">
            {/* Average */}
            <div className="text-center shrink-0">
                <p className="text-5xl font-bold text-slate-900">{rating.toFixed(1)}</p>
                <StarRating rating={rating} size={16} />
                <p className="text-xs text-slate-400 mt-1">{reviewCount} ulasan</p>
            </div>

            {/* Bars */}
            <div className="flex-1 space-y-1.5">
                {distribution.map(({ star, pct }) => (
                    <div key={star} className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 w-4 text-right">{star}</span>
                        <Star size={11} className="fill-amber-400 text-amber-400 shrink-0" />
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-amber-400 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                        <span className="text-xs text-slate-400 w-8">{pct}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function SpaceDetailPage({
    params,
}: {
    params: { slug: string };
}) {
    const { data: workspace, isLoading, isError } = useWorkspace(params.slug);
    const [showAllReviews, setShowAllReviews] = useState(false);

    const visibleReviews = showAllReviews
        ? MOCK_REVIEWS
        : MOCK_REVIEWS.slice(0, 3);

    // Fallback coords Jakarta
    const lat = workspace?.lat ?? -6.2088;
    const lng = workspace?.lng ?? 106.8456;

    if (isLoading) {
        return (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <SkeletonCard variant="detail" />
            </div>
        );
    }

    if (isError || !workspace) {
        return (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
                <p className="text-lg font-semibold text-slate-600 mb-2">
                    Space tidak ditemukan
                </p>
                <p className="text-sm text-slate-400 mb-6">
                    Workspace yang kamu cari tidak tersedia atau telah dihapus.
                </p>
                <Link href="/spaces">
                    <Button className="rounded-xl bg-teal-600 hover:bg-teal-700">
                        Kembali ke Daftar Space
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

                {/* ── Breadcrumb ── */}
                <nav className="flex items-center gap-1.5 text-sm text-slate-400">
                    <Link href="/" className="hover:text-teal-600 transition-colors">
                        Home
                    </Link>
                    <ChevronRight size={14} />
                    <Link href="/spaces" className="hover:text-teal-600 transition-colors">
                        Working Space
                    </Link>
                    {workspace.city && (
                        <>
                            <ChevronRight size={14} />
                            <Link
                                href={`/spaces?city=${workspace.city}`}
                                className="hover:text-teal-600 transition-colors"
                            >
                                {workspace.city}
                            </Link>
                        </>
                    )}
                    <ChevronRight size={14} />
                    <span className="text-slate-700 font-medium line-clamp-1 max-w-xs">
                        {workspace.name}
                    </span>
                </nav>

                {/* ── Gallery ── */}
                <ImageGallery images={workspace.images} name={workspace.name} />

                {/* ── Main layout ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* ── Left content ── */}
                    <div className="lg:col-span-2 space-y-10">

                        {/* Info utama */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Badge className="bg-teal-100 text-teal-800 border-teal-200 font-semibold">
                                    {TYPE_LABELS[workspace.type] ?? workspace.type}
                                </Badge>
                                {workspace.isActive ? (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-semibold">
                                        Tersedia
                                    </Badge>
                                ) : (
                                    <Badge className="bg-slate-100 text-slate-500 border-slate-200">
                                        Tidak Tersedia
                                    </Badge>
                                )}
                                {workspace.reviewCount > 50 && (
                                    <Badge className="bg-rose-100 text-rose-700 border-rose-200 font-semibold">
                                        Populer
                                    </Badge>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                                {workspace.name}
                            </h1>

                            {/* Rating */}
                            <div className="flex items-center gap-3 flex-wrap">
                                <StarRating rating={workspace.rating} />
                                <span className="text-sm font-semibold text-slate-800">
                                    {workspace.rating.toFixed(1)}
                                </span>
                                <button className="text-sm text-teal-600 hover:underline underline-offset-2">
                                    Lihat {workspace.reviewCount} ulasan
                                </button>
                            </div>

                            {/* Address */}
                            <div className="flex items-start gap-2 text-slate-500">
                                <MapPin size={16} className="shrink-0 mt-0.5 text-teal-600" />
                                <span className="text-sm">
                                    {workspace.address}
                                    {workspace.city ? `, ${workspace.city}` : ''}
                                </span>
                            </div>

                            {/* Capacity & hours */}
                            <div className="flex items-center gap-6 flex-wrap">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Users size={15} className="text-teal-600" />
                                    <span className="text-sm">Kapasitas {workspace.capacity} orang</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Clock size={15} className="text-teal-600" />
                                    <span className="text-sm">Senin–Jumat, 07.00–22.00</span>
                                </div>
                            </div>

                            {/* Starting price */}
                            <div className="inline-flex items-baseline gap-1 px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200">
                                <span className="text-xs text-teal-600 font-medium">Mulai dari</span>
                                <span className="text-lg font-bold text-teal-700">
                                    {formatRupiah(workspace.pricing.daily)}
                                </span>
                                <span className="text-xs text-teal-500">/ hari</span>
                            </div>
                        </div>

                        <hr className="border-slate-200" />

                        {/* Tentang Space */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-900">Tentang Space Ini</h2>
                            <div className="text-sm text-slate-600 leading-relaxed space-y-3 whitespace-pre-line">
                                {workspace.description}
                            </div>
                        </div>

                        <hr className="border-slate-200" />

                        {/* Fasilitas */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-900">Fasilitas & Layanan</h2>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                {workspace.facilities.map((f: string) => (
                                    <FacilityIcon key={f} facility={f} />
                                ))}
                            </div>
                        </div>

                        <hr className="border-slate-200" />

                        {/* Peta Lokasi */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-900">Lokasi</h2>
                            <MapView
                                lat={lat}
                                lng={lng}
                                name={workspace.name}
                                address={`${workspace.address}${workspace.city ? `, ${workspace.city}` : ''}`}
                            />
                        </div>

                        <hr className="border-slate-200" />

                        {/* Ulasan */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-slate-900">Ulasan</h2>
                                <Badge variant="outline" className="font-semibold">
                                    {workspace.reviewCount} ulasan
                                </Badge>
                            </div>

                            <RatingDistribution
                                rating={workspace.rating}
                                reviewCount={workspace.reviewCount}
                            />

                            <div className="space-y-3">
                                {visibleReviews.map((review) => (
                                    <ReviewCard key={review.id} review={review} />
                                ))}
                            </div>

                            {!showAllReviews && MOCK_REVIEWS.length > 3 && (
                                <Button
                                    variant="outline"
                                    onClick={() => setShowAllReviews(true)}
                                    className="w-full rounded-xl border-slate-300 text-slate-600"
                                >
                                    Muat lebih banyak ulasan
                                </Button>
                            )}
                        </div>

                        <hr className="border-slate-200" />

                        {/* Syarat & Ketentuan */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-900">
                                Syarat & Ketentuan
                            </h2>
                            <Accordion type="single" collapsible className="space-y-2">
                                {TERMS.map((term, i) => (
                                    <AccordionItem
                                        key={i}
                                        value={`term-${i}`}
                                        className="border border-slate-200 rounded-xl px-4 overflow-hidden"
                                    >
                                        <AccordionTrigger className="text-sm font-semibold text-slate-800 hover:no-underline py-4">
                                            {term.title}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-sm text-slate-600 leading-relaxed pb-4">
                                            {term.content}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    </div>

                    {/* ── Right: Booking Panel ── */}
                    <div className="lg:col-span-1">
                        <BookingPanel workspace={workspace} />
                    </div>
                </div>
            </div>
        </div>
    );
}