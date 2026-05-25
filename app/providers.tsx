'use client';

import { useEffect, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/AuthStore';

// ─── Query Client (singleton across re-renders) ───────────────────────────────
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,       // 1 minute
        gcTime: 5 * 60 * 1000,      // 5 minutes
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always make a new client to avoid sharing state between requests
    return makeQueryClient();
  }
  // Browser: reuse the same client
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

// ─── AuthProvider ─────────────────────────────────────────────────────────────
// Syncs the persisted Zustand token into the cookie that Next.js middleware reads.
// Runs once on mount — no flicker since Zustand rehydrates synchronously on client.
function AuthProvider({ children }: { children: React.ReactNode }) {
  const { token, logout } = useAuthStore();
  const synced = useRef(false);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;

    if (token) {
      // Refresh cookie (in case it expired / was cleared between sessions)
      document.cookie = `ws_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
    } else {
      // Ensure stale cookie is removed
      document.cookie = 'ws_token=; path=/; max-age=0';
    }
  }, [token, logout]);

  return <>{children}</>;
}

// ─── Root Providers ───────────────────────────────────────────────────────────
interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}

        {/* Sonner toast — positioned top-right, max 3 visible */}
        <Toaster
          position="top-right"
          richColors
          expand={false}
          duration={4000}
          toastOptions={{
            classNames: {
              toast: 'font-sans text-sm',
            },
          }}
        />

        {/* React Query devtools — only in development */}
        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
        )}
      </AuthProvider>
    </QueryClientProvider>
  );
}