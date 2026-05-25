'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to error tracking service in production
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className={cn(
            'flex flex-col items-center justify-center text-center py-16 px-6',
            this.props.className
          )}
        >
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" aria-hidden="true" />
          </div>

          <h2 className="text-lg font-semibold text-slate-800 mb-2">
            Oops! Terjadi Kesalahan
          </h2>
          <p className="text-sm text-slate-500 max-w-sm leading-relaxed mb-2">
            Halaman ini mengalami gangguan sementara. Silakan coba lagi atau muat ulang halaman.
          </p>

          {process.env.NODE_ENV === 'development' && this.state.error && (
            <details className="mb-4 text-left w-full max-w-sm">
              <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600 mb-1">
                Detail error (development)
              </summary>
              <pre className="text-xs bg-slate-100 rounded-lg p-3 overflow-auto text-red-600 max-h-32">
                {this.state.error.message}
              </pre>
            </details>
          )}

          <button
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white text-sm font-medium hover:bg-teal-600 active:bg-teal-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Coba Lagi
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}