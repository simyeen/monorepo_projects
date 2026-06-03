# bun-setup-poc

Bun workspace for a Next 16 App Router app plus shared `@repo/*` packages.

## Layout

```text
apps/ax-ui/                    Next app, Bun runtime
  src/app/                     App Router root layout and page
  src/features/post/           Bulletproof-style feature slice example
  src/lib/                     app singletons and wiring
packages/shared/               infra: API/Query client wiring, providers, utils, Tailwind theme
packages/kds/                  Korean Design System: shadcn/ui atom components (shadcn CLI add target)
docs/                          project docs and playbooks
.agents/                       shared agent hooks and local skills
.claude/settings.json          Claude Code hook bridge to `.agents`
```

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

## Notes

- Root `workspaces.catalog` pins shared dependency versions.
- Apps depend on shared packages with `workspace:*` and catalog dependencies with `"catalog:"`.
- Next app scripts run through `bun --bun next ...`.
- Feature folders keep request functions and TanStack Query option factories in `api/`, React hook
  wrappers in `hooks/`, runtime contracts in `schemas/`, and pure feature helpers in `utils/`.
- Current coding rules live in [`docs/coding-rule.md`](./docs/coding-rule.md).
