// src/components/CardPreview.tsx
'use client';

import React from 'react';
import type { CardFormValues } from '@/types';
import { detectCardType } from '@/utils/cardUtils';

interface CardPreviewProps {
  form: CardFormValues;
}

const CARD_LABELS: Record<string, string> = {
  VISA: 'VISA',
  MASTERCARD: 'MC',
  AMEX: 'AMEX',
};

export function CardPreview({ form }: CardPreviewProps) {
  const rawNumber = form.number.replace(/\s/g, '');
  const cardType = detectCardType(rawNumber);

  // Pad display number for preview
  const displayNumber = form.number
    ? form.number.padEnd(form.number.includes(' ') ? 19 : 19, '•')
    : '•••• •••• •••• ••••';

  const displayName = form.name ? form.name.toUpperCase().slice(0, 22) : 'YOUR NAME';
  const displayExpiry = form.expiry || 'MM/YY';

  return (
    <div className="card-preview" aria-label="Card preview">
      <div className="card-chip" aria-hidden="true" />
      {cardType && (
        <div className="card-type-indicator" aria-label={`Card type: ${cardType}`}>
          {CARD_LABELS[cardType]}
        </div>
      )}
      <div className="card-number-preview mono" aria-label={`Card number: ${displayNumber}`}>
        {displayNumber}
      </div>
      <div className="card-footer">
        <div className="card-footer-group">
          <span className="card-meta-label">Card holder</span>
          <span className="card-meta-value mono">{displayName}</span>
        </div>
        <div className="card-footer-group">
          <span className="card-meta-label">Expires</span>
          <span className="card-meta-value mono">{displayExpiry}</span>
        </div>
      </div>
    </div>
  );
}
