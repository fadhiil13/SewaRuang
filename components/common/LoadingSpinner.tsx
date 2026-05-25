import { cn } from '@/lib/utils';

type SpinnerSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  color?: string;
  fullPage?: boolean;
  label?: string;
  className?: string;
}

const SIZE_MAP: Record<SpinnerSize, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-3',
  lg: 'w-12 h-12 border-4',
};

export default function LoadingSpinner({
  size = 'md',
  color,
  fullPage = false,
  label = 'Memuat...',
  className,
}: LoadingSpinnerProps) {
  const spinner = (
    <div
      role="status"
      aria-label={label}
      className={cn('inline-flex flex-col items-center gap-3', className)}
    >
      <div
        className={cn(
          'rounded-full border-slate-200 animate-spin',
          SIZE_MAP[size]
        )}
        style={{
          borderTopColor: color ?? '#14b8a6',
          borderRightColor: color ? `${color}40` : '#14b8a620',
          borderBottomColor: color ? `${color}40` : '#14b8a620',
          borderLeftColor: color ? `${color}40` : '#14b8a620',
        }}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div
        role="status"
        aria-label={label}
        className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm"
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className={cn('rounded-full animate-spin', SIZE_MAP['lg'])}
            style={{
              borderTopColor: color ?? '#14b8a6',
              borderRightColor: color ? `${color}20` : '#14b8a620',
              borderBottomColor: color ? `${color}20` : '#14b8a620',
              borderLeftColor: color ? `${color}20` : '#14b8a620',
            }}
            aria-hidden="true"
          />
          <p className="text-sm text-slate-500 font-medium">{label}</p>
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return spinner;
}