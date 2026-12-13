# Base UI is the primitive layer

Status: accepted on 2026-12-10. The owner read the Phase 0 findings of plan 226 and chose the full migration.

The accessible behaviour under every Wylie Dog component (focus, keyboard, dismissal, positioning, state attributes) comes from one headless primitive library. When this was decided that was Radix UI, through 26 `@radix-ui/*` packages in 27 files of `packages/ui/src`. The decision is to move to Base UI (`@base-ui/react`, one package, pinned to an exact version) and remove Radix at the end of the migration. Components keep their own API, tokens and look; the primitive is an implementation detail, as Radix was.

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
- Keep the libraries Base UI does not replace: `react-day-picker`, `react-resizable-panels`, `@tanstack/charts` (replaced `recharts`, 2026-12), `@tanstack/react-table`.

## Consequences

What Phase 0 measured on Switch, Tooltip and Dialog (Base UI 1.9.0):

- **State attributes change.** `data-state="open|closed|checked|unchecked"` becomes `data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-disabled`. The shared motion kinds and the forced-colors rules accept both during the migration (`styles/index.css`); the Radix selectors go in the last phase.
- **Motion works unchanged.** The shared `wd-motion-pop` kind runs on `data-open` and `data-closed`. Base UI waits for the close animation before it unmounts the popup, and the `ExitMotion` story pins that. `--transform-origin` is supplied by Base UI; it is allowlisted in the binding and token-reference checks.
- **Bundle size goes up by the library, not by our code.** The per-component budgets in `.size-limit.json` leave the primitive library out (`ignore`), as they always did for Radix, so they measure our own code and are unchanged: Switch 9.71 kB (was 9.63), Dialog 11.65 (11.63), Tooltip 9.12 (9.06). The library has its own entry, "Base UI floor", which bundles the three together with Base UI: 53.65 kB brotli against a 56 kB limit. Compared like for like with Radix (one bundle of the same three components with each library included): 36.75 kB to 51.66 kB, +14.9 kB (+41%). The floor is Base UI's core, its utilities and Floating UI; it is shared, so each component that moves adds little, and the floor entry grows as components join it. (Phase 0 first reported per-component failures. That was a measurement mistake: the Radix figures excluded Radix and the Base UI figures included Base UI.)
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

### Phase 2 additions (simple stateful primitives)

- Accordion triggers no longer rove with the arrow keys; Tab moves between them.
- Tabs keep activate-on-focus. A disabled tab stays in the arrow-key order and is announced as disabled, but is never selected.
- ToggleGroup items are buttons with `aria-pressed`, in both single and multiple mode.
- The Slider thumb is a native range input (`min`, `max`, `aria-valuenow`).
- ScrollArea drops `type` and `scrollHideDelay`; the scrollbar shows whenever content overflows.
- `asChild` is `render` on Badge, Card and SidebarMenuButton. Server-renderable components use the hook-free `renderElement`; client components use `useRenderElement`.
- Combined floor for every migrated component so far: 79.4 kB brotli, limit 82 kB.

### Phase 3 additions (overlays)

- Drawer moves from `vaul` to Base UI's Drawer, so no Radix remains behind it. Swipe responds to touch only.
- `dismissible={false}` is kept by cancelling the change event for outside press, Escape and swipe.
- AlertDialog Cancel still takes the opening focus.
- HoverCard keeps `openDelay` and `closeDelay` on the root and hands them to its triggers.
- Popover and HoverCard content take the Positioner's props; `PopoverAnchor` is replaced by the `anchor` prop.
- Tooltip's Provider is optional.
- Combined floor for every migrated component so far: 98.6 kB brotli, limit 100 kB.

### Phase 4 additions (menus and Select)

- Menu items use `onClick` and `closeOnClick`; Radix's `onSelect` is gone. Labels are plain divs.
- Select reads each item's value and text from its children so the trigger shows the chosen label before first open.
- NavigationMenu places its panel against the open trigger; the panel is mounted only while open.
- Base UI Select keeps a hidden list in the page after the trigger has had focus.
- Menubar `loop` is `loopFocus`; ContextMenu has no `modal` or `dir`.
- Combined floor for every migrated component so far: 132.5 kB brotli, limit 135 kB.

### Phase 5 additions (what Base UI adds)

- Form and FormField are Base UI's Form and Field; our context stays the source of invalid and required state.
- InputOTP is a row of real inputs (`validationType` replaces `pattern`); NumberField is a textbox announced as a number
  field; Combobox puts its search field in the popup.
- New components: Meter, Toolbar, Fieldset and Autocomplete.
- Combined floor for every migrated component: 162.3 kB brotli, limit 165 kB.

### Phase 6 additions (Radix removed)

- All 24 `@radix-ui/*` dependencies are out of `packages/ui/package.json`. `pnpm check:primitives` now fails on any `@radix-ui` import (source, stories, tests, showcase) or dependency entry in any package manifest; the old baseline ratchet and its file are gone.
- `check:docs` rejects the word "Radix" in prose, stories and token descriptions outside this folder, dated history (`testing-coverage.md`, the archive, case studies) and one competitor list; `scripts/check-docs.config.json` names the exceptions.
- Command was the last holdout: `cmdk` pulled four Radix packages underneath (`@radix-ui/react-dialog`, `react-id`, `react-primitive`, `react-compose-refs`). It is replaced by Base UI's Autocomplete drawn inline, so `pnpm-lock.yaml` holds no `@radix-ui` package at all. `pnpm check:primitives` also reads the lockfile, so a library that brings Radix back underneath fails the check.
- State helpers in `lib/test-utils.ts` read Base UI attributes only. The shared motion kinds, the forced-colors switch rules, the `--radix-*` allowances in the token and binding checks, and the `data-state` classes in the docs lost their Radix forms. The component generator scaffolds `render` (through `lib/render.ts`) instead of `asChild` and `Slot`.
- The compare tool's selectors for Hover Card and Navigation Menu moved from `[data-radix-popper-content-wrapper]` to Base UI's `[data-base-ui-portal]` and `[role=presentation]` structure. They were checked against the rendered DOM, not by a `compare:ui` run.
