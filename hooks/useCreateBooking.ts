import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { BookingPlan, BookingStatus } from '@/types';

// ─── Response types ───────────────────────────────────────────────────────────

export interface CreateBookingResponse {
  id: string;
  workspaceId: string;
  userId: string;
  plan: BookingPlan;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: BookingStatus;
  paymentMethod: string;
  bankName?: string;
  transferDate?: string;
  paymentProof?: string;
  invoiceUrl?: string;
  bookerName: string;
  bookerPhone: string;
  notes?: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}

// ─── Input payload (sebelum dimasukkan ke FormData) ──────────────────────────

export interface CreateBookingPayload {
  workspaceId: string;
  plan: BookingPlan;
  startDate: string;        // YYYY-MM-DD
  endDate: string;          // YYYY-MM-DD
  totalPrice: number;
  paymentMethod: 'bank_transfer';
  bankName: string;         // 'BCA' | 'BNI' | 'Mandiri' | 'BRI'
  paymentProof: File;       // file upload bukti transfer
  transferDate: string;     // YYYY-MM-DD
  bookerName: string;
  bookerPhone: string;
  notes?: string;
}

// ─── Build FormData dari payload ──────────────────────────────────────────────
// Dipisah ke helper agar mudah di-unit test secara terpisah

function buildFormData(payload: CreateBookingPayload): FormData {
  const fd = new FormData();

  fd.append('workspaceId',   payload.workspaceId);
  fd.append('plan',          payload.plan);
  fd.append('startDate',     payload.startDate);
  fd.append('endDate',       payload.endDate);
  fd.append('totalPrice',    String(payload.totalPrice));
  fd.append('paymentMethod', payload.paymentMethod);
  fd.append('bankName',      payload.bankName);
  fd.append('transferDate',  payload.transferDate);
  fd.append('bookerName',    payload.bookerName);
  fd.append('bookerPhone',   payload.bookerPhone);
  // Sertakan filename eksplisit agar backend bisa baca ekstensi file
  fd.append('paymentProof',  payload.paymentProof, payload.paymentProof.name);

  if (payload.notes?.trim()) {
    fd.append('notes', payload.notes.trim());
  }

  return fd;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation<CreateBookingResponse, Error, CreateBookingPayload>({
    mutationFn: async (payload) => {
      const formData = buildFormData(payload);

      const { data: res } = await api.post<ApiResponse<CreateBookingResponse>>(
        '/bookings',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      // Guard: backend bisa return success:false dengan HTTP 200
      if (!res?.success || !res.data) {
        throw new Error(res?.message ?? 'Gagal membuat booking');
      }

      return res.data;
    },

    onSuccess: (data) => {
      // Invalidate list + detail booking agar semua tampilan fresh
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['bookings', data.id] });
    },

    onError: (error) => {
      // Toast hanya sebagai fallback — checkout/page.tsx bisa juga handle error-nya sendiri
      toast.error('Gagal mengirim pemesanan', {
        description: error.message,
      });
    },
  });
}