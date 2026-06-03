# UI Rule

Visual and interaction rules for `apps/ax-ui`. Current scope covers Tailwind v4 + `@repo/kds`
atoms. Update this file when a dedicated design system, dark mode, or i18n surface is added.

## Tokens

- All reusable design values (color, spacing, radius, shadow, typography) come from
  `@repo/shared/theme.css` via Tailwind v4 `@theme`.
- Do not hardcode hex, rgb, or arbitrary `px` values for reusable concepts. One-off
  layout-local values are allowed with a short comment explaining why they are not promoted.
- Promote a value to a token when 2+ components or 2+ features use it.

## Styling

- Tailwind v4 utility classes are the default styling mechanism.
- Compose conditional classes with `cn` from `@repo/kds/utils/cn`.
- Variants for atoms live in `class-variance-authority` next to the component in `@repo/kds`.
- Do not write global CSS outside `apps/ax-ui/src/app/globals.css` and
  `@repo/shared/styles/theme.css`.
- Do not use inline `style={{ ... }}` for static values; use a class. Inline styles are
  allowed only for dynamic, runtime-computed values (e.g. transforms).

## Layout & Spacing

- Use the token spacing scale; do not introduce ad hoc gaps.
- Prefer flex/grid utilities over absolute positioning unless overlap is required.
- Keep container widths consistent per route; define them at the layout level.

## Typography

- Use token-driven text utilities (`text-sm`, `font-medium`, …) — do not set arbitrary
  `font-size` or `line-height`.
- One heading hierarchy per route. `h1` is set by the route's top-level layout/page.

## Color & Theme

- Use semantic tokens (`bg-surface`, `text-muted`, `border-subtle`) instead of palette names
  when available.
- Status colors (success, warning, danger, info) must come from tokens. Do not invent
  per-component status colors.

## Interaction States

- Every interactive element defines visible states for: default, hover, focus-visible,
  active, disabled.
- `focus-visible` must be visible against the surrounding surface; do not remove the focus
  ring without replacing it.
- Async actions surface their state: loading (busy + disabled), success (toast or inline),
  error (inline message). Do not silently swallow errors.
- Buttons that trigger destructive actions require a confirmation step or are visually
  distinct.

## Empty / Loading / Error UI

- Every data-bound view defines three states: empty, loading, error.
- Use route-level `loading.tsx` for full-segment loads; use inline skeletons for in-page
  panels.
- Empty states explain what is missing and the next action.
- Error states show a user-safe message and a retry affordance when the failure is
  recoverable.

## Responsiveness

- Mobile-first: base utilities target the smallest viewport; scale up with `sm: md: lg: xl:`.
- Do not hide critical actions on small screens; reflow them.
- Touch targets are at least 40×40 logical pixels.

## Motion

- Use Tailwind transition utilities; keep durations short (≤ 200ms) for UI feedback.
- Respect `prefers-reduced-motion`. Do not animate purely decorative effects when reduced
  motion is requested.

## Accessibility

- Color contrast must meet WCAG AA for text and essential UI.
- Do not communicate state with color alone; pair with icon, text, or shape.
- Form fields have associated labels (visible or `aria-labelledby`). Error messages are
  programmatically linked via `aria-describedby`.
- Modals, popovers, and menus follow the WAI-ARIA pattern for their role
  (focus management, escape to close, return focus on close).

## Anti-patterns

- Do not duplicate `@repo/kds` atoms with slightly different styling. Extend variants in the
  atom instead.
- Do not introduce a new icon set when one is already in use.
- Do not gate UI behind layout shifts (avoid CLS from late-loading fonts, images without
  dimensions, or async-injected banners).

## Quality Gates

- `bun run lint` after UI changes. Visually review hover/focus/disabled and the three data
  states (empty/loading/error) before final response.
