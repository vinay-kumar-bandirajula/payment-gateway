// src/utils/cardUtils.ts
import type { CardType, Currency } from '@/types';

export function detectCardType(rawNumber: string): CardType {
  if (/^4/.test(rawNumber)) return 'VISA';
  if (/^5[1-5]/.test(rawNumber) || /^2[2-7]/.test(rawNumber)) return 'MASTERCARD';
  if (/^3[47]/.test(rawNumber)) return 'AMEX';
  return null;
}

export function formatCardNumber(value: string): string {
  const raw = value.replace(/\D/g, '');
  const isAmex = detectCardType(raw) === 'AMEX';
  if (isAmex) {
    const p1 = raw.slice(0, 4);
    const p2 = raw.slice(4, 10);
    const p3 = raw.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  const chunks = raw.match(/.{1,4}/g);
  return chunks ? chunks.join(' ') : raw;
}

export function formatExpiry(value: string): string {
  const raw = value.replace(/\D/g, '');
  if (raw.length <= 2) return raw;
  return raw.slice(0, 2) + '/' + raw.slice(2, 4);
}

export function getCardMaxLength(cardType: CardType): number {
  // Amex: 4-6-5 = 15 digits + 2 spaces = 17 chars
  // Others: 4-4-4-4 = 16 digits + 3 spaces = 19 chars
  return cardType === 'AMEX' ? 17 : 19;
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function formatAmount(amount: string, currency: Currency): string {
  const num = parseFloat(amount);
  if (isNaN(num)) return `${CURRENCY_SYMBOLS[currency]}0.00`;
  return `${CURRENCY_SYMBOLS[currency]}${num.toFixed(2)}`;
}
