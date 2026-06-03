# AGENTS — apps/ax-ui/src/features/post

## Purpose

Post feature slice example. CRUD request functions and TanStack Query option factories live in
`api/` (query/mutation keys are inline literal tuples — no separate key factory file);
React hook wrappers live in `hooks/`; zod contracts live in `schemas/`; URL helpers live
in `utils/`.

## History

- 2026-05-29 — Dropped `api/post-keys.ts`. Query/mutation keys are now inline literal tuples
  (`["post", "list", params]`, `["post", "mutation", "update", id]`, …) inside the
  matching `queryOptions` / `mutationOptions` factory; hooks invalidate via the literal
  list-root key `["post", "list"]`. **Why:** factory only paid off at >1 consumer per key —
  for a single feature it was indirection, not reuse. Re-introduce a factory only if 3+
  files start typing the same key shape.
- 2026-05-29 — Updated post CRUD to TanStack Query v5 `queryOptions` / `mutationOptions` factories.
- 2026-05-29 — Split post CRUD by Bulletproof slice boundary after initial single-file API draft.
