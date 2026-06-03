# docs

Project-level documentation that applies across folders. Folder ownership and working history
belong in nearby `AGENTS.md` files, not here.

## Rules

- Keep each document short and factual.
- Update this index when adding, moving, or deleting docs.
- Use `docs/playbooks/` for setup or repeatable operational procedures.
- Use ADRs only for decisions that need durable context.

## Index

- [`coding-rule.md`](./coding-rule.md) — current coding rules, structure, import boundaries, and quality gates.
- [`security.md`](./security.md) — secrets, dependencies, client/server boundaries, logging, and audit checks.
- [`frontend-architecture.md`](./frontend-architecture.md) — rendering, folder responsibilities, data flow, and frontend import boundaries.
- [`component-spec.md`](./component-spec.md) — component placement, props, server/client boundary, and accessibility rules.
- [`state-management.md`](./state-management.md) — TanStack Query options, keys, mutations, URL/local state, and error handling.
- [`ui-rule.md`](./ui-rule.md) — tokens, styling, interaction states, responsiveness, and a11y baselines.
- [`playbooks/direnv-system-ca.md`](./playbooks/direnv-system-ca.md) — direnv setup for `NODE_USE_SYSTEM_CA=true`.

## Naming

- `adr-NNNN-*.md` — architecture decision records.
- `arch-*.md` — current architecture notes.
- `contract-*.md` — stable API/event contracts.
- `learning-YYYYMMDD-*.md` — incident learnings.
- `playbooks/*.md` — setup, automation, and repeatable procedures.
