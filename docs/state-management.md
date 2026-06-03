# State Management

Rules for managing state in `apps/ax-ui`. Current scope covers server state (TanStack Query),
local component state, and URL state. Update this file when a global client store (Zustand,
Redux, Jotai) or a form library is adopted.

## State Categories

- **Server state** — data owned by an API. Use TanStack Query.
- **URL state** — anything that should survive reload or be shareable. Use route params and
  search params.
- **Local UI state** — ephemeral, single-component concerns. Use `useState` / `useReducer`.
- **Form state** — controlled inputs and validation. Use React 19 form primitives
  (`useActionState`, `useFormStatus`) unless a form library is explicitly adopted.
- Do not introduce a global client store for cases that fit the categories above.

## TanStack Query

- Define reusable options with `queryOptions` / `mutationOptions` in
  `features/<name>/api/*`. Pair the key with the function in the same factory.
- Hooks in `features/<name>/hooks/*` execute those options. Components consume hooks, not
  options or `useQuery` directly.
- Do not hand-write `{ queryKey, queryFn }` objects inside components or hooks.
- Configure the shared client in `@repo/shared/api/query`. App-local overrides go in
  `src/lib`, not inside features.
- Use `enabled` to gate dependent queries instead of conditional hook calls.
- Prefer `useSuspenseQuery` in Server Components / Suspense boundaries; use `useQuery` when
  loading/error UI is rendered inline.

## Query Keys

- Keep keys as inline literal tuples next to the options factory:
  `["<feature>", "list", params] as const`.
- Key order: feature → scope (`list` / `detail` / `infinite`) → parameters.
- Skip per-feature key-factory files (`*-keys.ts`) until 3+ call sites duplicate the same key
  shape. Promote to a factory only after that bar is hit.
- Invalidate by prefix (`["post"]`, `["post", "list"]`); do not invalidate by full key when a
  prefix is enough.

## Mutations

- Define mutations with `mutationOptions` and consume them through hooks.
- On success, invalidate the narrowest affected query prefix; do not invalidate the whole
  cache.
- Use optimistic updates only when the rollback path is implemented. Always restore previous
  data in `onError`.
- Do not retry unsafe mutations (POST/PUT/PATCH/DELETE) by default.
- Surface user-facing error messages from the mutation hook, not from the request function.

## URL State

- Read search params with the App Router APIs. Write them through a typed helper in
  `features/<name>/utils/*` (see `post-search-params.ts`).
- Validate incoming search params with zod before use.
- Do not duplicate URL state into local component state; derive from the URL.

## Local State

- Keep state as close to its only consumer as possible.
- Lift state only when 2+ siblings read or write it.
- Derive values during render instead of syncing them with `useEffect`.
- Use `useReducer` when transitions form a small finite state machine; otherwise `useState`.

## Caching & Freshness

- Set `staleTime` per query based on data volatility; document the choice in a one-line comment
  when it differs from the default.
- Set `gcTime` only when the default causes measurable memory or refetch pressure.
- Do not disable `refetchOnWindowFocus` globally; opt out per-query with a reason.

## Error Handling

- Throw from request functions on non-2xx; let TanStack Query own the error state.
- Render errors with route-level `error.tsx` for fatal failures and inline messages for
  recoverable ones.
- Do not expose raw upstream error bodies to the UI. Map to a user-safe message in the hook or
  options factory.

## Quality Gates

- `bun run lint`, `bun run typecheck`, and `bun run deprecationcheck` after state changes.
