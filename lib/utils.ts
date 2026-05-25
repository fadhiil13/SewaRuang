import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  addDays,
  addWeeks,
  addMonths,
  addYears,
  format,
} from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { BookingPlan, BookingStatus, WorkspaceType } from '@/types'

// ─── Tailwind Class Merger ────────────────────────────────────────────────────

/**
 * Merges Tailwind class names safely, resolving conflicts.
 * Drop-in replacement for clsx when Tailwind is involved.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

// ─── Currency Formatter ───────────────────────────────────────────────────────

/**
 * Format angka menjadi format Rupiah Indonesia.
 * @example formatRupiah(150000) → "Rp 150.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatIDR = formatRupiah;

// ─── Date Formatter ───────────────────────────────────────────────────────────

/**
 * Format tanggal ke berbagai gaya dalam Bahasa Indonesia.
 *
 * @param date  - string ISO 8601 atau objek Date
 * @param style - 'short' | 'long' | 'full'
 *   - 'short' → "5 Mei 2025"
 *   - 'long'  → "Selasa, 5 Mei 2025"
 *   - 'full'  → "Selasa, 5 Mei 2025 pukul 14.30"
 */
export function formatDate(
  date: string | Date,
  style: 'short' | 'long' | 'full' = 'short',
): string {
  const d = typeof date === 'string' ? new Date(date) : date

  switch (style) {
    case 'short':
      return format(d, 'd MMMM yyyy', { locale: idLocale })
    case 'long':
      return format(d, 'EEEE, d MMMM yyyy', { locale: idLocale })
    case 'full':
      return format(d, "EEEE, d MMMM yyyy 'pukul' HH.mm", { locale: idLocale })
  }
}

// ─── Booking Plan Label ───────────────────────────────────────────────────────

const PLAN_LABELS: Record<BookingPlan, string> = {
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
}

/**
 * Kembalikan label Bahasa Indonesia untuk setiap BookingPlan.
 * @example getPlanLabel('weekly') → "Mingguan"
 */
export function getPlanLabel(plan: BookingPlan): string {
  return PLAN_LABELS[plan]
}

// ─── Booking Status Color ─────────────────────────────────────────────────────

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending:   'bg-amber-100  text-amber-700  border-amber-200',
  confirmed: 'bg-blue-100   text-blue-700   border-blue-200',
  active:    'bg-teal-light text-teal-dim   border-teal-DEFAULT/30',
  completed: 'bg-gray-100   text-gray-600   border-gray-200',
  cancelled: 'bg-red-100    text-red-600    border-red-200',
}

/**
 * Kembalikan string Tailwind classes untuk badge status booking.
 * Cocok dipakai langsung di `className`.
 * @example getStatusColor('active') → "bg-teal-light text-teal-dim border-teal-DEFAULT/30"
 */
export function getStatusColor(status: BookingStatus): string {
  return STATUS_COLORS[status]
}

/**
 * Kembalikan label Bahasa Indonesia untuk setiap BookingStatus.
 * @example getStatusLabel('pending') → "Menunggu"
 */
export function getStatusLabel(status: BookingStatus): string {
  const labels: Record<BookingStatus, string> = {
    pending:   'Menunggu',
    confirmed: 'Dikonfirmasi',
    active:    'Aktif',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  }
  return labels[status]
}

// ─── End Date Calculator ──────────────────────────────────────────────────────

/**
 * Hitung tanggal akhir booking berdasarkan plan dan durasi.
 *
 * @param startDate - ISO 8601 string atau Date
 * @param plan      - BookingPlan ('daily' | 'weekly' | 'monthly' | 'yearly')
 * @param duration  - Jumlah unit (misal: 2 minggu, 3 bulan, dst.)
 * @returns         ISO 8601 date string (YYYY-MM-DD)
 *
 * @example
 * calculateEndDate('2025-05-01', 'weekly', 2) → "2025-05-15"
 */
export function calculateEndDate(
  startDate: string | Date,
  plan: BookingPlan,
  duration: number,
): string {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate

  let end: Date

  switch (plan) {
    case 'daily':
      // Durasi 1 hari = hari yang sama (checkout hari berikutnya — pakai addDays(duration - 1))
      end = addDays(start, duration - 1)
      break
    case 'weekly':
      end = addWeeks(start, duration)
      end = addDays(end, -1) // inklusif: 1 minggu = 7 hari
      break
    case 'monthly':
      end = addMonths(start, duration)
      end = addDays(end, -1)
      break
    case 'yearly':
      end = addYears(start, duration)
      end = addDays(end, -1)
      break
  }

  return format(end, 'yyyy-MM-dd')
}

// ─── Discount Calculator ──────────────────────────────────────────────────────

const PLAN_DISCOUNTS: Record<BookingPlan, number> = {
  daily:   0,
  weekly:  10,
  monthly: 20,
  yearly:  40,
}

/**
 * Kembalikan persentase diskon untuk setiap plan.
 * @example calculateDiscount('yearly') → 40
 */
export function calculateDiscount(plan: BookingPlan): number {
  return PLAN_DISCOUNTS[plan]
}

/**
 * Hitung harga setelah diskon.
 *
 * @param basePrice  - Harga dasar (sebelum diskon)
 * @param plan       - BookingPlan
 * @param duration   - Jumlah unit
 * @returns Objek berisi originalPrice, discountPercent, discountAmount, finalPrice
 */
export function calculateFinalPrice(
  basePrice: number,
  plan: BookingPlan,
  duration: number,
): {
  originalPrice: number
  discountPercent: number
  discountAmount: number
  finalPrice: number
} {
  const originalPrice = basePrice * duration
  const discountPercent = calculateDiscount(plan)
  const discountAmount = Math.round(originalPrice * (discountPercent / 100))
  const finalPrice = originalPrice - discountAmount

  return { originalPrice, discountPercent, discountAmount, finalPrice }
}

// ─── Slugify ──────────────────────────────────────────────────────────────────

/**
 * Ubah string menjadi URL slug.
 * Mendukung karakter Latin, aksara umum, dan karakter Indonesia.
 *
 * @example slugify("Kantor Privat - Jakarta Selatan!") → "kantor-privat-jakarta-selatan"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    // Ganti karakter aksen / diakritik ke base Latin
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Ganti spasi dan karakter pemisah umum dengan '-'
    .replace(/[\s_/]+/g, '-')
    // Hapus semua karakter selain alfanumerik dan '-'
    .replace(/[^a-z0-9-]/g, '')
    // Hapus '-' berulang
    .replace(/-{2,}/g, '-')
    // Hapus '-' di awal / akhir
    .replace(/^-+|-+$/g, '')
}

// ─── Workspace Type Label ─────────────────────────────────────────────────────


const WORKSPACE_TYPE_LABELS: Record<WorkspaceType, string> = {
  meeting_room:   'Ruang Meeting',
  private_office: 'Kantor Privat',
  coworking:      'Coworking',
  event_space:    'Ruang Event',
}

/**
 * Kembalikan label Bahasa Indonesia untuk tipe workspace.
 */
export function getWorkspaceTypeLabel(type: WorkspaceType): string {
  return WORKSPACE_TYPE_LABELS[type]
}

// ─── Misc Helpers ─────────────────────────────────────────────────────────────

/**
 * Truncate string ke panjang maksimum dengan ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}

/**
 * Kembalikan initial dari nama (maks 2 karakter) untuk Avatar fallback.
 * @example getInitials("Budi Santoso") → "BS"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/**
 * Cek apakah string adalah URL valid.
 */
export function isValidUrl(str: string): boolean {
  try {
    new URL(str)
    return true
  } catch {
    return false
  }
}

export const INDONESIAN_CITIES = [
  'Jakarta',
  'Surabaya',
  'Bandung',
  'Medan',
  'Semarang',
  'Yogyakarta',
  'Denpasar',
  'Makassar',
];

export const ALL_FACILITIES = [
  'WiFi',
  'Proyektor',
  'Papan Tulis',
  'AC',
  'CCTV',
  'Kopi/Teh',
  'Loker',
  'Printer',
  'Snack',
];

export const TYPE_LABEL: Record<string, string> = {
  meeting_room: 'Ruang Meeting',
  private_office: 'Kantor Privat',
  coworking: 'Coworking',
  event_space: 'Ruang Event',
};

export const PLAN_LABEL: Record<string, string> = {
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
};

export function savingsPercent(basePrice: number, periodPrice: number, days: number): number {
  if (basePrice <= 0 || periodPrice <= 0 || days <= 0) return 0;
  const originalCost = basePrice * days;
  if (periodPrice >= originalCost) return 0;
  return Math.round(((originalCost - periodPrice) / originalCost) * 100);
}

export function generateSlug(name: string): string {
  return slugify(name);
}