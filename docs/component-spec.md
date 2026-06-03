# Component Spec

Rules for writing React components in `apps/ax-ui` and `packages/kds`. Current scope covers
function components only; update this file when class components, RSC-only primitives, or
compound-component patterns are introduced.

## Placement

- Route-local UI lives in `src/app/<route>/_components/`.
- Feature UI lives in `src/features/<name>/components/`.
- Cross-feature atoms live in `@repo/kds/components/ui/*`.
- Cross-feature non-atom (providers, layout wrappers) live in `@repo/shared/components/*`.
- Promote to a shared package only after 2+ apps or 2+ features import the same primitive.

## File Layout

- One component per file.
- Filenames use kebab-case (`settings-profile-avatar.tsx`).
- When a folder has many related components, names scan broad → narrow:
  `major-minor-detail.tsx`.
- Component name is PascalCase and matches the file's purpose.
- Default export only for route segment files (`page.tsx`, `layout.tsx`, `error.tsx`,
  `loading.tsx`). All other components use named exports.

## Component Header

- Every exported component has a concise intent comment or TSDoc explaining role and any
  non-obvious constraint (server/client boundary, required provider, side effects).
- Route files start with the block comment defined in `docs/coding-rule.md`.

## Props

- Define props as a named `type` next to the component (`type FooProps = { ... }`).
- Required by default; mark optional only when the component has a real default behavior.
- No `any`, no non-null assertions. Discriminated unions over boolean prop matrices.
- Event handlers use `onAction` naming (`onSubmit`, `onSelect`, `onClose`).
- Do not spread unknown props (`{...rest}`) unless the component is a thin wrapper around a
  single DOM element and the comment says so.
- `children` is typed as `React.ReactNode` only when the component truly accepts arbitrary
  content; otherwise use a specific slot prop.

## State & Effects

- Lift state only when 2+ siblings need it. Otherwise keep it local.
- Derive state instead of syncing it with `useEffect`.
- Use React 19 primitives intentionally: `useEffectEvent` for non-reactive callbacks,
  `useSyncExternalStore` for external stores, `useActionState` / `useFormStatus` for form work.
- Effects must list every reactive dependency. React exhaustive-deps is an error.

## Server vs Client

- Default to Server Component. Add `"use client"` only when required.
- Client components must not import server-only modules or read server-only env.
- Do not pass non-serializable values (functions, class instances, Dates without conversion)
  across the boundary.

## Styling

- Tailwind v4 classes are the default.
- Use design tokens from `@repo/shared/theme.css`; do not hardcode reusable values.
- Use `@repo/kds/utils/cn` for conditional class composition.
- Variants belong in `class-variance-authority` next to the atom in `@repo/kds`.

## Accessibility

- Every interactive element has an accessible name (visible label, `aria-label`, or
  `aria-labelledby`).
- Keyboard support matches the role: buttons activate on Enter/Space, dialogs trap focus,
  menus support arrow keys.
- Use semantic elements (`button`, `a`, `nav`, `main`) before reaching for `role=`.
- Icon-only buttons require `aria-label`.

## Anti-patterns

- Do not extract a component only for theoretical reuse. Keep it inline until a concrete
  readability or reuse boundary appears.
- Do not wrap `@repo/kds` atoms in app-local "enhanced" versions without a documented reason.
- Do not return JSX from helpers outside `components/`. Helpers stay pure.

## Quality Gates

- `bun run lint` and `bun run typecheck` after component changes.
