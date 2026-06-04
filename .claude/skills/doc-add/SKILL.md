---
name: "doc-add"
description: "Add durable AI-facing project documentation from a user-provided note. Use when the user invokes /doc-add or asks to record new guidance, corrected assumptions, setup quirks, local conventions, gotchas, ownership notes, or future-agent context in the nearest appropriate AGENTS.md or docs file."
---

# Doc Add

Canonical workflow: `.agents/skills/doc-add/SKILL.md`.

Use this skill when the user provides new information that future AI agents should reference.

Input: `/doc-add [content to add or modify for future AI agents]`

Write the note to the smallest durable scope: nearest `AGENTS.md`, `docs/` for user-facing docs, or `~/.codex/memo.md` only for cross-project context.

