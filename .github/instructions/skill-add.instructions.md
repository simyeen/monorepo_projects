---
applyTo: "**"
---

# Skill Add

Use when the request asks for `/skill-add` or adding a reusable project AI skill.

Canonical workflow: `.agents/skills/skill-add/SKILL.md`.

Run `bun run skill:add <skill-name> "<trigger description>"`, then `bun run skills:validate`.

Always quote `description` in `SKILL.md` frontmatter.

