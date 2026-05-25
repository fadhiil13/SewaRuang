'use client';

import { cn } from '@/lib/utils';
import type { BookingPlan } from '@/types';

interface PricingPlan {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}

interface PricingTabsProps {
  pricing: PricingPlan;
  onSelectPlan: (plan: BookingPlan, price: number) => void;
  selectedPlan?: BookingPlan;
  className?: string;
}

const TABS: { plan: BookingPlan; label: string; periodLabel: string }[] = [
  { plan: 'daily', label: 'Harian', periodLabel: '/hari' },
  { plan: 'weekly', label: 'Mingguan', periodLabel: '/minggu' },
  { plan: 'monthly', label: 'Bulanan', periodLabel: '/bulan' },
  { plan: 'yearly', label: 'Tahunan', periodLabel: '/tahun' },
];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getSavingPercent(base: number, plan: number, days: number): number {
  const baseTotal = base * days;
  return Math.round(((baseTotal - plan) / baseTotal) * 100);
}

function getSavings(pricing: PricingPlan, plan: BookingPlan): number | null {
  if (plan === 'daily') return null;
  const map: Record<BookingPlan, { days: number } | null> = {
    daily: null,
    weekly: { days: 7 },
    monthly: { days: 30 },
    yearly: { days: 365 },
  };
  const info = map[plan];
  if (!info) return null;
  const saving = getSavingPercent(pricing.daily, pricing[plan], info.days);
  return saving > 0 ? saving : null;
}

export default function PricingTabs({
  pricing,
  onSelectPlan,
  selectedPlan = 'daily',
  className,
}: PricingTabsProps) {
  return (
    <div className={cn('space-y-3', className)} role="group" aria-label="Pilih paket harga">
      {/* Tab Headers */}
      <div
        className="flex rounded-xl bg-slate-100 p-1 gap-1"
        role="tablist"
        aria-label="Pilihan durasi booking"
      >
        {TABS.map(({ plan, label }) => (
          <button
            key={plan}
            role="tab"
            aria-selected={selectedPlan === plan}
            aria-controls={`panel-${plan}`}
            id={`tab-${plan}`}
            onClick={() => onSelectPlan(plan, pricing[plan])}
            className={cn(
              'flex-1 text-xs sm:text-sm font-medium py-2 px-1 rounded-lg transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1',
              selectedPlan === plan
                ? 'bg-white text-teal-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {TABS.map(({ plan, label, periodLabel }) => {
        const savingPercent = getSavings(pricing, plan);
        const price = pricing[plan];
        const isSelected = selectedPlan === plan;

        return (
          <div
            key={plan}
            role="tabpanel"
            id={`panel-${plan}`}
            aria-labelledby={`tab-${plan}`}
            hidden={!isSelected}
          >
            {isSelected && (
              <button
                onClick={() => onSelectPlan(plan, price)}
                className={cn(
                  'w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1',
                  'bg-teal-50 border-teal-400'
                )}
                aria-label={`Pilih paket ${label}: ${formatRupiah(price)}${periodLabel}`}
              >
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-700">{label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sewa per {label.toLowerCase()}
                  </p>
                </div>

                <div className="text-right flex flex-col items-end gap-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-bold text-teal-600">
                      {formatRupiah(price)}
                    </span>
                    <span className="text-sm text-slate-400">{periodLabel}</span>
                  </div>
                  {savingPercent !== null && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                      Hemat {savingPercent}%
                    </span>
                  )}
                </div>
              </button>
            )}
          </div>
        );
      })}

      {/* Savings summary for non-selected plans */}
      <div className="grid grid-cols-3 gap-2">
        {TABS.filter(({ plan }) => plan !== 'daily').map(({ plan, label, periodLabel }) => {
          const savingPercent = getSavings(pricing, plan);
          const price = pricing[plan];
          const isSelected = selectedPlan === plan;

          if (isSelected) return null;

          return (
            <button
              key={plan}
              onClick={() => onSelectPlan(plan, price)}
              className={cn(
                'flex flex-col items-start p-3 rounded-xl border transition-all duration-200 text-left',
                'hover:border-teal-200 hover:bg-teal-50/50',
                'focus:outline-none focus:ring-2 focus:ring-teal-500',
                'border-slate-200 bg-white'
              )}
              aria-label={`Pilih paket ${label}`}
            >
              <span className="text-xs font-medium text-slate-600">{label}</span>
              <span className="text-sm font-bold text-slate-800 mt-0.5">{formatRupiah(price)}</span>
              <span className="text-xs text-slate-400">{periodLabel}</span>
              {savingPercent !== null && (
                <span className="mt-1 text-xs text-green-600 font-medium">-{savingPercent}%</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}