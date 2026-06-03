# direnv + System CA

Expose `NODE_USE_SYSTEM_CA=true` when entering the repo so Node and Bun-backed tooling can
trust macOS system keychain CAs such as corporate roots or HTTPS inspection roots.

## Setup

1. Install direnv.

   ```bash
   brew install direnv
   ```

2. Add the zsh hook to `~/.zshrc`.

   ```bash
   eval "$(direnv hook zsh)"
   ```

3. Open a new shell or source the file.

   ```bash
   source ~/.zshrc
   ```

4. Allow this repo.

   ```bash
   direnv allow
   ```

## Repo Files

- `.envrc` is committed and exports `NODE_USE_SYSTEM_CA=true`.
- `.envrc.local` is ignored for personal overrides.
- `.direnv/` is ignored.

## Verify

```bash
echo "$NODE_USE_SYSTEM_CA"
bun --bun -e 'console.log(process.env.NODE_USE_SYSTEM_CA)'
```

Both commands should print `true`.

## Troubleshooting

- `.envrc is blocked`: run `direnv allow`.
- Variable is missing: verify the shell hook is loaded in the current shell.
- Older Node ignores this variable: use Node 22.10+ or fall back to `NODE_EXTRA_CA_CERTS`.
- Bun-specific TLS failure: verify Bun version first, then use `NODE_EXTRA_CA_CERTS` if needed.
