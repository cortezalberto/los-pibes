import { create } from 'zustand'

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failure' | 'pending'

interface PaymentState {
  status: PaymentStatus
  mpPaymentId: number | null
  error: string | null
  setStatus: (status: PaymentStatus, mpPaymentId?: number | null, error?: string | null) => void
  reset: () => void
}

export const usePaymentStore = create<PaymentState>()((set) => ({
  status: 'idle',
  mpPaymentId: null,
  error: null,

  setStatus: (status, mpPaymentId = null, error = null) =>
    set({ status, mpPaymentId, error }),

  reset: () => set({ status: 'idle', mpPaymentId: null, error: null }),
}))

// Named selectors
export const selectPaymentStatus = (s: PaymentState) => s.status
export const selectMpPaymentId = (s: PaymentState) => s.mpPaymentId
export const selectPaymentError = (s: PaymentState) => s.error
export const selectSetPaymentStatus = (s: PaymentState) => s.setStatus
export const selectResetPayment = (s: PaymentState) => s.reset
