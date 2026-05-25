import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'sonner';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── Request Interceptor ───────────────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ws_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('ws_token');
        // Remove cookie too
        document.cookie = 'ws_token=; path=/; max-age=0';
        const currentPath = window.location.pathname;
        const isAuthPage = currentPath.startsWith('/login') || currentPath.startsWith('/auth');
        if (!isAuthPage) {
          window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
        }
      }
      return Promise.reject(error);
    }

    if (status === 403) {
      toast.error('Akses ditolak', {
        description: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
      });
      return Promise.reject(error);
    }

    if (status === 422) {
      // Return validation errors — let caller handle field-level display
      return Promise.reject({
        ...error,
        validationErrors: data?.errors ?? data?.message ?? 'Validasi gagal',
      });
    }

    if (status === 500) {
      toast.error('Terjadi kesalahan server', {
        description: 'Silakan coba beberapa saat lagi.',
      });
      return Promise.reject(error);
    }

    // Network error / no response
    if (!error.response) {
      toast.error('Tidak dapat terhubung ke server', {
        description: 'Periksa koneksi internet Anda.',
      });
    }

    return Promise.reject(error);
  }
);

// ─── API Response wrapper type ────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ─── Typed helpers ────────────────────────────────────────────────────────────
const api = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance.get<ApiResponse<T>>(url, config).then((r) => r.data);
  },

  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance.post<ApiResponse<T>>(url, data, config).then((r) => r.data);
  },

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance.put<ApiResponse<T>>(url, data, config).then((r) => r.data);
  },

  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance.patch<ApiResponse<T>>(url, data, config).then((r) => r.data);
  },

  delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance.delete<ApiResponse<T>>(url, config).then((r) => r.data);
  },

  /** Upload file(s) via multipart/form-data */
  upload<T>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return axiosInstance
      .post<ApiResponse<T>>(url, formData, {
        ...config,
        headers: {
          ...config?.headers,
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((r) => r.data);
  },
};

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const err = error as any;
    return err.response?.data?.message || err.response?.data?.error || err.message || 'Terjadi kesalahan pada server.';
  }
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Terjadi kesalahan yang tidak diketahui.';
}

export default api;
export { api, axiosInstance };