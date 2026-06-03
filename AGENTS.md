# bun-setup-poc — AGENTS

## Project

Bun workspace with one Next 16 App Router app (`apps/ax-ui`) and shared
packages under `packages/*` (`@repo/shared` infra/utils, `@repo/kds` shadcn-based
design-system atoms).

Core stack: React 19, TypeScript strict, Biome 2.4, tsgo, Tailwind v4, zod, ky,
TanStack Query 5.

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

`.envrc` only exports `NODE_USE_SYSTEM_CA=true`; setup lives in
[`docs/playbooks/direnv-system-ca.md`](./docs/playbooks/direnv-system-ca.md).

## Docs

- Start at [`docs/README.md`](./docs/README.md).
- Current coding rules live in [`docs/coding-rule.md`](./docs/coding-rule.md).
- Use `docs/playbooks/` for setup, automation, and repeatable procedures.
- Use folder-local `AGENTS.md` files for ownership, constraints, decisions, and gotchas that
  future agents need.
- Use `.agents/skills/project-doc-refresh` when docs must be synced to live repo structure.

## Conventions

- Root `workspaces.catalog` pins shared dependency versions; workspaces consume them with
  `"catalog:"`.
- Next app scripts run through `bun --bun next ...`.
- Apps may import packages. Packages may import packages. Packages must not import apps.
- App package names are bare (`ax-ui`); shared libraries use `@repo/*`.
- App `package.json` files must not add `exports` or `main`.
- New app names must be added to the Biome `noRestrictedImports` group for package code.
- Apps consume workspace TypeScript source through `next.config.ts` `transpilePackages`.
- Follow the day-to-day rules in `docs/coding-rule.md` for folder ownership, comments, and checks.
- App feature folders use Bulletproof-style slices. `api/` owns request functions plus TanStack
  Query `queryOptions` / `mutationOptions`; React hook wrappers belong in `hooks/`;
  feature-only pure helpers belong in `utils/`.
- Deprecated APIs are never acceptable. Run `bun run deprecationcheck` during code quality
  checks and replace `ts(6385)` / `@deprecated` usage instead of suppressing it.

## Shared Packages

Both `@repo/shared` and `@repo/kds` follow the same export convention: public API lives
only in `package.json` `exports` via per-folder wildcards (no barrel). Folder layout is
split by file extension so wildcard targets stay single-extension (Node `exports` resolves
to the first matching path only — array fallback for missing `.ts`/`.tsx` is NOT
spec-compliant and breaks in Bun/Next prod builds; see
[hirok.io/posts/package-json-exports](https://hirok.io/posts/package-json-exports)).

- `@repo/shared` — global infra: API clients, providers, Tailwind v4 theme.
  - `src/api/*.ts` → `@repo/shared/api/*` — `.ts` only (e.g. `createApiClient`, `createQueryClient`).
  - `src/components/*.tsx` → `@repo/shared/components/*` — non-atom React components (e.g. `QueryProvider`).
  - `src/styles/theme.css` → `@repo/shared/theme.css` — Tailwind v4 `@theme` entrypoint.
- `@repo/kds` — Korean Design System: shadcn/ui atom components + UI 전용 유틸. shadcn CLI add 대상.
  - `src/components/*.tsx` → `@repo/kds/components/*` — atom 컴포넌트 (e.g. `ui/button`).
  - `src/utils/*.ts` → `@repo/kds/utils/*` — UI 유틸 (e.g. `cn` — clsx + tailwind-merge).
  - `components.json` aliases: `components`/`ui`/`utils`/`lib` 전부 `@repo/kds/*` 를 가리킨다.
  - shared 에 의존하지 않음 — 디자인 시스템은 self-contained.
  - Future `hooks/` / `schemas/` / `types/` follow the same single-extension rule and require
    a new wildcard entry in `exports`.
  - If a slice ever needs both `.ts` and `.tsx`, add two wildcards for that slice only:
    `"./api/*": "./src/api/*.ts"` plus `"./api/*.tsx": "./src/api/*.tsx"`. Convention: `.ts`
    imports omit the extension, `.tsx` imports must include `.tsx` (the more specific pattern
    matches and resolves correctly).

## Per-folder AGENTS.md

Each source folder can have a short `AGENTS.md` with only:

- `## Purpose` — 1-3 lines describing what the folder owns.
- `## History` — latest-first durable notes only: decisions, constraints, gotchas, migrations,
  or follow-up context that is not obvious from git history.
- **Misunderstandings & self-corrections**: when you (the agent) discover that you misread
  the code, the convention, a constraint, or an API contract — and a human or the build
  corrected you — record the corrected fact under `## History` of the most relevant folder.
  Phrase it as the true rule plus a one-line **Why:** so the next agent does not repeat the
  mistake. Skip it only if the correction is already obvious from the code, types, or tests.

The helper at `.agents/hooks/auto-doc-log.ts` is opt-in and no-ops unless a caller provides
an explicit `AGENTS_DOC_NOTE`; `.claude/settings.json` has no write hook configured by
default.

## Doc Update Policy

Two-track. No automatic per-edit hook (would be noise; agent judgment needed).

**Track 1 — inline, agent-judged.** During work, when an edit introduces something durable
that a future agent will not see from code or git alone, immediately update the nearest
`AGENTS.md`. Triggers:

- self-correction after human/build feedback (already required above)
- new convention, constraint, or ownership boundary
- non-obvious decision (chose A over B for reason X)
- migration or rename that affects how the folder is read
- gotcha / footgun discovered

Do not log: routine edits, bug fixes obvious from diff, refactors with no behavioral change,
or anything already documented in `docs/coding-rule.md`.

**Track 2 — periodic sweep.** Run `/doc-update` (skill at `.agents/skills/doc-update/`)
before opening a PR and after any session that touched 5+ files or moved/renamed structure.
The skill audits docs against live repo, removes stale references, and compacts drift.

`CLAUDE.md` is a symlink to this file for Claude-specific discovery.
