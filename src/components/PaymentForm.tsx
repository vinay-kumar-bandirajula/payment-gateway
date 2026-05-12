// src/components/PaymentForm.tsx
'use client';

import React from 'react';
import { CardInput } from './CardInput';
import { StatusScreen } from './StatusScreen';
import { CURRENCY_SYMBOLS } from '@/utils/cardUtils';
import type { Currency } from '@/types';

interface PaymentFormProps {
  form: ReturnType<typeof import('@/hooks/usePayment').usePayment>['form'];
  errors: ReturnType<typeof import('@/hooks/usePayment').usePayment>['errors'];
  touched: ReturnType<typeof import('@/hooks/usePayment').usePayment>['touched'];
  formValid: boolean;
  status: ReturnType<typeof import('@/hooks/usePayment').usePayment>['status'];
  txId: string | null;
  attempts: number;
  maxAttempts: number;
  lastResult: ReturnType<typeof import('@/hooks/usePayment').usePayment>['lastResult'];
  onChange: (field: string, value: string) => void;
  onBlur: (field: string) => void;
  onCurrencyChange: (c: Currency) => void;
  onPay: () => void;
  onRetry: () => void;
  onReset: () => void;
}

export function PaymentForm({
  form,
  errors,
  touched,
  formValid,
  status,
  txId,
  attempts,
  maxAttempts,
  lastResult,
  onChange,
  onBlur,
  onCurrencyChange,
  onPay,
  onRetry,
  onReset,
}: PaymentFormProps) {
  const isProcessing = status === 'processing';
  const sym = CURRENCY_SYMBOLS[form.currency];

  if (status !== 'idle') {
    return (
      <div className="panel">
        <StatusScreen
          status={status}
          lastResult={lastResult}
          txId={txId}
          attempts={attempts}
          maxAttempts={maxAttempts}
          amount={form.amount}
          currency={form.currency}
          onRetry={onRetry}
          onReset={onReset}
        />
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Payment details</h2>
        {attempts > 0 && (
          <span className="attempt-badge" aria-live="polite">
            Attempt {attempts} of {maxAttempts}
          </span>
        )}
      </div>

      {attempts > 0 && attempts < maxAttempts && (
        <div className="retry-warning" role="status" aria-live="polite">
          ⚠ Previous attempt failed. Retrying with the same transaction ID.
        </div>
      )}

      <CardInput
        form={form}
        errors={errors}
        touched={touched}
        onChange={(field, val) => onChange(field, val)}
        onBlur={(field) => onBlur(field)}
        onCurrencyChange={onCurrencyChange}
        disabled={isProcessing}
      />

      <button
        className="btn-pay"
        disabled={!formValid || isProcessing || attempts >= maxAttempts}
        onClick={onPay}
        aria-disabled={!formValid || isProcessing}
        aria-describedby={attempts >= maxAttempts ? 'max-attempts-msg' : undefined}
      >
        {isProcessing
          ? 'Processing…'
          : `Pay ${sym}${form.amount || '—'}`}
      </button>

      {attempts >= maxAttempts && (
        <p id="max-attempts-msg" className="max-retry-msg" role="alert">
          Maximum retry attempts reached. Please start a new payment.
        </p>
      )}
    </div>
  );
}
