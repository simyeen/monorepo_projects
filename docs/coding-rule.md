# Coding Rules

Day-to-day rules for this repository. Keep this file operational; put setup recipes in
`docs/playbooks/` and architecture decisions in ADRs.

## Stack

- Bun workspace with apps in `apps/*` and shared libraries in `packages/*`.
- Current app: `apps/ax-ui` (Next 16 App Router, React 19, Tailwind v4).
- Shared packages use `@repo/*` names and export TypeScript source directly.
- Strict TypeScript is checked with `tsgo`; formatting and linting use Biome 2.4.

## Commands

```bash
bun install
bun run dev
bun run build
bun run typecheck
bun run deprecationcheck
bun run lint
bun run lint:fix
```

## Dependency Rules

- Pin fragile shared versions in root `workspaces.catalog`.
- Apps and packages should reference catalog dependencies with `"catalog:"`.
- Next must run through Bun: app scripts use `bun --bun next ...`.
- Verify Bun compatibility before adding framework/runtime dependencies.

## Import Boundaries

- Allowed: `apps -> packages`, `packages -> packages`.
- Forbidden: `packages -> apps`.
- App packages must stay private entrypoints: do not add `exports` or `main` to app
  `package.json` files.
- When adding an app, append its bare name to the Biome `noRestrictedImports` group for
  `packages/**/*.{ts,tsx}`.

## App Structure

- `src/app/` owns App Router routes and route-local `_components/`.
- `src/lib/` owns app wiring and singletons, such as configured API clients.
- `src/features/<name>/` owns app-local product features. Use these slices only as needed:
  - `api/` — network/request functions, API-specific response parsing, and TanStack Query
    `queryOptions` / `mutationOptions` factories that pair keys with functions.
  - `hooks/` — React hook wrappers that execute feature query/mutation options.
  - `schemas/` — zod runtime contracts and types inferred directly from those schemas.
  - `types/` — pure TypeScript types that are not schema-derived.
  - `utils/` — pure feature-local helpers such as URL/path/search-param mapping.
  - `components/` — feature UI only. Cross-app primitives stay in `@repo/shared`.
- Feature slices may import from their own sibling slices, `src/lib`, and packages. They must not
  import from another feature unless that dependency has been promoted to `src/lib` or `@repo/shared`.

## Package Structure

- `packages/*` must not depend on app code or app environment.
- Shared packages expose TypeScript source through `package.json` `exports`.
- `@repo/shared` uses type-based slices for global infra:
  - `api/` for package-level API helpers (e.g. `createApiClient`, `createQueryClient`).
  - `components/` for non-atom shared React components (e.g. `QueryProvider`).
  - `logger/` for the project-standard logger (`consola`), exported as `@repo/shared/logger/logger`.
  - `utils/` for shared pure helpers (e.g. `cn`).
  - `styles/theme.css` for Tailwind v4 tokens exported as `@repo/shared/theme.css`.
- `@repo/kds` owns shadcn/ui atom components only:
  - `components/ui/*.tsx` → `@repo/kds/components/ui/*`. shadcn CLI add target;
    `components.json` aliases point here.
  - Reuse `@repo/shared/utils/cn`; do not duplicate utils into kds.
- Keep package wildcard exports single-extension. Do not rely on `["*.ts", "*.tsx"]` fallback arrays.
- Promote code to `@repo/shared` (infra) or `@repo/kds` (atom UI) when 2+ apps or 2+ features
  import the same primitive, hook, schema, util, or token. Keep it app-local until that bar is hit;
  do not pre-share for theoretical reuse.

## Components

- Prefer one component per file.
- Component filenames use kebab-case.
- When a folder has many related component files, make names scan from broad to narrow:
  `major-minor-detail.tsx` (for example, `settings-profile-avatar.tsx`).
- Every component must have a clear role/purpose comment.
- Do not extract code only for theoretical reuse. Keep non-reused pieces inline unless the file
  becomes too long or hard to scan; then split by a concrete readability boundary.

## Comments

- Every route file starts with a short block comment covering purpose, data source,
  server/client boundary, auth, and cache assumptions.
- Every exported function, hook, and React component has a concise intent comment or TSDoc.
- Single-sentence JSDoc should stay on one line: `/** 설명. */`.
- Explain WHY, constraints, invariants, side effects, and external contracts. Do not repeat
  obvious names or signatures.
- Any Biome suppression, magic number, timeout, or retry value must include a reason.
- Update comments with code. Remove stale comments immediately.

## Logging

- 표준 로거는 `@repo/shared/logger/logger` (consola). `console.*` 사용 금지 — Biome `noConsole` 규칙이 error로 막는다.
  - 이유: 서버/브라우저 동일 API + 추후 서버 수집기(pino 등) 교체 시 consumer 변경 없이 갈아끼우기 위해.
  - 사용: `import { logger } from "@repo/shared/logger/logger"` → `logger.info(...)`, `logger.error(...)`, `logger.withTag("feature").debug(...)`.
  - 예외 (raw `console.*` 허용 영역): `**/*.config.{ts,js,mjs,cjs}`, `**/next.config.ts`, `scripts/**`, `.agents/hooks/**`. CLI/빌드 컨텍스트라 consola 불필요.

## Quality Gates

- `noExplicitAny`, `noNonNullAssertion`, and React exhaustive deps are errors.
- Deprecation warnings are not allowed. Treat TypeScript `ts(6385)` diagnostics and
  library `@deprecated` APIs as build blockers, even when `tsc`/`tsgo` would otherwise pass.
  Update to the current API immediately; do not add wrappers, suppressions, or TODOs to keep
  deprecated calls alive.
- Use React 19 patterns intentionally. Prefer current primitives such as `useEffectEvent` and
  `useSyncExternalStore` when they fit the state/effect boundary better than older patterns.
- Run `bun run deprecationcheck` during code quality checks to catch editor-only TypeScript
  deprecation suggestions that `tsc`/`tsgo` do not fail on.
- Treat Next.js performance as part of implementation: avoid unnecessary client components,
  oversized bundles, unbounded dynamic rendering, and avoidable network waterfalls.
- TanStack Query is the default for client/server-state fetching and caching.
- Define reusable TanStack Query v5 options with `queryOptions` / `mutationOptions`; call those
  options from hooks instead of hand-writing `queryKey` / `queryFn` objects inline.
- Keep query/mutation keys as inline literal tuples (`["<feature>", "list", params] as const`)
  next to their options factory. Skip per-feature key-factory files (`*-keys.ts`) until 3+
  call sites duplicate the same key shape; promote to a factory only after that bar is hit.
- Tailwind v4 class names are the default styling mechanism.
- Do not hardcode reusable design values. Promote colors, spacing, radii, shadows, and similar
  values into tokens with a short comment when the reuse contract is not obvious.
- Prefer repo-local helpers and existing package APIs over new abstractions.
- Keep cross-app primitives, hooks, API helpers, schemas, types, utilities, and theme tokens in
  `@repo/shared` under type-based `src/*` slices.
- After finishing a task, do a code-review pass over the changed files before final response.
- Before finishing code changes, run the narrowest relevant check; for shared changes prefer
  `bun run typecheck`, `bun run lint`, and `bun run deprecationcheck`. Lint and tsgo TypeScript
  checks are mandatory after code changes; deprecationcheck is mandatory for code quality passes.
