# Frontend Architecture

Frontend architecture rules for `apps/ax-ui`. Keep this file operational; put setup recipes in
`docs/playbooks/` and decision history in ADRs. Current scope covers the Next 16 App Router app
only; update this file when a second app or a non-Next surface is added.

## Stack

- Next 16 App Router, React 19, Tailwind v4.
- Bun runtime for dev/build/start (`bun --bun next ...`).
- Shared infra in `@repo/shared`; atom UI in `@repo/kds`.
- TanStack Query 5 for client/server-state; zod for runtime contracts; ky for HTTP.

## Rendering

- Default to Server Components. Add `"use client"` only for browser APIs, local interactive state,
  or client-only providers.
- Do not pass non-serializable values across the server/client boundary.
- Use Suspense and streaming for slow data; do not block the route on a single slow source.
- Prefer route-level data fetching over deeply nested client fetches.
- Avoid unbounded dynamic rendering. Mark a route static unless it must be dynamic.

## Folder Responsibilities

- `src/app/` — App Router routes, layouts, route-local `_components/`. Route files start with the
  block comment defined in `docs/coding-rule.md`.
- `src/lib/` — app wiring and singletons (configured API client, providers). No business logic.
- `src/features/<name>/` — product features as Bulletproof-style slices
  (`api/ hooks/ schemas/ types/ utils/ components/`).
- Cross-feature primitives must be promoted to `src/lib` or `@repo/shared` before reuse.

## Data Flow

- Network calls live in `features/<name>/api/*` as request functions plus
  `queryOptions` / `mutationOptions` factories.
- Hooks in `features/<name>/hooks/*` consume those options. Components consume hooks.
- Validate external responses with zod schemas from `features/<name>/schemas/*` before use.
- Server Components fetch via the shared API client; client components fetch via TanStack Query
  hooks. Do not call `fetch` ad hoc inside components.

## Import Boundaries

- Allowed: `app -> features`, `app -> lib`, `app -> packages`,
  `features -> lib`, `features -> packages`.
- Forbidden: `features -> features`, `lib -> features`, `lib -> app`, `packages -> app`.
- Route segments must not import another route's internals; promote shared pieces to `src/lib`
  or `@repo/shared`.

## Performance

- Keep client bundles small: avoid importing server-only or node-only modules from client files.
- Prefer dynamic `import()` for heavy, interaction-gated UI.
- Co-locate `loading.tsx` / `error.tsx` per route segment that owns its own data.
- Avoid client/server fetch waterfalls. Parallelize independent requests with `Promise.all` or
  prefetching.
- Memoize only with measured cause. Do not add `useMemo` / `useCallback` for primitive values.

## Quality Gates

- `bun run lint`, `bun run typecheck`, and `bun run deprecationcheck` after frontend changes.
- After finishing a task, do a code-review pass over the changed files before final response.
