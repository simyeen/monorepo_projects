# /skill-add

Use `.claude/skills/skill-add/SKILL.md`, then the canonical workflow in `.agents/skills/skill-add/SKILL.md`.

Expected input:

```text
/skill-add <skill-name> <trigger description>
```

Run:

```bash
bun run skill:add <skill-name> "<trigger description>"
bun run skills:validate
```

