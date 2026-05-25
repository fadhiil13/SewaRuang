import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Breadcrumb {
  label: string;
  href: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  action?: React.ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('mb-6', className)}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex items-center flex-wrap gap-1" role="list">
            <li>
              <Link
                href="/"
                className="flex items-center text-slate-400 hover:text-teal-500 transition-colors duration-150"
                aria-label="Beranda"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </li>
            {breadcrumbs.map((crumb, i) => {
              const isLast = i === breadcrumbs.length - 1;
              return (
                <li key={crumb.href} className="flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                  {isLast ? (
                    <span
                      aria-current="page"
                      className="text-sm text-slate-600 font-medium truncate max-w-[200px]"
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-sm text-slate-400 hover:text-teal-500 transition-colors duration-150 truncate max-w-[160px]"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* Title + Action Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm sm:text-base text-slate-500 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {action && (
          <div className="flex-shrink-0 mt-0.5">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}