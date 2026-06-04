# Platform Targets

`skill:add` creates one canonical skill and thin adapters for common coding agents.

## Canonical

- `.agents/skills/<name>/SKILL.md` is the source of truth.
- `.agents/skills/<name>/agents/openai.yaml` contains UI metadata for Codex/OpenAI skill lists.

## Claude

- `.claude/skills/<name>/SKILL.md` mirrors the canonical skill.
- `.claude/commands/<name>.md` provides `/name` style invocation and points to the skill.

## Cursor

- `.cursor/rules/<name>.mdc` is generated with `description`, `globs`, and `alwaysApply`.
- Keep it short and agent-requested; detailed workflow belongs in the canonical skill.

## GitHub Copilot

- `.github/instructions/<name>.instructions.md` uses `applyTo: "**"`.
- `.github/copilot-instructions.md` stays compact and lists available project skills.

