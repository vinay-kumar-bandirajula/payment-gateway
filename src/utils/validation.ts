// src/utils/validation.ts
import type { CardFormValues, FormErrors } from '@/types';
import { detectCardType } from './cardUtils';

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function validateForm(values: CardFormValues): FormErrors {
  const errors: FormErrors = {};
  const raw = values.number.replace(/\s/g, '');
  const isAmex = detectCardType(raw) === 'AMEX';

  // Name
  if (!values.name.trim()) {
    errors.name = 'Cardholder name is required';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Enter a valid name';
  }

  // Card number
  if (!raw) {
    errors.number = 'Card number is required';
  } else if (isAmex && raw.length !== 15) {
    errors.number = 'Amex card number must be 15 digits';
  } else if (!isAmex && raw.length !== 16) {
    errors.number = 'Card number must be 16 digits';
  }

  // Expiry
  if (!values.expiry) {
    errors.expiry = 'Expiry date is required';
  } else {
    const parts = values.expiry.split('/');
    const mm = parts[0];
    const yy = parts[1];
    if (!mm || !yy || mm.length !== 2 || yy.length !== 2) {
      errors.expiry = 'Use MM/YY format';
    } else {
      const month = parseInt(mm, 10);
      const year = parseInt('20' + yy, 10);
      const now = new Date();
      if (month < 1 || month > 12) {
        errors.expiry = 'Invalid month';
      } else if (
        year < now.getFullYear() ||
        (year === now.getFullYear() && month < now.getMonth() + 1)
      ) {
        errors.expiry = 'Card has expired';
      }
    }
  }

  // CVV
  if (!values.cvv) {
    errors.cvv = 'CVV is required';
  } else if (isAmex && values.cvv.length !== 4) {
    errors.cvv = 'Amex CVV must be 4 digits';
  } else if (!isAmex && values.cvv.length !== 3) {
    errors.cvv = 'CVV must be 3 digits';
  }

  // Amount
  const amount = values.amount.trim();
  if (!amount) {
    errors.amount = 'Amount is required';
  } else if (!AMOUNT_PATTERN.test(amount) || Number(amount) <= 0) {
    errors.amount = 'Enter a valid amount';
  }

  return errors;
}

export function isFormValid(values: CardFormValues): boolean {
  const errors = validateForm(values);
  return (
    Object.keys(errors).length === 0 &&
    !!values.name &&
    !!values.number &&
    !!values.expiry &&
    !!values.cvv &&
    !!values.amount
  );
}
