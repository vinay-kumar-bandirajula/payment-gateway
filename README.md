# Payment Gateway UI

A fully-featured Payment Gateway UI built with Next.js 14 (App Router) + TypeScript, as a frontend assignment submission.

## Tech Stack

- **Next.js 14** – App Router, Server Components, Route Handlers
- **TypeScript** – strict mode, no `any`
- **Zustand** – global state (payment lifecycle + transaction history)
- **IBM Plex Mono + Syne** – via `next/font/google`

## Features

| Requirement | Implementation |
|---|---|
| Real-time per-field validation | `src/utils/validation.ts` + touched state in `usePayment` |
| Card auto-format + type detection | `src/utils/cardUtils.ts` |
| Live card preview | `src/components/CardPreview.tsx` |
| Full payment lifecycle | Zustand store + `StatusScreen` component |
| Mock gateway API | `src/app/api/pay/route.ts` (60% success / 25% fail / 15% timeout) |
| AbortController 6s timeout | `src/utils/apiClient.ts` |
| Retry logic (max 3 attempts) | `usePayment` hook, attempt counter in store |
| Idempotency via `crypto.randomUUID()` | Generated once per transaction in `usePayment.pay()` |
| Transaction history + localStorage | Zustand `persist` middleware |
| Accessible (aria-describedby, focus management) | `CardInput`, `StatusScreen` |
| Responsive (375px–1280px) | CSS Grid + media queries in `globals.css` |
| No double submissions | Button disabled during `processing` state |

## Folder Structure

```
src/
├── app/
│   ├── api/pay/route.ts      # Mock gateway Route Handler
│   ├── globals.css           # Design system + all styles
│   ├── layout.tsx            # Root layout, fonts
│   └── page.tsx              # Entry page
├── components/
│   ├── CardInput.tsx         # All form inputs with validation
│   ├── CardPreview.tsx       # Live card preview
│   ├── PaymentForm.tsx       # Form shell + submit button
│   ├── StatusScreen.tsx      # Processing / Success / Failed / Timeout
│   └── TransactionHistory.tsx # History list + detail modal
├── hooks/
│   └── usePayment.ts         # All payment flow logic
├── store/
│   └── paymentStore.ts       # Zustand store (persisted history)
├── types/
│   └── index.ts              # All TypeScript interfaces
└── utils/
    ├── apiClient.ts          # fetch wrapper with AbortController
    ├── cardUtils.ts          # Card formatting, detection, symbols
    └── validation.ts         # Form validation logic
```

## Setup

```bash
# Install dependencies
npm install

# Run in development
npm run dev

# Open http://localhost:3000

# Type-check
npm run type-check

# Build for production
npm run build
```

## State Management Choice: Zustand

**Why Zustand over Redux Toolkit:**
- Less boilerplate — no slices, reducers, or `createAsyncThunk` for a single-domain app
- First-class `persist` middleware for localStorage without extra wiring
- Selector pattern with `usePaymentStore` keeps components lean
- The payment flow is a single concern; Zustand's flat store model maps cleanly to it

Redux Toolkit would be preferable for larger apps with multiple domains, complex async flows (RTK Query), or team conventions around Redux DevTools.

## Gateway Simulation

`POST /api/pay` (server-side random):
- **60%** → `{ ok: true, status: "success" }`
- **25%** → `{ ok: false, status: "failed", reason: "<reason>" }`
- **15%** → 8-second delay (frontend AbortController fires at 6s → timeout)

## Assumptions

1. CVV is masked (`type="password"`) and never stored or sent to a real backend
2. Card number stored in formatted form (`4242 4242…`) in state; raw digits only used for validation/detection
3. History persisted to localStorage under key `pg_history` via Zustand persist
4. Retry re-uses the same `txId`; the history entry is updated in-place rather than duplicated
5. Currency list: INR, USD, EUR, GBP (easily extensible in `cardUtils.ts`)

## What I'd Improve Given More Time

- **Animations**: Framer Motion for status transition animations
- **E2E tests**: Playwright tests covering the full payment flow and all three outcomes
- **Unit tests**: Jest + Testing Library for validation utils and the `usePayment` hook
- **Theming**: Light/dark mode toggle
- **Real network resilience**: Exponential back-off on retry, network status detection
- **Receipt**: A downloadable PDF receipt on success
- **Better card art**: SVG card brands (Visa/MC/Amex official-style marks)
- **Internationalisation**: i18n for error messages and labels
