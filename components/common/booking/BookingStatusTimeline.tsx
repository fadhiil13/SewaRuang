import { cn } from '@/lib/utils';
import type { BookingStatus } from '@/types';
import { Check, Clock, CreditCard, CheckCircle, Zap, Flag, XCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

interface BookingStatusTimelineProps {
  status: BookingStatus;
  createdAt: string;
  confirmedAt?: string;
  className?: string;
}

type TimelineStep = {
  key: BookingStatus | 'payment';
  label: string;
  description: string;
  icon: React.ReactNode;
};

const STEPS: TimelineStep[] = [
  {
    key: 'pending',
    label: 'Dipesan',
    description: 'Booking berhasil dibuat',
    icon: <Clock className="w-4 h-4" />,
  },
  {
    key: 'payment',
    label: 'Pembayaran Diterima',
    description: 'Bukti pembayaran diverifikasi',
    icon: <CreditCard className="w-4 h-4" />,
  },
  {
    key: 'confirmed',
    label: 'Dikonfirmasi',
    description: 'Admin mengonfirmasi booking',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  {
    key: 'active',
    label: 'Aktif',
    description: 'Sesi sedang berlangsung',
    icon: <Zap className="w-4 h-4" />,
  },
  {
    key: 'completed',
    label: 'Selesai',
    description: 'Booking telah selesai',
    icon: <Flag className="w-4 h-4" />,
  },
];

// Maps booking status to the step index it corresponds to
const STATUS_TO_STEP: Record<string, number> = {
  pending: 0,
  payment: 1,
  confirmed: 2,
  active: 3,
  completed: 4,
  cancelled: -1,
};

function getActiveStepIndex(status: BookingStatus): number {
  if (status === 'confirmed') return 2;
  if (status === 'active') return 3;
  if (status === 'completed') return 4;
  if (status === 'pending') return 0;
  return -1; // cancelled
}

function formatDate(dateStr?: string): string | null {
  if (!dateStr) return null;
  try {
    return format(parseISO(dateStr), "d MMM yyyy, HH:mm", { locale: idLocale });
  } catch {
    return null;
  }
}

export default function BookingStatusTimeline({
  status,
  createdAt,
  confirmedAt,
  className,
}: BookingStatusTimelineProps) {
  const activeStep = getActiveStepIndex(status);
  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <div className={cn('flex flex-col items-center py-6 gap-3', className)} role="status" aria-label="Status booking dibatalkan">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
          <XCircle className="w-6 h-6 text-red-500" aria-hidden="true" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-red-600">Booking Dibatalkan</p>
          <p className="text-xs text-slate-400 mt-1">{formatDate(createdAt)}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={`Status booking: ${STEPS[activeStep]?.label ?? 'Tidak diketahui'}`}
      className={cn('flex flex-col', className)}
    >
      {STEPS.map((step, index) => {
        const isDone = index < activeStep;
        const isActive = index === activeStep;
        const isFuture = index > activeStep;

        const timestamp =
          index === 0 ? formatDate(createdAt)
          : index === 2 && confirmedAt ? formatDate(confirmedAt)
          : null;

        return (
          <div key={step.key} className="flex gap-4">
            {/* Timeline Node + Connector */}
            <div className="flex flex-col items-center">
              <div
                aria-hidden="true"
                className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 border-2',
                  isDone
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : isActive
                    ? 'bg-teal-500 border-teal-500 text-white ring-4 ring-teal-100 animate-pulse'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                )}
              >
                {isDone ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  step.icon
                )}
              </div>

              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'w-0.5 flex-1 my-1 min-h-[20px] transition-colors duration-300',
                    isDone ? 'bg-emerald-400' : 'bg-slate-200'
                  )}
                />
              )}
            </div>

            {/* Step Content */}
            <div className={cn('pb-5 pt-1.5 min-w-0', index === STEPS.length - 1 && 'pb-0')}>
              <p
                className={cn(
                  'text-sm font-semibold transition-colors duration-200',
                  isDone ? 'text-emerald-600'
                  : isActive ? 'text-teal-600'
                  : 'text-slate-400'
                )}
              >
                {step.label}
                {isActive && (
                  <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-700 text-xs font-medium">
                    Sekarang
                  </span>
                )}
              </p>
              <p className={cn(
                'text-xs mt-0.5 leading-relaxed',
                isFuture ? 'text-slate-300' : 'text-slate-500'
              )}>
                {step.description}
              </p>
              {timestamp && (
                <p className="text-xs text-slate-400 mt-1">{timestamp}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}