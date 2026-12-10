# Component Development Workflow

How to add a component to `@wyliedog/ui` with the generator, what it creates, what you still have to do by hand, and how to check the result.

For the wider process (proposal, design review, pull request) see the Storybook page "Contributing / Workflows / Component Development Process" (`apps/storybook/stories/Contributing/Workflows/component-development.mdx`). For story conventions see `apps/storybook/STORY_AUTHORING_GUIDE.md`.

## 1. Generate the scaffold

```bash
# A primitive (Tier 1) component: --category is required
pnpm generate:component my-component --category=content-display

# A composition (Tier 2): --category is the name of a folder in apps/storybook/stories/Patterns
pnpm generate:component my-header --composition --category="Navigation Patterns"
```

The name must be lowercase kebab-case. The command stops with a message if you leave out `--category`, if the name, its story or any of its tokens already exist, or if the category is not valid.

Add `--dry-run` to see the files, edits and token entries it would write, without writing anything (`--json` prints the same as one JSON object). `--help` prints the usage.

Primitive categories (the key, and the Storybook folder it maps to):

| `--category=`       | Storybook folder    | Sidebar group       |
| ------------------- | ------------------- | ------------------- |
| `inputs-controls`   | `Inputs-Controls`   | Inputs & Controls   |
| `navigation`        | `Navigation`        | Navigation          |
| `layout-structure`  | `Layout-Structure`  | Layout & Structure  |
| `content-display`   | `Content-Display`   | Content Display     |
| `feedback-status`   | `Feedback-Status`   | Feedback & Status   |
| `overlays-popovers` | `Overlays-Popovers` | Overlays & Popovers |

Composition categories are the folders under `apps/storybook/stories/Patterns/` (for example `Navigation Patterns`, `Form Patterns`, `Page Compositions`). The script lists the valid ones in its error message.

### What it creates and changes

For a primitive named `my-component` (compositions use `src/compositions/` and `stories/Patterns/<category>/` instead):

| Path                                                                   | What                                                                                               |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `packages/ui/src/my-component.tsx`                                     | Component: `cva` variants, `cn`, `focusRingClasses`, `render` prop (`lib/render.ts`), `forwardRef` |
| `packages/ui/src/__tests__/my-component.test.tsx`                      | Vitest + Testing Library + `jest-axe` tests (a11y audit, render, className, ref, default variant)  |
| `apps/storybook/stories/Components/<Folder>/my-component.stories.tsx`  | Story with Default, AllVariants, States, WithInteractions, UsageExample                            |
| `packages/tokens/io/sync/components.light.json` and `.dark.json`       | The component's tokens, with descriptions (see below)                                              |
| `packages/ui/tsup.config.ts`                                           | New entry in `entryPoints`                                                                         |
| `packages/ui/package.json`                                             | New `exports["./my-component"]`                                                                    |
| `.size-limit.json` (primitives only)                                   | A `UI - My Component` budget entry at a 12 KB starting limit (see "Size budget" below)             |
| `packages/ui/src/index.ts` (compositions: `src/compositions/index.ts`) | New export line                                                                                    |

Then it runs Prettier and ESLint on the generated files, rebuilds the tokens (`pnpm --filter @wyliedog/tokens build`), regenerates the code syntax (`pnpm generate:code-syntax`) and runs `pnpm check:tokens`. It stops and prints the output if any of them fails.

The tokens it adds, so the scaffold passes `pnpm check:tokens` with no hand edits:

- `<name>.default.background`, `<name>.default.text`, `<name>.default.border` and `<name>.default.border-width`, aliasing `color.background.default`, `color.foreground.default`, `color.border.default` and `border-width.1`. The scaffold draws its border with the width token, because a bare `border` class fails `pnpm check:tokens`.
- For a composition, also `<name>.padding-x`, `<name>.padding-y` and `<name>.gap`, aliasing `space.200`. The scaffold uses them as `px-(--space-<name>-padding-x)` and so on, so a composition starts with no Tailwind scale values.

The aliases are placeholders to adjust. Rename or extend the tokens in `components.json` together with the classes.

The export map entry looks like this (the build emits ESM `.js`, CommonJS `.cjs`, and `.d.ts`/`.d.cts` types, not `.mjs`):

```json
"./my-component": {
  "types": "./dist/my-component.d.ts",
  "import": "./dist/my-component.js",
  "require": "./dist/my-component.cjs"
}
```

## 2. Finish what the generator leaves open

The scaffold is a starting point, not a finished component. It marks the gaps with `TODO` comments.

- **Tokens.** The generator added a starting set (`my-component.default.background`, `.text`, `.border`, `.border-width`, and spacing for a composition). Add the rest to the components token files in `packages/tokens/io/sync` with a `$description` and rebuild (`pnpm --filter @wyliedog/tokens build`); a component binds only to component tokens (`documentation/tokens/component-token-grammar.md`). Always write token-backed values as `-(--token-name)` (font sizes as `text-(length:--font-size-...)`) and never hardcode colors or spacing. See `documentation/tokens/naming-convention.md`. After you change a token, rebuild and run `pnpm generate:code-syntax`; `pnpm check:tokens` fails on a stale code-syntax file. Colors that sit on a background need a pair in `scripts/contrast-pairs.json`.
- **A component built from existing parts needs no generated tokens.** `NumberField` and `TagInput` are an `InputGroup` plus a `Button` or a `Badge`, so they take their border, fill, focus ring and sizes from those. For a component like that, delete the generated `<name>.default.*` tokens, their pair in `scripts/contrast-pairs.json` and the classes that use them, then rebuild the tokens and run `pnpm generate:code-syntax`. Add a token only where the new component draws something of its own, as `TagInput` does for its gap and the least width of its text field.
- **Role and semantics.** The scaffold renders a `div` with `role="group"` only so it passes the axe audit. Replace it with the right element or WAI-ARIA role, and add keyboard and state tests for that pattern. See `documentation/guides/accessibility-guide.md` (WCAG 2.2).
- **Variants and sizes.** Replace the single `default` variant. Look at `packages/ui/src/badge.tsx` and `button.tsx` for the house style: `cva` variants, token-backed classes, `compoundVariants` for interactive states, `useRenderElement` for `render`. Sizes are per component (for example `sm`/`md`/`lg`); there is no shared pixel-height scale.
- **Sub-components** are separate named exports (`Card`, `CardHeader`, `CardTitle`, ...), not dot notation.
- **Story.** Fill in the description text, real variants and states, and a meaningful `play` function.
- **Size budget.** The generator adds a `.size-limit.json` entry for a primitive (one entry per component, with `"ignore": ["react"]`) at a 12 KB starting limit. After `pnpm build`, run `pnpm size` and tighten the limit to the real size plus some headroom. A composition needs no entry of its own: the single `UI - Compositions` entry measures `compositions/index.js`, which covers them all.
- **README count.** The component count in `README.md` is checked against the story files by `pnpm check:docs`; update it when you add a component.

## 3. Develop with it running

```bash
pnpm --filter @wyliedog/ui dev          # tsup --watch and Tailwind CLI --watch for the package
pnpm --filter storybook dev             # Storybook at http://localhost:6006
```

Stories import from `@wyliedog/ui/<name>`, which resolves to the package's `dist`. If Storybook or its type check cannot find the new component, build the UI package first: `pnpm --filter @wyliedog/ui build`.

Import rules:

- Apps import per component: `import { Button } from "@wyliedog/ui/button"`, and the styles once: `import "@wyliedog/ui/styles"`.
- Inside `packages/ui`, import relatively (`./lib/utils`, `./button`), never `@wyliedog/ui/...`.
- Components live only in `packages/ui/src`; do not create components in the Storybook or showcase apps.

## 4. Test

```bash
pnpm --filter @wyliedog/ui test            # all UI tests (run with NODE_ENV unset)
pnpm --filter @wyliedog/ui test:watch
pnpm --filter @wyliedog/ui test:coverage   # thresholds: 80% statements, lines and functions; 70% branches
pnpm --filter @wyliedog/ui test:a11y       # only the *.a11y.test.tsx files
pnpm test                                  # every package, via Turborepo
```

Portalled components (menus, popovers, tooltips) are awkward in jsdom; `documentation/reference/testing-coverage.md` explains the skipped tests and how Storybook covers them. Story-level accessibility checks run in Storybook's test setup (Vitest, light and dark).

## 5. Check before you open the pull request

```bash
pnpm typecheck
pnpm lint            # includes eslint --max-warnings 0 for the UI package
pnpm --filter @wyliedog/ui lint:a11y
pnpm build
pnpm size            # needs a build; compares against .size-limit.json
pnpm check:docs      # README counts, doc links and token names
pnpm check:tokens    # token references, binding, px literals (check:units), raw values (check:raw-values) and design utilities (check:design-utilities)
```

`pnpm --filter @wyliedog/ui validate:tokens` lists token references in `packages/ui/src` that no token file defines. It ignores comments, and it exits non-zero when it finds an unknown reference.

## Troubleshooting

- **Component not in Storybook.** The story must be under `apps/storybook/stories/` and its `title` must start with `Components/<Sidebar group>/` or `Patterns/<category>/`. Restart the dev server after adding a file.
- **Cannot resolve `@wyliedog/ui/<name>`.** Build the UI package, and check that `packages/ui/package.json` has the export and `tsup.config.ts` has the entry.
- **Type errors in a story.** Usually the UI package has not been built since you added the component; build it, then re-run `pnpm --filter storybook typecheck`.
- **Stale output.** Delete `packages/ui/dist` and run `pnpm --filter @wyliedog/ui build`. Do not use `pnpm --filter @wyliedog/ui clean`: it also removes `node_modules`.
- **`pnpm check:docs` fails after adding a component.** Update the component count in `README.md`.
