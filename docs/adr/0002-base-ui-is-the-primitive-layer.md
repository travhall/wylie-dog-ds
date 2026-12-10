# Base UI is the primitive layer

Status: proposed. It becomes accepted when the owner signs off the Phase 0 findings of plan 226.

The accessible behaviour under every Wylie Dog component (focus, keyboard, dismissal, positioning, state attributes) comes from one headless primitive library. Today that is Radix UI, through 26 `@radix-ui/*` packages in 27 files of `packages/ui/src`. The decision is to move to Base UI (`@base-ui/react`, one package, pinned to an exact version) and remove Radix at the end of the migration. Components keep their own API, tokens and look; the primitive is an implementation detail, as Radix is today.

## Context

- Base UI reached 1.0 on 2025-12-11 and ships a minor roughly monthly. It is built by people from Radix, Floating UI and MUI, and MUI funds it full time.
- The primitives the gap list needs (Combobox, Autocomplete, Number Field, OTP Field, Meter, Field, Fieldset, Drawer, Toolbar) land in Base UI. Radix still ships fixes (releases on 2026-12-04, 2026-12-06 and 2026-12-07) but no new primitives.
- shadcn/ui made Base UI its default in July 2026. Adopters who know shadcn will meet Base UI conventions.
- This repo is a forkable Foundation with one stack (see ADR 0001), so there is no reason to support both libraries the way a multi-consumer registry does.

## Decision

- Base UI is the only primitive layer. Radix is removed, not kept as an option.
- `asChild` becomes `render`. There is no `asChild` shim: the packages are workspace-only, so there are no consumers to protect.
- Wrappers hide Base UI's extra parts (`Portal`, `Positioner`, `Backdrop`, `Popup`) so an adopter still writes `<TooltipContent>` and `<DialogContent>`. No sub-part dot notation.
- Pin `@base-ui/react` to an exact version and read the release notes on every bump.
- Keep the libraries Base UI does not replace: `cmdk`, `react-day-picker`, `react-resizable-panels`, `recharts`, `@tanstack/react-table`.

## Consequences

What Phase 0 measured on Switch, Tooltip and Dialog (Base UI 1.9.0):

- **State attributes change.** `data-state="open|closed|checked|unchecked"` becomes `data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-disabled`. The shared motion kinds and the forced-colors rules accept both during the migration (`styles/index.css`); the Radix selectors go in the last phase.
- **Motion works unchanged.** The shared `wd-motion-pop` kind runs on `data-open` and `data-closed`. Base UI waits for the close animation before it unmounts the popup, and the `ExitMotion` story pins that. `--transform-origin` is supplied by Base UI; it is allowlisted in the binding and token-reference checks.
- **Bundle size goes up, not down.** Measured with `pnpm size` (brotli, with dependencies): Switch 9.63 to 15.0 kB, Dialog 11.63 to 33.55 kB, Tooltip 9.06 to 39.96 kB. Bundled together the three go from 36.75 to 51.66 kB (+14.9 kB, +41%). The floor is Base UI's core, its utilities and Floating UI; it is shared, so the per-component cost falls as more components move, but the budgets in `.size-limit.json` need a deliberate reset.
- **Peer dependencies are fine.** `date-fns` and `@date-fns/tz` are optional peers, used only by Base UI's date components; nothing we ship pulls them in.
- **API differences the wrappers absorb or document:**
  - `className` may be a function of state; our wrappers accept a string so `cn()` can merge it.
  - Switch and other native-button primitives need `nativeButton` and `render={<button />}` to stay a button (the default is a span); the `id` and `value` then land on the button or the hidden input accordingly.
  - Handlers receive `(value, eventDetails)`, so a test that asserts `toHaveBeenCalledWith(true)` needs a second argument.
  - Tooltip `delayDuration` on Root becomes `delay` on the Provider or the Trigger.
  - Dialog `onOpenAutoFocus` becomes `initialFocus`; `onEscapeKeyDown` and `onInteractOutside` become `onOpenChange` with `eventDetails.reason` and `disablePointerDismissal`.
  - The Tooltip popup has no `role="tooltip"` and the trigger gets no `aria-describedby`. The wrapper adds the role; triggers need an `aria-label`, as Base UI documents.
  - Dialog adds focus-guard spans; Tab order in tests needs `waitFor`, and the browser-based Storybook run is the real contract.
- **Radix claims must be updated** across the README, glossary, Storybook, showcase and guides in the last phase; `check:docs` gains a rule against "Radix" outside ADRs.
- **Forks** that customised Radix classes or `data-state` selectors need migration notes, shipped with the phase that changes the component.
