# AGENTS — apps/ax-ui/src/lib

## Purpose

App wiring and singleton instances. Shared behavior should live in `packages/*`;
this folder binds those packages to `ax-ui` runtime config.

## History

- 2026-05-29 14:04 — Removed config/env indirection from api-client.
- 2026-05-29 13:42 — Clarified app wiring ownership after docs refresh.
