// src/store/paymentStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PaymentState, PaymentStatus, GatewayResponse, Transaction } from '@/types';

const HISTORY_KEY = 'pg_history';

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      status: 'idle' as PaymentStatus,
      txId: null,
      attempts: 0,
      lastResult: null,
      history: [],

      setStatus: (status) => set({ status }),
      setTxId: (txId) => set({ txId }),
      incrementAttempts: () => set((s) => ({ attempts: s.attempts + 1 })),
      setLastResult: (lastResult: GatewayResponse) => set({ lastResult }),

      upsertHistory: (tx: Transaction) =>
        set((s) => {
          const idx = s.history.findIndex((h) => h.txId === tx.txId);
          if (idx >= 0) {
            const updated = [...s.history];
            updated[idx] = tx;
            return { history: updated };
          }
          return { history: [tx, ...s.history] };
        }),

      clearHistory: () => set({ history: [] }),

      resetPayment: () =>
        set({
          status: 'idle',
          txId: null,
          attempts: 0,
          lastResult: null,
        }),
    }),
    {
      name: HISTORY_KEY,
      // Only persist history across sessions; reset transient payment state on load
      partialize: (state) => ({ history: state.history }),
    }
  )
);
