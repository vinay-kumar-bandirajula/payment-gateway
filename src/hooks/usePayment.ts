// src/hooks/usePayment.ts
'use client';

import { useState, useCallback } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { submitPayment } from '@/utils/apiClient';
import { isFormValid, validateForm } from '@/utils/validation';
import { formatCardNumber, formatExpiry } from '@/utils/cardUtils';
import type { CardFormValues, FormErrors, Currency } from '@/types';

const MAX_ATTEMPTS = 3;

const INITIAL_FORM: CardFormValues = {
  name: '',
  number: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export function usePayment() {
  const store = usePaymentStore();
  const [form, setForm] = useState<CardFormValues>(INITIAL_FORM);
  const [touched, setTouched] = useState<Partial<Record<keyof CardFormValues, boolean>>>({});

  const errors: FormErrors = validateForm(form);
  const formValid = isFormValid(form);

  const handleChange = useCallback(
    (field: keyof CardFormValues, rawValue: string) => {
      setForm((prev) => {
        let value = rawValue;
        if (field === 'number') value = formatCardNumber(rawValue);
        if (field === 'expiry') value = formatExpiry(rawValue);
        if (field === 'cvv') value = rawValue.replace(/\D/g, '');
        return { ...prev, [field]: value };
      });
      setTouched((prev) => ({ ...prev, [field]: true }));
    },
    []
  );

  const handleBlur = useCallback((field: keyof CardFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const handleCurrencyChange = useCallback((currency: Currency) => {
    setForm((prev) => ({ ...prev, currency }));
  }, []);

  const pay = useCallback(async () => {
    if (store.status === 'processing') return;
    if (!formValid) return;

    // Generate txId only on first attempt
    let txId = store.txId;
    if (!txId) {
      txId = crypto.randomUUID();
      store.setTxId(txId);
    }

    store.incrementAttempts();
    store.setStatus('processing');

    const result = await submitPayment({
      txId,
      name: form.name,
      number: form.number,
      expiry: form.expiry,
      cvv: form.cvv,
      amount: form.amount,
      currency: form.currency,
    });

    store.setLastResult(result);
    store.setStatus(result.status);

    // Record / update history
    store.upsertHistory({
      txId,
      status: result.status,
      amount: form.amount,
      currency: form.currency,
      timestamp: new Date().toISOString(),
      reason: result.reason,
      attempts: store.attempts + 1, // +1 because state hasn't re-rendered yet
      cardLast4: form.number.replace(/\s/g, '').slice(-4),
    });
  }, [store, form, formValid]);

  const retry = useCallback(() => {
    if (store.attempts >= MAX_ATTEMPTS) return;
    // Keep form and txId, just re-submit
    pay();
  }, [pay, store.attempts]);

  const reset = useCallback(() => {
    store.resetPayment();
    setForm(INITIAL_FORM);
    setTouched({});
  }, [store]);

  return {
    form,
    errors,
    touched,
    formValid,
    handleChange,
    handleBlur,
    handleCurrencyChange,
    pay,
    retry,
    reset,
    status: store.status,
    txId: store.txId,
    attempts: store.attempts,
    maxAttempts: MAX_ATTEMPTS,
    lastResult: store.lastResult,
    history: store.history,
    clearHistory: store.clearHistory,
  };
}
