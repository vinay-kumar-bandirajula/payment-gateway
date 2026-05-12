// src/types/index.ts

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type CardType = 'VISA' | 'MASTERCARD' | 'AMEX' | null;

export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CardFormValues {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface FormErrors {
  name?: string;
  number?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
}

export interface PaymentPayload {
  txId: string;
  name: string;
  number: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface GatewayResponse {
  ok: boolean;
  status: 'success' | 'failed' | 'timeout';
  reason?: string;
}

export interface Transaction {
  txId: string;
  status: 'success' | 'failed' | 'timeout';
  amount: string;
  currency: Currency;
  timestamp: string;
  reason?: string;
  attempts: number;
  cardLast4: string;
}

export interface PaymentState {
  status: PaymentStatus;
  txId: string | null;
  attempts: number;
  lastResult: GatewayResponse | null;
  history: Transaction[];
  // actions
  setStatus: (s: PaymentStatus) => void;
  setTxId: (id: string) => void;
  incrementAttempts: () => void;
  setLastResult: (r: GatewayResponse) => void;
  upsertHistory: (tx: Transaction) => void;
  clearHistory: () => void;
  resetPayment: () => void;
}
