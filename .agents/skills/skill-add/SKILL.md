---
name: skill-add
description: "Create project-local AI skills and matching tool instructions in one pass. Use when the user asks for /skill-add, to add a reusable project skill, or to scaffold guidance for Codex, Claude, Cursor, GitHub Copilot, and similar repo-aware coding agents with YAML validation."
---

# Skill Add

Use this skill to add a project-level skill that future AI agents can discover and apply.

## Workflow

1. Convert the requested skill title to lowercase kebab-case under 64 characters.
2. Decide the trigger description first. It must explain what the skill does and when to use it.
3. Run the scaffold script from the repo root:

```bash
bun run skill:add <skill-name> "<trigger description>"
```

4. Edit `.agents/skills/<skill-name>/SKILL.md` until it contains only durable, task-specific workflow guidance.
5. Keep the canonical skill in `.agents/skills/<skill-name>/`. The script also creates:
   - `.claude/skills/<skill-name>/SKILL.md`
   - `.claude/commands/<skill-name>.md`
   - `.cursor/rules/<skill-name>.mdc`
   - `.github/instructions/<skill-name>.instructions.md`
   - an entry in `.github/copilot-instructions.md`
6. Run validation:

```bash
bun run skills:validate
```

7. If validation fails, fix the named file and rerun it before finishing.

## Authoring Rules

- Use only `name` and `description` in `SKILL.md` frontmatter.
- Always quote `description` as a YAML string. Colons, brackets, commas, and Korean text can make unquoted descriptions parse as maps or sequences in stricter parsers.
- Put activation details in `description`; body loads only after trigger.
- Prefer short workflows over broad policy. Move long examples to `references/`.
- Add scripts only for deterministic repeat work.
- Do not create README, changelog, or install docs inside a skill.
- Keep platform-specific files as thin pointers to the canonical skill.

## Script Notes

- `skill:add` refuses to overwrite existing files unless `--force` is passed.
- `skills:validate` parses all generated YAML frontmatter with `Bun.YAML.parse`.
- `skills:validate` also rejects unquoted `description:` lines in `SKILL.md` frontmatter.
- `skills:validate` checks `agents/openai.yaml` default prompts include `$<skill-name>` so shell expansion mistakes are caught.
- Cursor rules are generated as agent-requested rules with `alwaysApply: false`.
- Copilot path instructions use `applyTo: "**"` and point back to the canonical skill.

## Corrections

- 2026-05-29: `SKILL.md` frontmatter `description` must be quoted. Why: unquoted descriptions with punctuation can fail stricter YAML validation as `invalid type: sequence, expected a string`.
- 2026-05-29: Quote `$skill-name` in shell commands or edit `agents/openai.yaml` after generation. Why: unescaped `$doc-add` expands in the shell and becomes `-add`.
