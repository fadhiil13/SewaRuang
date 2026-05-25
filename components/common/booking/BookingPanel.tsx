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
import { cn } from '@/lib/utils';
import { useCreateBooking } from '@/hooks/useBooking';
import type { Workspace, BookingPlan } from '@/types';

const PLANS: { value: BookingPlan; label: string; unit: string }[] = [
  { value: 'daily', label: 'Harian', unit: 'hari' },
  { value: 'weekly', label: 'Mingguan', unit: 'minggu' },
  { value: 'monthly', label: 'Bulanan', unit: 'bulan' },
  { value: 'yearly', label: 'Tahunan', unit: 'tahun' },
];

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Transfer Bank' },
  { value: 'virtual_account', label: 'Virtual Account' },
  { value: 'e_wallet', label: 'E-Wallet (GoPay/OVO)' },
];

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

function computeEndDate(start: Date, plan: BookingPlan): Date {
  switch (plan) {
    case 'daily': return addDays(start, 1);
    case 'weekly': return addWeeks(start, 1);
    case 'monthly': return addMonths(start, 1);
    case 'yearly': return addYears(start, 1);
  }
}

interface Props {
  workspace: Workspace;
}

export default function BookingPanel({ workspace }: Props) {
  const router = useRouter();
  const { mutateAsync: createBooking, isPending } = useCreateBooking();

  const [plan, setPlan] = useState<BookingPlan>('daily');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [calOpen, setCalOpen] = useState(false);

  const endDate = useMemo(
    () => (startDate ? computeEndDate(startDate, plan) : undefined),
    [startDate, plan]
  );

  const price = workspace.pricing[plan];
  const serviceFee = Math.round(price * 0.05);
  const total = price + serviceFee;

  async function handleBook() {
    if (!startDate || !endDate) {
      toast.error('Pilih tanggal mulai terlebih dahulu.');
      return;
    }
    try {
      const booking = await createBooking({
        workspaceId: workspace.id,
        plan,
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

  return (
    <div className="border border-slate-200 rounded-2xl bg-white p-5 space-y-5 sticky top-24 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Pilih Paket</h2>
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
          <ShieldCheck size={13} />
          Terjamin aman
        </div>
      </div>

      {/* Plan selector */}
      <div className="grid grid-cols-2 gap-2.5">
        {PLANS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPlan(p.value)}
            className={cn(
              'rounded-xl border-2 p-3 text-left transition-all duration-150',
              plan === p.value
                ? 'border-teal-600 bg-teal-50'
                : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <p className={cn(
              'text-xs font-semibold uppercase tracking-wide',
              plan === p.value ? 'text-teal-700' : 'text-slate-400'
            )}>
              {p.label}
            </p>
            <p className={cn(
              'text-sm font-bold mt-0.5',
              plan === p.value ? 'text-teal-800' : 'text-slate-700'
            )}>
              {formatRupiah(workspace.pricing[p.value])}
            </p>
          </button>
        ))}
      </div>

      {/* Date picker */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Tanggal Mulai
        </label>
        <Popover open={calOpen} onOpenChange={setCalOpen}>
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
                setStartDate(d);
                setCalOpen(false);
              }}
              disabled={{ before: new Date() }}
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
            <span className="text-slate-400">
              (1 {PLANS.find((p) => p.value === plan)?.unit})
            </span>
          </div>
        )}
      </div>

      {/* Payment method */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Metode Pembayaran
        </label>
        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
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
          <span>Harga <span className="capitalize">{PLANS.find((p) => p.value === plan)?.label}</span></span>
          <span className="font-medium text-slate-800">{formatRupiah(price)}</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>Biaya layanan (5%)</span>
          <span>{formatRupiah(serviceFee)}</span>
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
          <span>Total</span>
          <span className="text-teal-700">{formatRupiah(total)}</span>
        </div>
      </div>

      <Button
        onClick={handleBook}
        disabled={isPending || !startDate}
        className="w-full h-11 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
      >
        {isPending ? (
          <>
            <Loader2 size={15} className="mr-2 animate-spin" />
            Memproses...
          </>
        ) : (
          'Pesan Sekarang'
        )}
      </Button>

      <p className="text-center text-xs text-slate-400">
        Pembatalan gratis hingga 24 jam sebelum mulai
      </p>
    </div>
  );
}