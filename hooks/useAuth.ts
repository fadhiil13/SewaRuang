'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
// ✅ sesuaikan dengan nama file yang sebenarnya
import { useAuthStore } from '@/stores/AuthStore';
import type { User } from '@/types';

// ─── Request / Response shapes ────────────────────────────────────────────────
interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface AuthResponse {
  user: User;
  token: string;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const router = useRouter();
  const { setUser, setToken, logout: clearStore, setLoading, isLoading, isAuthenticated, user } =
    useAuthStore();

  // ── Login ──────────────────────────────────────────────────────────────────
  async function login(email: string, password: string): Promise<void> {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      } satisfies LoginPayload);

      if (!res.data) throw new Error('Response kosong dari server');

      const { token, user } = res.data;
      setToken(token);
      setUser(user);

      toast.success(`Selamat datang, ${user.name}!`);

      // Redirect: respect ?redirect= query param
      const params = new URLSearchParams(
        typeof window !== 'undefined' ? window.location.search : ''
      );
      const redirect = params.get('redirect') ?? '/dashboard';
      router.push(redirect);
    } catch (error: unknown) {
      const msg = getErrorMessage(error, 'Email atau password salah.');
      toast.error('Login gagal', { description: msg });
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // ── Register ───────────────────────────────────────────────────────────────
  async function register(data: RegisterPayload): Promise<void> {
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/register', data);

      if (!res.data) throw new Error('Response kosong dari server');

      const { token, user } = res.data;
      setToken(token);
      setUser(user);

      toast.success('Akun berhasil dibuat!', {
        description: `Selamat bergabung, ${user.name}!`,
      });

      router.push('/dashboard');
    } catch (error: unknown) {
      const msg = getErrorMessage(error, 'Registrasi gagal. Coba lagi.');
      toast.error('Registrasi gagal', { description: msg });
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // ── Logout ─────────────────────────────────────────────────────────────────
  function logout(): void {
    clearStore();
    toast.success('Berhasil keluar.');
    router.push('/');
  }

  // ── Get Me (refresh user data from server) ─────────────────────────────────
  async function getMe(): Promise<User | null> {
    try {
      const res = await api.get<User>('/auth/me');
      if (res.data) {
        setUser(res.data);
        return res.data;
      }
      return null;
    } catch (error) {
      // If 401 the interceptor already handles redirect
      return null;
    }
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    getMe,
  };
}

// ─── Utility ──────────────────────────────────────────────────────────────────
function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as Record<string, unknown>;
    // 422 validation errors (set by Axios interceptor)
    if (e.validationErrors) {
      if (typeof e.validationErrors === 'string') return e.validationErrors;
      if (Array.isArray(e.validationErrors)) return e.validationErrors.join(', ');
    }
    // Axios error response message
    const data = (e.response as Record<string, unknown>)?.data as
      | Record<string, unknown>
      | undefined;
    if (typeof data?.message === 'string') return data.message;
  }
  return fallback;
}