// src/components/StatusScreen.tsx
'use client';

import React, { useEffect, useRef } from 'react';
import type { PaymentStatus, GatewayResponse, Currency } from '@/types';
import { CURRENCY_SYMBOLS } from '@/utils/cardUtils';

interface StatusScreenProps {
  status: PaymentStatus;
  lastResult: GatewayResponse | null;
  txId: string | null;
  attempts: number;
  maxAttempts: number;
  amount: string;
  currency: Currency;
  onRetry: () => void;
  onReset: () => void;
}

export function StatusScreen({
  status,
  lastResult,
  txId,
  attempts,
  maxAttempts,
  amount,
  currency,
  onRetry,
  onReset,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Manage focus after state transitions
  useEffect(() => {
    if (status !== 'idle' && status !== 'processing') {
      headingRef.current?.focus();
    }
  }, [status]);

  const canRetry = attempts < maxAttempts;
  const sym = CURRENCY_SYMBOLS[currency];

  if (status === 'processing') {
    return (
      <div className="status-screen" role="status" aria-live="polite" aria-busy="true">
        <div className="status-icon processing" aria-hidden="true">
          <div className="spinner" />
        </div>
        <h2 className="status-title" ref={headingRef} tabIndex={-1}>
          Processing payment…
        </h2>
        <p className="status-sub">Please wait. Do not close this page.</p>
        {txId && <p className="tx-id mono">TX: {txId}</p>}
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="status-screen" role="status" aria-live="polite">
        <div className="status-icon success" aria-hidden="true">✓</div>
        <h2 className="status-title success-text" ref={headingRef} tabIndex={-1}>
          Payment successful
        </h2>
        <p className="status-sub">
          {sym}{parseFloat(amount).toFixed(2)} {currency} was charged successfully.
        </p>
        {txId && <p className="tx-id mono">TX: {txId}</p>}
        <button className="btn-primary" onClick={onReset}>
          Make another payment
        </button>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="status-screen" role="alert" aria-live="assertive">
        <div className="status-icon failed" aria-hidden="true">✕</div>
        <h2 className="status-title failed-text" ref={headingRef} tabIndex={-1}>
          Payment failed
        </h2>
        <p className="status-sub">
          {lastResult?.reason ?? 'Your payment could not be processed.'}
        </p>
        <p className="attempt-badge">
          Attempt {attempts} of {maxAttempts}
        </p>
        <div className="status-actions">
          {canRetry ? (
            <button className="btn-secondary" onClick={onRetry}>
              Retry payment
            </button>
          ) : null}
          <button className="btn-primary" onClick={onReset}>
            New payment
          </button>
        </div>
        {!canRetry && (
          <p className="max-retry-msg">
            Maximum retry attempts reached. Please contact your bank.
          </p>
        )}
        {txId && <p className="tx-id mono">TX: {txId}</p>}
      </div>
    );
  }

  if (status === 'timeout') {
    return (
      <div className="status-screen" role="alert" aria-live="assertive">
        <div className="status-icon timeout" aria-hidden="true">⏱</div>
        <h2 className="status-title timeout-text" ref={headingRef} tabIndex={-1}>
          Request timed out
        </h2>
        <p className="status-sub">
          The payment gateway did not respond in time. Your card has not been charged.
        </p>
        <p className="attempt-badge">
          Attempt {attempts} of {maxAttempts}
        </p>
        <div className="status-actions">
          {canRetry ? (
            <button className="btn-secondary" onClick={onRetry}>
              Retry payment
            </button>
          ) : null}
          <button className="btn-primary" onClick={onReset}>
            New payment
          </button>
        </div>
        {!canRetry && (
          <p className="max-retry-msg">Maximum retry attempts reached.</p>
        )}
        {txId && <p className="tx-id mono">TX: {txId}</p>}
      </div>
    );
  }

  return null;
}
