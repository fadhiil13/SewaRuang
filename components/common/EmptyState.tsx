import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

function DefaultIllustration() {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Background circle */}
      <circle cx="60" cy="60" r="56" fill="#f0fdfa" />
      <circle cx="60" cy="60" r="44" fill="#ccfbf1" />

      {/* Building outline */}
      <rect x="34" y="42" width="52" height="42" rx="3" fill="white" stroke="#14b8a6" strokeWidth="2.5" />
      {/* Door */}
      <rect x="52" y="66" width="16" height="18" rx="2" fill="#99f6e4" stroke="#14b8a6" strokeWidth="2" />
      {/* Door knob */}
      <circle cx="65" cy="75" r="1.5" fill="#14b8a6" />
      {/* Windows */}
      <rect x="40" y="52" width="12" height="9" rx="1.5" fill="#ccfbf1" stroke="#14b8a6" strokeWidth="1.5" />
      <rect x="68" y="52" width="12" height="9" rx="1.5" fill="#ccfbf1" stroke="#14b8a6" strokeWidth="1.5" />
      {/* Roof */}
      <path d="M30 44 L60 24 L90 44" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="#f0fdfa" />
      {/* Search circle */}
      <circle cx="84" cy="82" r="12" fill="white" stroke="#14b8a6" strokeWidth="2.5" />
      <circle cx="82" cy="80" r="5" stroke="#14b8a6" strokeWidth="2" fill="none" />
      <line x1="86" y1="84" x2="91" y2="89" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" />
      {/* Question mark on search */}
      <text x="80" y="82" fontSize="6" fill="#14b8a6" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">?</text>
    </svg>
  );
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-label={title}
      className={cn(
        'flex flex-col items-center justify-center text-center py-16 px-6',
        className
      )}
    >
      <div className="mb-5">
        {icon ?? <DefaultIllustration />}
      </div>

      <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm leading-relaxed mb-6">{description}</p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white text-sm font-medium hover:bg-teal-600 active:bg-teal-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}