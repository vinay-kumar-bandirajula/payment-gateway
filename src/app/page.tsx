// src/app/page.tsx
'use client';

import React from 'react';
import { usePayment } from '@/hooks/usePayment';
import { PaymentForm } from '@/components/PaymentForm';
import { CardPreview } from '@/components/CardPreview';
import { TransactionHistory } from '@/components/TransactionHistory';
import type { Currency } from '@/types';

export default function Home() {
  const payment = usePayment();

  return (
    <main className="page">
      <header className="page-header">
        <div className="logo">
          <span className="logo-icon" aria-hidden="true">⬡</span>
          <span className="logo-text">PayGate</span>
        </div>
        <p className="page-subtitle">Secure payment gateway</p>
      </header>

      <div className="layout">
        {/* Left column: form */}
        <div className="col-main">
          <PaymentForm
            form={payment.form}
            errors={payment.errors}
            touched={payment.touched}
            formValid={payment.formValid}
            status={payment.status}
            txId={payment.txId}
            attempts={payment.attempts}
            maxAttempts={payment.maxAttempts}
            lastResult={payment.lastResult}
            onChange={(field, val) =>
              payment.handleChange(field as keyof typeof payment.form, val)
            }
            onBlur={(field) =>
              payment.handleBlur(field as keyof typeof payment.form)
            }
            onCurrencyChange={(c: Currency) => payment.handleCurrencyChange(c)}
            onPay={payment.pay}
            onRetry={payment.retry}
            onReset={payment.reset}
          />
        </div>

        {/* Right column: preview + history */}
        <div className="col-side">
          <CardPreview form={payment.form} />
          <div className="panel mt-16">
            <TransactionHistory
              history={payment.history}
              onClear={payment.clearHistory}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
