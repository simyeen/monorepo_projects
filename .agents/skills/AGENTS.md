## Purpose

Project-local AI skills and thin adapters for coding agents.

## History

- 2026-06-04: In `/git-push`, diagnose `pre-push` hook failures before SSH/auth when both appear in one push output. Why: hook failure can block push and produce secondary Git remote/auth text that misleads triage.
- 2026-05-29: `SKILL.md` frontmatter `description` values must be quoted strings. Why: unquoted descriptions with punctuation can be parsed by stricter YAML validators as a sequence or map instead of a string.
- 2026-05-29: `agents/openai.yaml` `interface.default_prompt` must include the literal `$<skill-name>`. Why: shell commands can expand `$doc-add` into `-add` unless escaped or single-quoted.
