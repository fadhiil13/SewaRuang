'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { format, addDays, addWeeks, addMonths, addYears } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import {
  CalendarDays,
  CreditCard,
  ChevronDown,
  Loader2,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useCreateBooking } from '@/hooks/useBooking';
import { useAvailability } from '@/hooks/useAvailability';
import { useAuthStore } from '@/stores/AuthStore';
import type { Workspace, BookingPlan } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

function computeEndDate(start: Date, plan: BookingPlan, duration: number): Date {
  switch (plan) {
    case 'daily': return addDays(start, duration);
    case 'weekly': return addWeeks(start, duration);
    case 'monthly': return addMonths(start, duration);
    case 'yearly': return addYears(start, duration);
  }
}

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Transfer Bank' },
  { value: 'virtual_account', label: 'Virtual Account' },
  { value: 'e_wallet', label: 'E-Wallet (GoPay/OVO)' },
];

const PLAN_CONFIG: Record<
  BookingPlan,
  { label: string; unit: string; unitPlural: string; discount?: number }
> = {
  daily: { label: 'Harian', unit: 'hari', unitPlural: 'hari' },
  weekly: { label: 'Mingguan', unit: 'minggu', unitPlural: 'minggu' },
  monthly: { label: 'Bulanan', unit: 'bulan', unitPlural: 'bulan', discount: 20 },
  yearly: { label: 'Tahunan', unit: 'tahun', unitPlural: 'tahun', discount: 40 },
};

// ─── Plan Tab Content ──────────────────────────────────────────────────────────

interface PlanTabProps {
  plan: BookingPlan;
  workspace: Workspace;
  startDate: Date | undefined;
  duration: number;
  calOpen: boolean;
  paymentMethod: string;
  unavailableDates: string[];
  onStartDateChange: (d: Date | undefined) => void;
  onDurationChange: (n: number) => void;
  onCalOpenChange: (open: boolean) => void;
  onPaymentMethodChange: (v: string) => void;
  onBook: () => void;
  isPending: boolean;
  isLoggedIn: boolean;
}

function PlanTabContent({
  plan,
  workspace,
  startDate,
  duration,
  calOpen,
  paymentMethod,
  unavailableDates,
  onStartDateChange,
  onDurationChange,
  onCalOpenChange,
  onPaymentMethodChange,
  onBook,
  isPending,
  isLoggedIn,
}: PlanTabProps) {
  const config = PLAN_CONFIG[plan];
  const unitPrice = workspace.pricing[plan];
  const subtotal = unitPrice * duration;

  // Harga normal sebelum diskon (untuk tampilan coret)
  const normalPrice = plan === 'monthly'
    ? workspace.pricing.daily * 30 * duration
    : plan === 'yearly'
    ? workspace.pricing.daily * 365 * duration
    : null;

  const endDate = startDate ? computeEndDate(startDate, plan, duration) : undefined;

  // Convert unavailable dates string[] to Date[]
  const disabledDates = unavailableDates.map((d) => new Date(d));

  return (
    <div className="space-y-4 pt-2">
      {/* Unit price */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold text-slate-900">
            {formatRupiah(unitPrice)}
          </p>
          <p className="text-xs text-slate-400">per {config.unit}</p>
        </div>
        {config.discount && (
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700">
            <Tag size={11} />
            Hemat {config.discount}%
          </span>
        )}
      </div>

      {/* Duration input */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Durasi
        </label>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDurationChange(Math.max(1, duration - 1))}
            className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors font-bold"
          >
            −
          </button>
          <div className="flex-1 text-center font-semibold text-slate-800">
            {duration} {config.unitPlural}
          </div>
          <button
            onClick={() => onDurationChange(duration + 1)}
            className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors font-bold"
          >
            +
          </button>
        </div>
      </div>

      {/* Date picker */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Tanggal Mulai
        </label>
        <Popover open={calOpen} onOpenChange={onCalOpenChange}>
          <PopoverTrigger asChild>
            <button className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-left hover:border-teal-400 transition-colors">
              <div className="flex items-center gap-2">
                <CalendarDays size={15} className="text-slate-400" />
                {startDate ? (
                  <span className="text-slate-800 font-medium">
                    {format(startDate, 'd MMMM yyyy', { locale: localeId })}
                  </span>
                ) : (
                  <span className="text-slate-400">Pilih tanggal...</span>
                )}
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <DayPicker
              mode="single"
              selected={startDate}
              onSelect={(d) => {
                onStartDateChange(d);
                onCalOpenChange(false);
              }}
              disabled={[{ before: new Date() }, ...disabledDates]}
              locale={localeId}
              className="p-3"
            />
          </PopoverContent>
        </Popover>

        {endDate && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 pl-1">
            <span>s/d</span>
            <span className="font-medium text-slate-700">
              {format(endDate, 'd MMMM yyyy', { locale: localeId })}
            </span>
          </div>
        )}
      </div>

      {/* Payment method */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Metode Pembayaran
        </label>
        <Select value={paymentMethod} onValueChange={onPaymentMethodChange}>
          <SelectTrigger className="rounded-xl border-slate-300 text-sm h-10">
            <CreditCard size={14} className="text-slate-400 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_METHODS.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price breakdown */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>
            {formatRupiah(unitPrice)} × {duration} {config.unitPlural}
          </span>
          {normalPrice ? (
            <div className="text-right">
              <span className="line-through text-slate-400 text-xs mr-1">
                {formatRupiah(normalPrice)}
              </span>
              <span className="font-medium text-slate-800">
                {formatRupiah(subtotal)}
              </span>
            </div>
          ) : (
            <span className="font-medium text-slate-800">
              {formatRupiah(subtotal)}
            </span>
          )}
        </div>
        <div className="flex justify-between text-slate-500">
          <span>Biaya layanan (5%)</span>
          <span>{formatRupiah(Math.round(subtotal * 0.05))}</span>
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
          <span>Total</span>
          <span className="text-teal-700">
            {formatRupiah(subtotal + Math.round(subtotal * 0.05))}
          </span>
        </div>
      </div>

      {/* CTA Button */}
      {isLoggedIn ? (
        <Button
          onClick={onBook}
          disabled={isPending || !startDate}
          className="w-full h-11 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
        >
          {isPending ? (
            <>
              <Loader2 size={15} className="mr-2 animate-spin" />
              Memproses...
            </>
          ) : (
            'Lanjut ke Pembayaran'
          )}
        </Button>
      ) : (
        <Button
          onClick={() => window.location.href = '/login'}
          className="w-full h-11 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm"
        >
          Login untuk Memesan
        </Button>
      )}
    </div>
  );
}

// ─── Main BookingPanel ─────────────────────────────────────────────────────────

interface Props {
  workspace: Workspace;
}

export default function BookingPanel({ workspace }: Props) {
  const router = useRouter();
  const { mutateAsync: createBooking, isPending } = useCreateBooking();

  // Auth state dari Zustand
  const isLoggedIn = useAuthStore((s) => !!s.token);

  const [activePlan, setActivePlan] = useState<BookingPlan>('daily');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [duration, setDuration] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [calOpen, setCalOpen] = useState(false);

  // Current month for availability
  const currentMonth = format(new Date(), 'yyyy-MM');
  const { data: unavailableDates = [] } = useAvailability(
    workspace.id,
    currentMonth
  );

  // Reset duration ke 1 saat ganti plan
  function handlePlanChange(plan: string) {
    setActivePlan(plan as BookingPlan);
    setDuration(1);
    setStartDate(undefined);
  }

  const endDate = useMemo(
    () => (startDate ? computeEndDate(startDate, activePlan, duration) : undefined),
    [startDate, activePlan, duration]
  );

  async function handleBook() {
    if (!startDate || !endDate) {
      toast.error('Pilih tanggal mulai terlebih dahulu.');
      return;
    }
    try {
      const booking = await createBooking({
        workspaceId: workspace.id,
        plan: activePlan,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
        paymentMethod,
      });
      toast.success('Booking berhasil dibuat!');
      router.push(`/dashboard/bookings/${booking.id}`);
    } catch {
      toast.error('Gagal membuat booking. Silakan coba lagi.');
    }
  }

  const sharedProps = {
    workspace,
    startDate,
    duration,
    calOpen,
    paymentMethod,
    unavailableDates,
    onStartDateChange: setStartDate,
    onDurationChange: setDuration,
    onCalOpenChange: setCalOpen,
    onPaymentMethodChange: setPaymentMethod,
    onBook: handleBook,
    isPending,
    isLoggedIn,
  };

  return (
    <div className="border border-slate-200 rounded-2xl bg-white p-5 space-y-4 sticky top-24 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Pesan Sekarang</h2>
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
          <ShieldCheck size={13} />
          Terjamin aman
        </div>
      </div>

      {/* Plan tabs */}
      <Tabs value={activePlan} onValueChange={handlePlanChange}>
        <TabsList className="grid grid-cols-4 w-full rounded-xl h-auto p-1 bg-slate-100">
          {(Object.keys(PLAN_CONFIG) as BookingPlan[]).map((plan) => (
            <TabsTrigger
              key={plan}
              value={plan}
              className={cn(
                'rounded-lg text-xs font-semibold py-2 transition-all relative',
                'data-[state=active]:bg-white data-[state=active]:text-teal-700 data-[state=active]:shadow-sm'
              )}
            >
              {PLAN_CONFIG[plan].label}
              {PLAN_CONFIG[plan].discount && (
                <span className="absolute -top-1.5 -right-1 text-[9px] font-bold bg-emerald-500 text-white px-1 rounded-full">
                  -{PLAN_CONFIG[plan].discount}%
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {(Object.keys(PLAN_CONFIG) as BookingPlan[]).map((plan) => (
          <TabsContent key={plan} value={plan}>
            <PlanTabContent plan={plan} {...sharedProps} />
          </TabsContent>
        ))}
      </Tabs>

      <p className="text-center text-xs text-slate-400">
        Pembatalan gratis hingga 24 jam sebelum mulai
      </p>
    </div>
  );
}