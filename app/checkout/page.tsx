'use client';

import React, { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

import useCheckoutStore from '@/stores/checkoutStore';

// ─── helpers lokal (tidak ada di store kamu) ──────────────────────────────────
function getPlanLabel(plan: string): string {
  const map: Record<string, string> = {
    daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan', yearly: 'Tahunan',
  };
  return map[plan] ?? plan;
}

function getPlanUnit(plan: string): string {
  const map: Record<string, string> = {
    daily: 'hari', weekly: 'minggu', monthly: 'bulan', yearly: 'tahun',
  };
  return map[plan] ?? plan;
}

function getPlanDiscountPercent(plan: string): number {
  const map: Record<string, number> = {
    daily: 0, weekly: 5, monthly: 15, yearly: 25,
  };
  return map[plan] ?? 0;
}

/** Guard: checkout dianggap ready jika workspace + plan + tanggal terisi */
function selectCheckoutIsReady(s: ReturnType<typeof useCheckoutStore.getState>): boolean {
  return !!s.workspace && !!s.plan && !!s.startDate && !!s.endDate;
}

import { useCreateBooking } from '@/hooks/useCreateBooking';

import {
  step1Schema, Step1FormValues,
  step2Schema, Step2FormValues,
  BANK_OPTIONS, BANK_INFO, BankOption,
} from '@/lib/checkoutSchemas';

import type { CreateBookingResponse } from '@/hooks/useCreateBooking';

// ---------------------------------------------------------------------------
// Placeholder: ganti dengan Zustand auth store kamu
// ---------------------------------------------------------------------------
function useAuthStore() {
  return {
    user: null as { id: string; name: string; email: string; phone?: string } | null,
    isAuthenticated: false,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}

function formatTanggal(iso: string | null) {
  if (!iso) return '-';
  return format(new Date(iso), 'dd MMMM yyyy', { locale: idLocale });
}

// ---------------------------------------------------------------------------
// Step Indicator
// ---------------------------------------------------------------------------
const STEPS = [
  { id: 1, label: 'Detail Pemesanan' },
  { id: 2, label: 'Pembayaran' },
  { id: 3, label: 'Konfirmasi' },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <nav aria-label="Langkah checkout" className="w-full">
      <ol className="flex items-center justify-center gap-0">
        {STEPS.map((step, idx) => {
          const done = current > step.id;
          const active = current === step.id;
          return (
            <React.Fragment key={step.id}>
              <li className="flex flex-col items-center gap-1.5">
                <div
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300',
                    done  && 'bg-teal-600 border-teal-600 text-white',
                    active && 'bg-white border-teal-600 text-teal-600 ring-4 ring-teal-100',
                    !done && !active && 'bg-white border-gray-200 text-gray-400'
                  )}
                >
                  {done ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : step.id}
                </div>
                <span className={cn(
                  'text-xs font-medium hidden sm:block',
                  active ? 'text-teal-700' : done ? 'text-teal-500' : 'text-gray-400'
                )}>
                  {step.label}
                </span>
              </li>

              {idx < STEPS.length - 1 && (
                <div className={cn(
                  'flex-1 h-0.5 mx-2 mb-4 transition-colors duration-300',
                  current > step.id ? 'bg-teal-500' : 'bg-gray-200'
                )} aria-hidden="true" />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Order Summary (Sticky sidebar)
// ---------------------------------------------------------------------------
interface OrderSummaryProps {
  compact?: boolean;
}

function OrderSummary({ compact = false }: OrderSummaryProps) {
  const { workspace, plan, startDate, endDate, duration, pricePerUnit, totalPrice } = useCheckoutStore();

  if (!workspace || !plan) return null;

  const planLabel = getPlanLabel(plan);
  const unit      = getPlanUnit(plan);
  const discountPct = getPlanDiscountPercent(plan);

  // Hitung diskon dari pricePerUnit × duration vs totalPrice
  const grossPrice = pricePerUnit * duration;
  const discount   = grossPrice - totalPrice; // > 0 jika ada diskon

  const img = workspace.images?.[0] ?? '/placeholder-space.jpg';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-36 bg-gray-100 overflow-hidden">
        <img src={img} alt={workspace.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-2 left-3">
          <span className="px-2 py-0.5 rounded-full bg-teal-500 text-white text-xs font-semibold">
            {planLabel}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <h3 className="font-bold text-gray-900 leading-snug">{workspace.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{workspace.city}</p>
        </div>

        {/* Tanggal */}
        <div className="text-sm space-y-1">
          <Row label="Mulai"   value={formatTanggal(startDate)} />
          <Row label="Selesai" value={formatTanggal(endDate)} />
          <Row label="Durasi"  value={`${duration} ${unit}`} />
        </div>

        {/* Harga */}
        <div className="border-t border-gray-100 pt-3 space-y-2">
          <Row
            label={`${formatRupiah(pricePerUnit)} × ${duration} ${unit}`}
            value={formatRupiah(grossPrice)}
            className="text-sm"
          />
          {discount > 0 && (
            <Row
              label={`Diskon ${discountPct}%`}
              value={`-${formatRupiah(discount)}`}
              valueClassName="text-emerald-600 font-semibold"
              className="text-sm"
            />
          )}
          <div className="flex items-center justify-between border-t border-gray-100 pt-2 mt-1">
            <span className="text-sm font-bold text-gray-700">Total</span>
            <span className="text-lg font-extrabold text-teal-600">{formatRupiah(totalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  label, value, className, valueClassName,
}: {
  label: string; value: string; className?: string; valueClassName?: string;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-2', className)}>
      <span className="text-gray-500">{label}</span>
      <span className={cn('text-gray-800 font-medium text-right', valueClassName)}>{value}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// STEP 1: Detail Pemesanan
// ---------------------------------------------------------------------------
interface Step1Props {
  onNext: (data: Step1FormValues) => void;
}

function Step1Form({ onNext }: Step1Props) {
  const { user } = useAuthStore();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      bookerName: user?.name ?? '',
      bookerEmail: user?.email ?? '',
      bookerPhone: user?.phone ?? '',
      notes: '',
      agreeToTerms: false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900">Data Pemesan</h2>

      {/* Nama lengkap */}
      <Field label="Nama Lengkap" required error={errors.bookerName?.message}>
        <input
          {...register('bookerName')}
          type="text"
          placeholder="Masukkan nama lengkap"
          className={inputCls(!!errors.bookerName)}
          aria-required="true"
        />
      </Field>

      {/* Email */}
      <Field label="Alamat Email" error={errors.bookerEmail?.message}
        hint="Email tidak dapat diubah karena terhubung dengan akun Anda">
        <input
          {...register('bookerEmail')}
          type="email"
          readOnly
          className={cn(inputCls(false), 'bg-gray-50 cursor-not-allowed text-gray-500')}
          aria-readonly="true"
        />
      </Field>

      {/* Telepon */}
      <Field label="Nomor Telepon" required error={errors.bookerPhone?.message}>
        <input
          {...register('bookerPhone')}
          type="tel"
          placeholder="Contoh: 081234567890"
          className={inputCls(!!errors.bookerPhone)}
          aria-required="true"
        />
      </Field>

      {/* Catatan */}
      <Field label="Catatan untuk Pengelola" error={errors.notes?.message}>
        <textarea
          {...register('notes')}
          rows={3}
          placeholder="Misal: butuh akses early morning, kebutuhan khusus, dll."
          className={cn(inputCls(!!errors.notes), 'resize-none')}
        />
      </Field>

      {/* Terms */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            {...register('agreeToTerms')}
            type="checkbox"
            className="mt-0.5 w-4 h-4 accent-teal-600 rounded cursor-pointer flex-shrink-0"
          />
          <span className="text-sm text-gray-600 leading-relaxed">
            Saya menyetujui{' '}
            <Link href="/terms" target="_blank" className="text-teal-600 hover:underline font-medium">
              syarat &amp; ketentuan
            </Link>{' '}
            dan{' '}
            <Link href="/privacy-policy" target="_blank" className="text-teal-600 hover:underline font-medium">
              kebijakan privasi
            </Link>{' '}
            WorkSpace.id.
          </span>
        </label>
        {errors.agreeToTerms && (
          <p className="mt-1.5 text-xs text-red-500 ml-7">{errors.agreeToTerms.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-sm transition-all duration-150 disabled:opacity-60 flex items-center justify-center gap-2 shadow-sm shadow-teal-200"
      >
        Lanjut ke Pembayaran
        <ArrowRight />
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// STEP 2: Pembayaran
// ---------------------------------------------------------------------------
interface Step2Props {
  step1Data: Step1FormValues;
  onBack: () => void;
  onSuccess: (booking: CreateBookingResponse) => void;
}

function Step2Form({ step1Data, onBack, onSuccess }: Step2Props) {
  const { workspace, plan, startDate, endDate, totalPrice } = useCheckoutStore();
  const { mutateAsync, isPending } = useCreateBooking();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedBank, setSelectedBank] = useState<BankOption | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      paymentMethod: 'bank_transfer',
      transferDate: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const bankName = watch('bankName');

  // Handle file pick
  const handleFilePick = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar', { description: 'Maksimal 2 MB' });
      return;
    }
    setValue('paymentProof', file, { shouldValidate: true });
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, [setValue]);

  const onSubmit = async (formData: Step2FormValues) => {
    if (!workspace || !plan || !startDate || !endDate) {
      toast.error('Data checkout tidak lengkap. Silakan ulangi dari awal.');
      return;
    }

    try {
      const result = await mutateAsync({
        workspaceId: workspace.id,
        plan,
        startDate,
        endDate,
        totalPrice,
        paymentMethod: 'bank_transfer',
        bankName: formData.bankName,
        paymentProof: formData.paymentProof,
        transferDate: formData.transferDate,
        notes: step1Data.notes ?? '',
        bookerName: step1Data.bookerName,
        bookerPhone: step1Data.bookerPhone,
      });
      onSuccess(result);
    } catch {
      // Error sudah ditangani di hook
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          aria-label="Kembali ke detail pemesanan">
          <ChevronLeft />
        </button>
        <h2 className="text-xl font-bold text-gray-900">Metode Pembayaran</h2>
      </div>

      {/* Radio: Transfer Bank */}
      <div className="border-2 border-teal-500 rounded-2xl p-4 bg-teal-50/30">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            {...register('paymentMethod')}
            type="radio"
            value="bank_transfer"
            className="w-4 h-4 accent-teal-600"
            defaultChecked
          />
          <div>
            <p className="font-semibold text-gray-800 text-sm">Transfer Bank Manual</p>
            <p className="text-xs text-gray-500">BCA, BNI, Mandiri, BRI</p>
          </div>
        </label>
      </div>

      {/* Dompet digital — segera hadir */}
      <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 opacity-60 cursor-not-allowed">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <input type="radio" disabled className="w-4 h-4" />
            <div>
              <p className="font-semibold text-gray-500 text-sm">Dompet Digital</p>
              <p className="text-xs text-gray-400">GoPay, OVO, Dana, ShopeePay</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
            Segera Hadir
          </span>
        </div>
      </div>

      {/* Pilih Bank */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Pilih Bank Tujuan Transfer</p>
        <div className="grid grid-cols-2 gap-2.5">
          {BANK_OPTIONS.map((bank) => {
            const info = BANK_INFO[bank];
            const selected = bankName === bank;
            return (
              <label
                key={bank}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-150',
                  selected
                    ? 'border-teal-500 bg-teal-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                )}
              >
                <input
                  {...register('bankName')}
                  type="radio"
                  value={bank}
                  className="sr-only"
                  onChange={() => {
                    setValue('bankName', bank, { shouldValidate: true });
                    setSelectedBank(bank);
                  }}
                />
                <span className="text-xl">{info.logo}</span>
                <div>
                  <p className="text-xs font-bold text-gray-800 uppercase">{bank}</p>
                  <p className="text-[10px] text-gray-500 leading-tight">{info.name}</p>
                </div>
                {selected && (
                  <div className="ml-auto w-4 h-4 rounded-full bg-teal-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </label>
            );
          })}
        </div>
        {errors.bankName && (
          <p className="mt-1.5 text-xs text-red-500">{errors.bankName.message}</p>
        )}
      </div>

      {/* Info rekening bank terpilih */}
      {bankName && BANK_INFO[bankName] && (
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-2.5 animate-in slide-in-from-top-2 duration-200">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Informasi Rekening</p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Bank</span>
            <span className="text-sm font-bold text-gray-900">{BANK_INFO[bankName].name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Nomor Rekening</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900 font-mono tracking-wider">
                {BANK_INFO[bankName].accountNumber}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(BANK_INFO[bankName].accountNumber.replace(/\s/g, ''));
                  toast.success('Nomor rekening disalin!');
                }}
                className="p-1 rounded hover:bg-gray-200 transition-colors"
                aria-label="Salin nomor rekening"
              >
                <CopyIcon />
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Atas Nama</span>
            <span className="text-sm font-bold text-gray-900">{BANK_INFO[bankName].accountHolder}</span>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 pt-2">
            <span className="text-sm text-gray-600">Jumlah Transfer</span>
            <span className="text-base font-extrabold text-teal-600">{formatRupiah(totalPrice)}</span>
          </div>
        </div>
      )}

      {/* Upload bukti transfer */}
      <Field label="Upload Bukti Transfer" required error={errors.paymentProof?.message}>
        <div
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Upload bukti transfer"
          className={cn(
            'relative border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150 min-h-[120px] flex items-center justify-center overflow-hidden',
            errors.paymentProof
              ? 'border-red-300 bg-red-50'
              : 'border-gray-200 hover:border-teal-400 bg-gray-50 hover:bg-teal-50/20'
          )}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Preview bukti transfer" className="max-h-48 object-contain rounded-lg p-2" />
          ) : (
            <div className="text-center py-6 px-4">
              <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                <UploadIcon />
              </div>
              <p className="text-sm text-gray-600 font-medium">Klik untuk unggah bukti transfer</p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — maks. 2 MB</p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="sr-only"
          onChange={handleFilePick}
          aria-hidden="true"
        />
        {previewUrl && (
          <button
            type="button"
            onClick={() => { setPreviewUrl(null); setValue('paymentProof', undefined as unknown as File); if (fileInputRef.current) fileInputRef.current.value = ''; }}
            className="text-xs text-red-500 hover:text-red-700 mt-1 underline"
          >
            Hapus & ganti foto
          </button>
        )}
      </Field>

      {/* Tanggal transfer */}
      <Field label="Tanggal Transfer" required error={errors.transferDate?.message}>
        <input
          {...register('transferDate')}
          type="date"
          max={format(new Date(), 'yyyy-MM-dd')}
          className={inputCls(!!errors.transferDate)}
        />
      </Field>

      {/* Notes */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-1.5">
        <div className="flex items-start gap-2">
          <span className="text-amber-500 flex-shrink-0 mt-0.5" aria-hidden>⚠️</span>
          <div className="space-y-1">
            <p className="text-xs text-amber-800 font-semibold">Perhatian</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Booking akan dikonfirmasi setelah admin memverifikasi pembayaran Anda (maks. 1×24 jam kerja).
            </p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Simpan bukti transfer sampai mendapat konfirmasi dari kami.
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-sm transition-all duration-150 disabled:opacity-60 flex items-center justify-center gap-2 shadow-sm shadow-teal-200"
      >
        {isPending ? (
          <>
            <SpinnerIcon />
            Mengirim Pemesanan…
          </>
        ) : (
          <>
            Kirim Pembayaran
            <ArrowRight />
          </>
        )}
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// STEP 3: Konfirmasi
// ---------------------------------------------------------------------------
interface Step3Props {
  booking: CreateBookingResponse;
}

function Step3Confirm({ booking }: Step3Props) {
  const { workspace, plan, startDate, endDate, totalPrice } = useCheckoutStore();
  const planLabel = plan ? getPlanLabel(plan) : '';

  const bookingCode = `#WS-${booking.id.slice(-8).toUpperCase()}`;

  return (
    <div className="text-center space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Animated checkmark */}
      <div className="flex justify-center">
        <div className="relative w-20 h-20">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center animate-[ping_1s_ease-in-out_1]" aria-hidden />
          <div className="absolute inset-0 w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-200">
            <svg className="w-10 h-10 text-white animate-[checkmark_0.4s_ease-in-out_0.3s_both]"
              fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"
              style={{ strokeDasharray: 40, strokeDashoffset: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Pemesanan Berhasil Dikirim!</h2>
        <p className="text-gray-500 mt-1.5 text-sm">
          Terima kasih telah memesan di WorkSpace.id 🎉
        </p>
      </div>

      {/* Booking info card */}
      <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5 text-left space-y-3 max-w-sm mx-auto">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Kode Booking</span>
          <span className="text-sm font-bold text-gray-900 font-mono">{bookingCode}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Status</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" aria-hidden />
            Menunggu Verifikasi
          </span>
        </div>
        {workspace && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Space</span>
            <span className="text-sm font-semibold text-gray-800 text-right max-w-[180px] truncate">{workspace.name}</span>
          </div>
        )}
        {plan && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Paket</span>
            <span className="text-sm font-semibold text-gray-800">{planLabel}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Periode</span>
          <span className="text-sm font-semibold text-gray-800 text-right">
            {formatTanggal(startDate)} – {formatTanggal(endDate)}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-gray-200 pt-3">
          <span className="text-sm font-bold text-gray-700">Total Dibayar</span>
          <span className="text-base font-extrabold text-teal-600">{formatRupiah(totalPrice)}</span>
        </div>
      </div>

      <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
        Kami akan mengirim notifikasi ke email Anda setelah pembayaran terverifikasi (maks. 1×24 jam).
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href={`/dashboard/bookings/${booking.id}`}
          className="flex-1 max-w-[200px] mx-auto sm:mx-0 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition-colors text-center"
        >
          Lihat Invoice
        </Link>
        <Link
          href="/"
          className="flex-1 max-w-[200px] mx-auto sm:mx-0 py-3 rounded-xl border-2 border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-sm transition-colors text-center"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Field wrapper
// ---------------------------------------------------------------------------
interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, required, error, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    'w-full px-3.5 py-2.5 rounded-xl border text-sm text-gray-900 placeholder-gray-400 transition-all duration-150 focus:outline-none focus:ring-2',
    hasError
      ? 'border-red-300 focus:ring-red-200 bg-red-50'
      : 'border-gray-200 focus:ring-teal-200 focus:border-teal-400 bg-white'
  );
}

// ---------------------------------------------------------------------------
// Micro icons
// ---------------------------------------------------------------------------
function ArrowRight() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Empty state — checkout data tidak ditemukan
// ---------------------------------------------------------------------------
function EmptyCheckout() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-sm space-y-4">
        <div className="text-5xl">🏢</div>
        <h2 className="text-xl font-bold text-gray-900">Tidak ada data pemesanan</h2>
        <p className="text-gray-500 text-sm">
          Silakan pilih workspace terlebih dahulu dari halaman pencarian.
        </p>
        <Link
          href="/spaces"
          className="inline-block mt-2 px-6 py-3 rounded-xl bg-teal-600 text-white font-bold text-sm hover:bg-teal-700 transition-colors"
        >
          Cari Space
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PAGE
// ---------------------------------------------------------------------------
export default function CheckoutPage() {
  const checkoutReady = useCheckoutStore(selectCheckoutIsReady);
  const clearCheckout = useCheckoutStore((s) => s.clearCheckout);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [step1Data, setStep1Data] = useState<Step1FormValues | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<CreateBookingResponse | null>(null);

  const handleStep1Next = useCallback((data: Step1FormValues) => {
    setStep1Data(data);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStep2Success = useCallback((booking: CreateBookingResponse) => {
    setConfirmedBooking(booking);
    setStep(3);
    clearCheckout();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearCheckout]);

  const handleBack = useCallback(() => {
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!checkoutReady && step !== 3) {
    return <EmptyCheckout />;
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="flex items-center gap-0.5" aria-label="WorkSpace.id">
              <span className="text-lg font-extrabold text-gray-900">WorkSpace</span>
              <span className="text-lg font-extrabold text-teal-500">.id</span>
            </Link>
            <span className="text-sm text-gray-500 hidden sm:block">Checkout Aman 🔒</span>
          </div>
          <StepIndicator current={step} />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {step === 3 && confirmedBooking ? (
          <div className="max-w-lg mx-auto">
            <Step3Confirm booking={confirmedBooking} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            {/* Form — kiri (3 kolom) */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              {step === 1 && (
                <Step1Form onNext={handleStep1Next} />
              )}
              {step === 2 && step1Data && (
                <Step2Form
                  step1Data={step1Data}
                  onBack={handleBack}
                  onSuccess={handleStep2Success}
                />
              )}
            </div>

            {/* Order summary — kanan (2 kolom), sticky */}
            <div className="lg:col-span-2 lg:sticky lg:top-[130px]">
              <OrderSummary />
              <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                <span>🔒</span> Transaksi aman &amp; terenkripsi
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}