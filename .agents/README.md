# .agents

Shared agent assets for this repository.

- `hooks/auto-doc-log.ts` — opt-in helper for explicit durable `AGENTS.md` notes.
- `skills/project-doc-refresh/` — local skill for checking and updating project documentation against the live repo.
- `skills/git-push/` — local skill for composing a Conventional Commits message and pushing to the current branch's upstream.

Claude Code still reads `.claude/settings.json`; no write hook is configured by default.
