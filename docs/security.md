# Security

Security rules for this repository. Current scope has no auth, database, payments, file upload,
or admin surface; update this file when those areas are added.

## Secrets

- Never commit real API keys, signing keys, service account JSON, `.p8`, `.p12`, or `.env*`
  values.
- Use dummy values only in examples such as `.env.example`.
- Do not write secrets, tokens, personal data, or private key paths into logs, docs, or
  folder-local `AGENTS.md` history.

## Environment

- Keep app environment access close to the runtime code that needs it.
- Prefer `NEXT_PUBLIC_*` only for values that must be visible in browser bundles.
- Browser-exposed values must use `NEXT_PUBLIC_*`; server-only values must not cross into client
  bundles.

## Dependencies

- Before adding a dependency, check necessity, maintenance status, license fit, Bun compatibility,
  and Next.js compatibility.
- Prefer small, proven libraries for security-sensitive behavior.
- Review lockfile changes to confirm only intended packages changed.
- Run package vulnerability checks with Bun audit after dependency changes:

  ```bash
  bun audit
  bun audit --audit-level=high
  ```

- Treat CVE ignores as temporary exceptions. If `bun audit --ignore=<CVE-ID>` is used, document
  the reason, owner, and removal condition in the relevant PR or issue.

## Next.js Boundaries

- Default to Server Components. Add `"use client"` only for browser APIs, local interactive state,
  or client-only providers.
- Verify that server-only modules, secrets, and privileged code are not imported by client
  components.
- Route Handlers must validate untrusted input with zod or an equivalent schema before use.
- Error responses should not expose stack traces, raw upstream errors, tokens, internal URLs, or
  environment details.

## API And Network

- Do not call user-provided URLs directly. Use an allowlist when external destinations can vary.
- Prefer `@repo/shared/api/client` for timeout, retry, and error-message behavior.
- Validate external responses before using them in UI or business logic.
- Keep retry counts bounded and avoid retrying unsafe mutations by default.

## Logging

- Logs must not include tokens, cookies, authorization headers, service account content, private
  keys, or personal data.
- Separate user-facing error messages from internal debugging detail.
- Remove temporary debug logs before finishing a task.

## UI

- Do not inject raw HTML. Any `dangerouslySetInnerHTML` use must include sanitization and a comment
  explaining the trust boundary.
- Links that open a new tab must use `rel="noreferrer"` unless there is a documented reason not to.
- Keep design tokens in shared theme/config where reuse is expected; avoid ad hoc security- or
  status-related colors that drift from reviewed tokens.

## Review Checklist

- No secrets, credentials, private paths, or personal data are present in the diff.
- Client/server boundaries are correct.
- User input and external responses are validated.
- Errors and logs do not expose internal details.
- New dependencies are justified and compatible.
- Package CVE/audit status was checked after dependency changes.
- `bun run lint` and `bun run typecheck` pass after code changes.
