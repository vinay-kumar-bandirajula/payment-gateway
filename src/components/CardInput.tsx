// src/components/CardInput.tsx
'use client';

import React from 'react';
import type { CardFormValues, FormErrors, Currency } from '@/types';
import { detectCardType, getCardMaxLength } from '@/utils/cardUtils';

interface CardInputProps {
  form: CardFormValues;
  errors: FormErrors;
  touched: Partial<Record<keyof CardFormValues, boolean>>;
  onChange: (field: keyof CardFormValues, value: string) => void;
  onBlur: (field: keyof CardFormValues) => void;
  onCurrencyChange: (currency: Currency) => void;
  disabled?: boolean;
}

const CURRENCIES: Currency[] = ['INR', 'USD', 'EUR', 'GBP'];
const CURRENCY_LABELS: Record<Currency, string> = {
  INR: 'INR ₹',
  USD: 'USD $',
  EUR: 'EUR €',
  GBP: 'GBP £',
};

const CARD_LABELS: Record<string, string> = {
  VISA: 'VISA',
  MASTERCARD: 'MC',
  AMEX: 'AMEX',
};

export function CardInput({
  form,
  errors,
  touched,
  onChange,
  onBlur,
  onCurrencyChange,
  disabled = false,
}: CardInputProps) {
  const rawNumber = form.number.replace(/\s/g, '');
  const cardType = detectCardType(rawNumber);
  const isAmex = cardType === 'AMEX';
  const maxLen = getCardMaxLength(cardType);

  return (
    <div className="card-form">
      {/* Cardholder Name */}
      <div className="field">
        <label htmlFor="f-name">Cardholder name</label>
        <input
          id="f-name"
          type="text"
          value={form.name}
          placeholder="Jane Smith"
          autoComplete="cc-name"
          disabled={disabled}
          aria-describedby="err-name"
          aria-invalid={!!(touched.name && errors.name)}
          className={touched.name && errors.name ? 'error' : ''}
          onChange={(e) => onChange('name', e.target.value)}
          onBlur={() => onBlur('name')}
        />
        <span id="err-name" className="field-err" role="alert" aria-live="polite">
          {touched.name && errors.name ? errors.name : ''}
        </span>
      </div>

      {/* Card Number */}
      <div className="field">
        <label htmlFor="f-number">
          Card number
          {cardType && (
            <span className="card-type-badge" aria-label={`Card type: ${cardType}`}>
              {CARD_LABELS[cardType]}
            </span>
          )}
        </label>
        <input
          id="f-number"
          type="text"
          inputMode="numeric"
          value={form.number}
          placeholder="0000 0000 0000 0000"
          autoComplete="cc-number"
          maxLength={maxLen}
          disabled={disabled}
          aria-describedby="err-number"
          aria-invalid={!!(touched.number && errors.number)}
          className={`mono ${touched.number && errors.number ? 'error' : ''}`}
          onChange={(e) => onChange('number', e.target.value)}
          onBlur={() => onBlur('number')}
        />
        <span id="err-number" className="field-err" role="alert" aria-live="polite">
          {touched.number && errors.number ? errors.number : ''}
        </span>
      </div>

      {/* Expiry + CVV */}
      <div className="row-2">
        <div className="field">
          <label htmlFor="f-expiry">Expiry date</label>
          <input
            id="f-expiry"
            type="text"
            inputMode="numeric"
            value={form.expiry}
            placeholder="MM/YY"
            autoComplete="cc-exp"
            maxLength={5}
            disabled={disabled}
            aria-describedby="err-expiry"
            aria-invalid={!!(touched.expiry && errors.expiry)}
            className={`mono ${touched.expiry && errors.expiry ? 'error' : ''}`}
            onChange={(e) => onChange('expiry', e.target.value)}
            onBlur={() => onBlur('expiry')}
          />
          <span id="err-expiry" className="field-err" role="alert" aria-live="polite">
            {touched.expiry && errors.expiry ? errors.expiry : ''}
          </span>
        </div>

        <div className="field">
          <label htmlFor="f-cvv">CVV {isAmex ? '(4 digits)' : '(3 digits)'}</label>
          <input
            id="f-cvv"
            type="password"
            inputMode="numeric"
            value={form.cvv}
            placeholder={isAmex ? '0000' : '000'}
            autoComplete="cc-csc"
            maxLength={isAmex ? 4 : 3}
            disabled={disabled}
            aria-describedby="err-cvv"
            aria-invalid={!!(touched.cvv && errors.cvv)}
            className={`mono ${touched.cvv && errors.cvv ? 'error' : ''}`}
            onChange={(e) => onChange('cvv', e.target.value)}
            onBlur={() => onBlur('cvv')}
          />
          <span id="err-cvv" className="field-err" role="alert" aria-live="polite">
            {touched.cvv && errors.cvv ? errors.cvv : ''}
          </span>
        </div>
      </div>

      {/* Amount + Currency */}
      <div className="field">
        <label htmlFor="f-amount">Amount</label>
        <div className="amount-row">
          <select
            id="f-currency"
            value={form.currency}
            disabled={disabled}
            aria-label="Currency"
            onChange={(e) => onCurrencyChange(e.target.value as Currency)}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {CURRENCY_LABELS[c]}
              </option>
            ))}
          </select>
          <input
            id="f-amount"
            type="text"
            inputMode="decimal"
            value={form.amount}
            placeholder="0.00"
            disabled={disabled}
            aria-describedby="err-amount"
            aria-invalid={!!(touched.amount && errors.amount)}
            className={touched.amount && errors.amount ? 'error' : ''}
            onChange={(e) => onChange('amount', e.target.value)}
            onBlur={() => onBlur('amount')}
          />
        </div>
        <span id="err-amount" className="field-err" role="alert" aria-live="polite">
          {touched.amount && errors.amount ? errors.amount : ''}
        </span>
      </div>
    </div>
  );
}
