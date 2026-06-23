# Catch / SafeOps — Prototype

A standalone, **local-only** prototype of the Catch / SafeOps **Object Model v1.2**
and a read-only viewer that proves the model works.

## What this is

- An append-only **ActivityEvent** log as the source of truth, with current
  state **derived** by pure functions (projections).
- A read-only proof viewer at **`/lab/catch-model-viewer`** that selects from
  seed reports and renders model-derived views. It performs **no** create,
  edit, or delete.
- The full model test suite (`vitest`).

## Prototype boundaries

These boundaries are enforced in the model layer, not painted on in the UI:

- **Local-only.** No backend, no network persistence.
- **Simulated sync** only. No real synchronization service.
- **Simulated immutable record.** Illustrative, not a certified system of record.
- **Illustrative severity only.** A decision-support model, **not** a certified
  risk methodology.
- **No emergency dispatch.**
- **No compliance certification.**
- **No real PII.** Anonymous reporting removes identity from the record layer.
- **No capture UI yet.** This repo intentionally ships no reporting/capture flow.

## Indexing

The entire prototype is marked **`noindex, nofollow`** until public positioning is
intentionally decided. The `/lab/catch-model-viewer` route additionally declares
its own `robots: { index: false, follow: false }` metadata, and is not linked
from any public navigation.

## Scripts

```bash
npm install
npm run typecheck   # tsc --noEmit
npm run test        # vitest run (model test suite)
npm run build       # next build
npm run dev         # local dev server
```

## Stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Vitest.
