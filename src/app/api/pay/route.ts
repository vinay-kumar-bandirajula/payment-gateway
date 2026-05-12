// src/app/api/pay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import type { GatewayResponse, PaymentPayload } from '@/types';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest): Promise<NextResponse<GatewayResponse>> {
  let body: PaymentPayload;
  try {
    body = (await req.json()) as PaymentPayload;
  } catch {
    return NextResponse.json(
      { ok: false, status: 'failed', reason: 'Invalid request body' },
      { status: 400 }
    );
  }

  if (!body.txId || !body.number || !body.amount) {
    return NextResponse.json(
      { ok: false, status: 'failed', reason: 'Missing required payment fields' },
      { status: 400 }
    );
  }

  // Simulate processing delay (~2s base)
  await sleep(2000);

  const rand = Math.random();

  // ~60% success
  if (rand < 0.6) {
    return NextResponse.json({ ok: true, status: 'success' });
  }

  // ~25% failure with a reason
  if (rand < 0.85) {
    const reasons = [
      'Insufficient funds',
      'Card declined by issuer',
      'Transaction limit exceeded',
      'Card blocked for international transactions',
    ];
    const reason = reasons[Math.floor(Math.random() * reasons.length)];
    return NextResponse.json({ ok: false, status: 'failed', reason });
  }

  // ~15% timeout — respond after 8 seconds (frontend will abort at 6s)
  await sleep(6000);
  return NextResponse.json({ ok: false, status: 'timeout', reason: 'Gateway timeout' });
}
