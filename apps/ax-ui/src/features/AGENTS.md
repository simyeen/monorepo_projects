# AGENTS — apps/ax-ui/src/features

## Purpose

App-local product features. Each feature follows Bulletproof-style slices: `api`,
`components`, `hooks`, `schemas`, `types`, and `utils` as needed.

## History

- 2026-05-29 — Query/mutation keys stay inline as literal tuples next to their
  `queryOptions` / `mutationOptions` factory. Do not introduce a per-feature `*-keys.ts`
  factory file unless 3+ call sites repeat the same key shape. **Why:** for a single
  feature the factory is indirection without reuse; the literal tuple is the source of
  truth and TanStack Query hashes it structurally.
- 2026-05-29 — Clarified slice ownership: `api/` owns request functions and TanStack Query option factories, `hooks/` owns React hook wrappers, `utils/` owns feature-local pure helpers.
