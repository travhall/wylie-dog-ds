# Wylie Dog Design System

A design-to-code front end workflow you fork and make your own: 67 components, OKLCH-based design tokens, Storybook documentation, and the automated guardrails that keep code and tokens honest.

[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3-blue?style=flat-square)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-19.3-blue?style=flat-square)](https://react.dev/)
[![Storybook](https://img.shields.io/badge/Storybook-10.6-ff4785?style=flat-square)](https://storybook.js.org/)
[![Storybook Docs](https://img.shields.io/badge/Docs-Storybook-FF4785?style=flat-square)](https://wyliedogstorybook.com)

## Overview

Wylie Dog is a **Foundation**: a repository you fork and own, not a package you install. Change the tokens, the components and the structure to your own preference; the guardrails tell you when a change breaks a rule. It is built with React 19, Tailwind CSS 4 and Radix UI primitives. Tokens use the OKLCH color space with P3 wide-gamut support and are stored as W3C DTCG files. The standard here is a three-tier primitive → semantic → component hierarchy, but the token files are yours to structure. Terms are defined in the [glossary](GLOSSARY.md).

It is built for solo designer-developers and very small teams, and it doubles as a portfolio project with one maintainer.

The repo includes:

- **`@wyliedog/ui`** — 67 React components with TypeScript, tree-shakeable individual exports
- **`@wyliedog/tokens`** — OKLCH design tokens built with Style Dictionary, output as CSS variables and TypeScript
- **Storybook** — interactive documentation for all components and foundations, deployed to Netlify
- **Showcase** — a reference Next.js site showing what you can build with the components; safe to delete
- **Guardrails** — automated checks for token structure, token binding, contrast, focus, accessibility, docs drift and bundle size

## Guardrails

The point of a design-to-code workflow is that code cannot quietly drift from the design. Guardrails are automated checks that fail the build when it does: a component that uses a raw value instead of a token, a color pair that stops being readable, a doc that quotes a token that no longer exists. They run in CI and on commit, and you tune or extend them for your system.

See the [guardrails catalog](documentation/guides/guardrails.md) for each check, how to run it and how to tune it.

## Monorepo Structure

```
wylie-dog-ds/
├── packages/
│   ├── tokens/           # @wyliedog/tokens — OKLCH design tokens
│   ├── ui/               # @wyliedog/ui — React component library
│   ├── eslint-config/    # Shared ESLint configuration
│   └── typescript-config/ # Shared TypeScript configuration
└── apps/
    ├── storybook/        # Component documentation (Storybook 10.6)
    ├── showcase/         # Next.js demo application
    └── figma-plugin/     # Token Bridge, experimental
```

Managed with pnpm workspaces and Turborepo. Package manager: `pnpm@10.28.2`.

## Tech Stack

| Tool               | Version |
| ------------------ | ------- |
| React              | 19.3    |
| TypeScript         | 6.0     |
| Tailwind CSS       | 4.3     |
| Storybook          | 10.6    |
| Vite               | 8.4     |
| Next.js (showcase) | 16.5    |
| Vitest             | 5.1     |
| Turborepo          | 2.11    |
| Style Dictionary   | 5.6     |
| Radix UI           | various |
| pnpm               | 10.28.2 |

## Getting Started

**Prerequisites:** Node.js 22+, pnpm 10+

Use the **Use this template** button on GitHub (or fork), then clone your copy:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
pnpm install

# Start all packages in development mode
pnpm dev

# Or start specific apps
pnpm dev:storybook    # Storybook at http://localhost:6006
pnpm dev:showcase     # Next.js showcase at http://localhost:3001
```

### Making it yours

Fork the repo or use it as a template, then follow [Make it yours](documentation/guides/make-it-yours.md): rename the package scope, swap the brand tokens, and remove what you do not need.

### Using the components

`@wyliedog/ui` and `@wyliedog/tokens` are not published to npm ([why](docs/adr/0001-foundation-not-published-packages.md)). You use them as workspace packages inside your fork (see `apps/showcase` and `apps/storybook`), for example:

```json
{ "dependencies": { "@wyliedog/ui": "workspace:*" } }
```

```tsx
import "@wyliedog/ui/styles";
import { Button } from "@wyliedog/ui/button";
import { Card } from "@wyliedog/ui/card";
import { Badge } from "@wyliedog/ui/badge";
```

Each component is individually exported for tree-shaking. You can also import from the barrel:

```tsx
import { Button, Card, Badge } from "@wyliedog/ui";
```

## Components

67 components across six categories. Each has a named export, TypeScript types, and a Storybook story.

### Inputs & Controls

`Autocomplete` `Button` `ButtonGroup` `Checkbox` `ColorPicker` `Combobox` `DatePicker` `Fieldset` `FileUpload` `Form` `Input` `InputGroup` `InputOTP` `Label` `NativeSelect` `NumberField` `RadioGroup` `Select` `Slider` `Switch` `TagInput` `Textarea` `Toggle` `ToggleGroup` `Toolbar`

### Layout & Structure

`AspectRatio` `Card` `CardGrid` `Collapsible` `FeatureGrid` `Resizable` `ScrollArea` `Separator` `Tabs`

### Navigation

`Breadcrumb` `Command` `Menubar` `NavigationMenu` `Pagination` `Sidebar`

### Content Display

`Accordion` `Avatar` `Badge` `Calendar` `Carousel` `Chart` `DataTable` `Icon` `Kbd` `Table` `Typography`

### Overlays & Popovers

`AlertDialog` `ContextMenu` `Dialog` `Drawer` `DropdownMenu` `HoverCard` `Popover` `Sheet` `Tooltip`

### Feedback & Status

`Alert` `Empty` `Meter` `Progress` `Skeleton` `Spinner` `Toast`

### Compositions

Higher-level layout components: `PageLayout` `SiteHeader` `SiteFooter` `SectionHero` `SectionFeatures`

### Generating a New Component

```bash
pnpm generate:component <name>
```

This scaffolds the component file, test file, and Storybook story, and updates the package exports.

## Token System

Tokens live in `packages/tokens` as the workspace package `@wyliedog/tokens`. It is not published to npm.

### Architecture

Tokens follow a three-tier hierarchy:

1. **Primitive** — raw OKLCH color values, spacing scale, type scale, etc.
2. **Semantic** — role-based aliases (e.g. `color.background.primary`, `color.foreground.inverse`) with light and dark mode values
3. **Component** — component-specific tokens referencing semantic tokens (e.g. `badge.default.background`)

### Color System

All colors are defined in OKLCH, which provides perceptually uniform lightness steps and supports the P3 wide-gamut color space. Color palettes include named scales (e.g. `fiery-coral`, `polar-night`, `sandcastle`) mapped to semantic roles.

### Token Pipeline

```
packages/tokens/
├── io/
│   ├── sync/          # The token contract: standard DTCG files plus a resolver (version controlled)
│   │   ├── primitive.json
│   │   ├── semantic.json
│   │   └── components.json
│   └── processed/     # Normalized token files (generated)
├── dist/              # Build output — CSS, JS, type declarations
├── scripts/           # Build and processing scripts
└── style-dictionary.config.js
```

Build runs: `process-token-io.js` → Style Dictionary → font loaders → TypeScript types.

### Token Outputs

```bash
# Import CSS variables
import "@wyliedog/tokens/tokens.css";          # All primitive tokens
import "@wyliedog/tokens/semantic-light.css";   # Semantic tokens, light mode
import "@wyliedog/tokens/semantic-dark.css";    # Semantic tokens, dark mode

# Import TypeScript values
import { colors } from "@wyliedog/tokens";
import { color, space } from "@wyliedog/tokens/hierarchical";
import { cssVars } from "@wyliedog/tokens/css-vars";
```

### Token Commands

```bash
pnpm --filter @wyliedog/tokens build        # Full build
pnpm --filter @wyliedog/tokens process-io   # Normalize sync files → processed
pnpm --filter @wyliedog/tokens audit        # Audit token usage
pnpm --filter @wyliedog/tokens test:tokens  # Validate token structure
```

## Storybook

Storybook is deployed to Netlify from `apps/storybook/storybook-static`.

**Live docs:** [https://wyliedogstorybook.com](https://wyliedogstorybook.com)

Stories are organized into:

- **Foundations** — Design Tokens, Design Principles, Accessibility Guidelines
- **Components** — all 67 components, grouped by category
- **Patterns** — Form Patterns, Navigation Patterns, Layout Patterns, Data Patterns, Feedback Patterns, Authentication Patterns, Page Compositions, Responsive, Overview
- **Showcase** — real-world usage examples

Addons: `@storybook/addon-a11y`, `@storybook/addon-docs`, `@storybook/addon-vitest`, `@storybook/addon-links`.

Visual regression tests run with Playwright: `pnpm --filter storybook test:visual`.

## Figma

The token files in `packages/tokens/io/sync` are standard W3C DTCG 2025.10, with a resolver file that says which files apply in Light and Dark, so a tool that reads DTCG token files can sync them with Figma (the modes need a resolver-aware tool). `apps/figma-plugin` holds Token Bridge, an experimental sync plugin that reads and writes this layout and is not ready for outside use. A supported release is planned, with no date.

## Development Workflow

### Scripts (run from repo root)

```bash
# Development
pnpm dev                        # Start all packages
pnpm dev:storybook              # Storybook only (port 6006)
pnpm dev:showcase               # Next.js app only (port 3001)

# Building
pnpm build                      # Build all packages
pnpm --filter @wyliedog/ui build        # Build component library only
pnpm --filter @wyliedog/tokens build    # Build tokens only

# Quality
pnpm lint                       # Lint all packages
pnpm lint:a11y                  # Accessibility linting
pnpm test                       # Run all tests
pnpm test:a11y                  # Accessibility tests
pnpm test:coverage              # Tests with coverage
pnpm test:watch                 # Tests in watch mode
pnpm format                     # Prettier format

# Scaffolding
pnpm generate:component <name>  # Scaffold a new component

# Performance
pnpm perf                       # Lighthouse + bundle checks
pnpm size                       # Bundle size report (size-limit)
```

### CI/CD

GitHub Actions workflows run on PRs and pushes to `main`:

| Workflow                | Trigger                           | Purpose                      |
| ----------------------- | --------------------------------- | ---------------------------- |
| `build.yml`             | PR / push                         | Build all packages           |
| `test.yml`              | PR / push                         | Full test suite              |
| `lint.yml`              | PR / push                         | Lint all packages            |
| `size.yml`              | PR / push                         | Bundle size enforcement      |
| `lighthouse.yml`        | PR / push                         | Lighthouse performance audit |
| `rebuild-tokens.yml`    | push to `main` (token sync files) | Token rebuild                |
| `figma-plugin-test.yml` | PR / push                         | Plugin test suite            |

Storybook is deployed to Netlify on every push. Config: `netlify.toml`.

### Token Usage in Components

Use the `-(--token-name)` arbitrary Tailwind syntax for any token-backed value. Do not substitute hardcoded Tailwind scale values.

```tsx
// Correct — token-backed
className = "bg-(--color-background-primary) text-(--color-foreground-inverse)";

// Incorrect — hardcoded scale
className = "bg-blue-500 text-white";
```

## Contributing

Pull requests are welcome for bug fixes, accessibility fixes and documentation. New components and token changes need an issue first. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE) for details.
