---
name: "skill-add"
description: "Create project-local AI skills and matching tool instructions in one pass. Use when the user asks for /skill-add, to add a reusable project skill, or to scaffold guidance for Codex, Claude, Cursor, GitHub Copilot, and similar repo-aware coding agents with YAML validation."
---

# Skill Add

Canonical workflow: `.agents/skills/skill-add/SKILL.md`.

Use this skill to add a project-level skill that future AI agents can discover and apply.

Run:

```bash
bun run skill:add <skill-name> "<trigger description>"
bun run skills:validate
```

Important correction: always quote `description` in `SKILL.md` frontmatter.

