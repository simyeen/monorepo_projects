---
name: "doc-update"
description: "Audit, refresh, and compact project documentation against the live repository. Use when the user invokes /doc-update, asks to update existing docs, remove legacy or stale documentation, sync docs with current files, or compact overly long AI-facing guidance to only what future agents need."
---

# Doc Update

Canonical workflow: `.agents/skills/doc-update/SKILL.md`.

Use this skill to make project docs match the current repository and stay compact.

Input: `/doc-update [existing document or scope; if omitted, audit all project docs]`

Remove stale content, compact long sections, preserve only durable constraints and exact commands, then run `bun run skills:validate`.

