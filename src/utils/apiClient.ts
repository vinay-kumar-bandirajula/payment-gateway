// src/utils/apiClient.ts
import type { GatewayResponse, PaymentPayload } from '@/types';

const TIMEOUT_MS = 6000;
const GENERIC_SERVER_ERROR = 'Payment request was rejected by the server. Please try again.';

function isGatewayResponse(value: unknown): value is GatewayResponse {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<GatewayResponse>;
  return (
    typeof candidate.ok === 'boolean' &&
    (candidate.status === 'success' ||
      candidate.status === 'failed' ||
      candidate.status === 'timeout') &&
    (candidate.reason === undefined || typeof candidate.reason === 'string')
  );
}

async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const data: unknown = await res.json();
    if (isGatewayResponse(data) && data.reason) return data.reason;
  } catch {
    // Keep user-facing failures friendly even when the server returns HTML/text.
  }

  return GENERIC_SERVER_ERROR;
}

export async function submitPayment(payload: PaymentPayload): Promise<GatewayResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!res.ok) {
      const reason = await parseErrorResponse(res);
      return { ok: false, status: 'failed', reason };
    }

    const data: unknown = await res.json();
    if (isGatewayResponse(data)) return data;

    return { ok: false, status: 'failed', reason: GENERIC_SERVER_ERROR };
  } catch (err: unknown) {
    clearTimeout(timer);
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, status: 'timeout', reason: 'Request timed out after 6 seconds' };
    }
    // Network / other errors
    return { ok: false, status: 'failed', reason: 'A network error occurred. Please check your connection.' };
  }
}
