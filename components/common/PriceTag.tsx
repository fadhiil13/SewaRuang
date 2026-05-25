import { cn } from '@/lib/utils';
import type { BookingPlan } from '@/types';

interface PriceTagProps {
  amount: number;
  plan?: BookingPlan;
  size?: 'sm' | 'md' | 'lg';
  showPlan?: boolean;
  className?: string;
}

const PLAN_LABELS: Record<BookingPlan, string> = {
  daily: '/hari',
  weekly: '/minggu',
  monthly: '/bulan',
  yearly: '/tahun',
};

const SIZE_CLASSES = {
  sm: { price: 'text-sm font-semibold', suffix: 'text-xs' },
  md: { price: 'text-lg font-bold', suffix: 'text-sm' },
  lg: { price: 'text-2xl font-bold', suffix: 'text-base' },
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PriceTag({
  amount,
  plan,
  size = 'md',
  showPlan = false,
  className,
}: PriceTagProps) {
  const sizeClass = SIZE_CLASSES[size];
  const planLabel = plan && showPlan ? PLAN_LABELS[plan] : null;

  return (
    <span
      className={cn('inline-flex items-baseline gap-0.5', className)}
      aria-label={`Harga: ${formatRupiah(amount)}${planLabel ?? ''}`}
    >
      <span className={cn('text-teal-600', sizeClass.price)}>
        {formatRupiah(amount)}
      </span>
      {planLabel && (
        <span className={cn('text-slate-400 font-normal', sizeClass.suffix)}>
          {planLabel}
        </span>
      )}
    </span>
  );
}