import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Workspace, BookingPlan } from '@/types';

// ─── State & Actions interface ────────────────────────────────────────────────

interface CheckoutState {
  workspace: Workspace | null;
  plan: BookingPlan | null;
  startDate: string | null;   // ISO string
  endDate: string | null;     // ISO string
  duration: number;           // number of units (days/weeks/months/years)
  totalPrice: number;
  pricePerUnit: number;       // dari store lama kamu — harga per satuan plan
  discountAmount: number;     // Rp discount jika ada promo
}

interface CheckoutActions {
  setCheckout: (data: Partial<CheckoutState>) => void;
  clearCheckout: () => void;
}

export type CheckoutStore = CheckoutState & CheckoutActions;

// ─── Defaults ─────────────────────────────────────────────────────────────────

const INITIAL_STATE: CheckoutState = {
  workspace: null,
  plan: null,
  startDate: null,
  endDate: null,
  duration: 1,
  totalPrice: 0,
  pricePerUnit: 0,
  discountAmount: 0,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useCheckoutStore = create<CheckoutStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setCheckout: (data) =>
        set((state) => ({
          ...state,
          ...data,
        })),

      clearCheckout: () => set(INITIAL_STATE),
    }),
    {
      name: 'ws_checkout',
      // sessionStorage: data otomatis bersih saat tab/browser ditutup.
      // Pakai localStorage jika ingin survive refresh antar sesi.
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        workspace: state.workspace,
        plan: state.plan,
        startDate: state.startDate,
        endDate: state.endDate,
        duration: state.duration,
        totalPrice: state.totalPrice,
        pricePerUnit: state.pricePerUnit,
        discountAmount: state.discountAmount,
        // setCheckout & clearCheckout TIDAK di-persist (functions tidak serializable)
      }),
    }
  )
);

// Named export untuk konsistensi App Router, default export untuk backward compat
export default useCheckoutStore;
export type { CheckoutState };