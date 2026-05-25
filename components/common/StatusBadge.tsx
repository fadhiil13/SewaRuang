import { cn } from '@/lib/utils';
import type { BookingStatus } from '@/types';
import { Clock, CheckCircle, Zap, CheckCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; icon: React.ReactNode; classes: string }
> = {
  pending: {
    label: 'Menunggu',
    icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
    classes: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  confirmed: {
    label: 'Dikonfirmasi',
    icon: <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />,
    classes: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  active: {
    label: 'Aktif',
    icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" />,
    classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  completed: {
    label: 'Selesai',
    icon: <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />,
    classes: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    icon: <XCircle className="w-3.5 h-3.5" aria-hidden="true" />,
    classes: 'bg-red-50 text-red-600 border border-red-200',
  },
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      role="status"
      aria-label={`Status: ${config.label}`}
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        config.classes,
        className
      )}
    >
      {config.icon}
      {config.label}
    </span>
  );
}