// src/components/TransactionHistory.tsx
'use client';

import React, { useState } from 'react';
import type { Transaction } from '@/types';
import { CURRENCY_SYMBOLS } from '@/utils/cardUtils';

interface TransactionHistoryProps {
  history: Transaction[];
  onClear: () => void;
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
    ' · ' +
    d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  );
}

function TransactionDetail({
  tx,
  onClose,
}: {
  tx: Transaction;
  onClose: () => void;
}) {
  const sym = CURRENCY_SYMBOLS[tx.currency];

  return (
    <div
      className="detail-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Transaction details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="detail-card">
        <div className="detail-header">
          <h3>Transaction detail</h3>
          <button
            className="detail-close"
            onClick={onClose}
            aria-label="Close details"
          >
            ×
          </button>
        </div>
        <table className="detail-table">
          <tbody>
            <tr>
              <td>Status</td>
              <td>
                <span className={`status-pill ${tx.status}`}>{tx.status}</span>
              </td>
            </tr>
            <tr>
              <td>Amount</td>
              <td className="mono">
                {sym}{parseFloat(tx.amount).toFixed(2)} {tx.currency}
              </td>
            </tr>
            <tr>
              <td>Transaction ID</td>
              <td className="mono tx-id-full">{tx.txId}</td>
            </tr>
            <tr>
              <td>Card ending</td>
              <td className="mono">•••• {tx.cardLast4}</td>
            </tr>
            <tr>
              <td>Attempts</td>
              <td>{tx.attempts}</td>
            </tr>
            <tr>
              <td>Time</td>
              <td>{new Date(tx.timestamp).toLocaleString()}</td>
            </tr>
            {tx.reason && (
              <tr>
                <td>Reason</td>
                <td className="detail-reason">{tx.reason}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TransactionHistory({ history, onClear }: TransactionHistoryProps) {
  const [selected, setSelected] = useState<Transaction | null>(null);

  return (
    <section aria-label="Transaction history">
      <div className="hist-header">
        <h3>Transaction history</h3>
        {history.length > 0 && (
          <button className="btn-clear" onClick={onClear} aria-label="Clear all transactions">
            Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="hist-empty">No transactions yet</p>
      ) : (
        <ul className="hist-list" role="list">
          {history.map((tx) => {
            const sym = CURRENCY_SYMBOLS[tx.currency];
            return (
              <li key={tx.txId}>
                <button
                  className="hist-item"
                  onClick={() => setSelected(tx)}
                  aria-label={`Transaction ${tx.txId.slice(0, 8)}, ${tx.status}, ${sym}${tx.amount}`}
                >
                  <div className="hist-left">
                    <div className="hist-top-row">
                      <span className="hist-amount mono">
                        {sym}{parseFloat(tx.amount).toFixed(2)}
                      </span>
                      <span className={`status-pill ${tx.status}`}>{tx.status}</span>
                    </div>
                    <span className="hist-txid mono">{tx.txId.slice(0, 18)}…</span>
                  </div>
                  <span className="hist-time">{formatTimestamp(tx.timestamp)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selected && (
        <TransactionDetail tx={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
