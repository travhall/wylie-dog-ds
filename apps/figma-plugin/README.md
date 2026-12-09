# Token Bridge - Figma Plugin

**Synchronize design tokens between Figma Variables and a GitHub repository**

[![Tests](https://github.com/travishall/wylie-dog-ds/workflows/Figma%20Plugin%20Tests/badge.svg)](https://github.com/travishall/wylie-dog-ds/actions)
[![Version](https://img.shields.io/badge/version-0.2.0-blue)](CHANGELOG.md)

---

## Overview

Token Bridge moves design tokens between Figma Variables and token JSON files in a GitHub repository. It exports Figma variables to JSON, pushes them to GitHub (directly or as a pull request), pulls them back, shows a per-token review before either one writes, and imports token files in several common formats.

### Key Features

- **Push and pull with GitHub** - Authenticate with a personal access token; push directly to a branch or open a pull request; pull remote changes into Figma variables
- **Conflict detection** - Compares local variables with remote files and lets you keep the Figma value, keep the GitHub value, or choose a value by hand, per token or in bulk
- **Import with format detection** - Detects W3C DTCG, Tokens Studio, Style Dictionary (flat and nested) and Wylie Dog native files, with a generic fallback, and shows a transformation summary before importing
- **Export** - Downloads one JSON file per variable collection, or pushes them to the repository
- **Safe export** - Variables the exporter cannot represent are left out and listed in a dismissible notice (see [docs/API.md](docs/API.md))
- **Two tabs** - **Tokens** (browse collections, export) and **Sync** (GitHub, import from file, pull and push)
- **Accessibility and dark mode** - Keyboard navigation and a dark theme that follows the system color scheme

---

## Quick Start

### Installation

```bash
# Install dependencies (from repo root)
pnpm install

# Navigate to plugin
cd apps/figma-plugin

# Build, then rebuild on change (reload the plugin in Figma to pick up changes)
pnpm dev
```

### Load in Figma

1. Open the Figma desktop app
2. Go to **Plugins** → **Development** → **Import plugin from manifest**
3. Select `manifest.json` from `apps/figma-plugin/`
4. Plugin appears in **Plugins** → **Development** → **Token Bridge**

---

## Supported Token Formats

Import auto-detects the format of a file. Detection is a heuristic score per format; the adapter with the highest score is used, and a transformation summary is shown before anything is imported.

| Format                      | Import | Export | Notes                                                                            |
| --------------------------- | ------ | ------ | -------------------------------------------------------------------------------- |
| **W3C DTCG**                | ✅     | ✅     | Standard nested format with `$type` / `$value`; the sync folder's format         |
| **Wylie Dog native**        | ✅     | ✅     | The earlier layout: one collection per file with `modes` and a flat variable map |
| **Tokens Studio**           | ✅     | -      | Flat and grouped exports                                                         |
| **Style Dictionary Flat**   | ✅     | -      | Flat dot-notation keys                                                           |
| **Style Dictionary Nested** | ✅     | -      | Hierarchical structure                                                           |
| **Generic JSON**            | ✅     | -      | Fallback when nothing else matches                                               |

A push writes the layout the token folder already has: standard W3C DTCG token files plus a merged `tokens.resolver.json` when the folder has a resolver (`packages/tokens/io/sync` does), otherwise one native `<collection>.json` per collection. A push never switches a folder's layout, and it leaves out, and reports, any token that cannot be written as DTCG. A download holds the native collection object. The adapters live in `src/plugin/variables/adapters/`; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Authentication

Token Bridge authenticates with a GitHub personal access token (PAT). There is no server component; the plugin talks to the GitHub API directly.

1. Create a **fine-grained** token (the setup screen links to a pre-filled form): under "Repository access" choose "Only select repositories" and pick your token repository, and under "Repository permissions" set **Contents** to "Read and write". It can reach only that repository.
2. Paste the token into the plugin when connecting to GitHub. The last wizard step says what it found, for example 7 token files in `tokens/`.

A classic token with the `repo` scope also works, but it can reach every repository you can, so a fine-grained token is the safer choice.

The token also reads a **private** repository: every file is read through the API with it (the public `raw.githubusercontent.com` host takes no token and answers 404 for a private repository).

You can revoke the token at any time from GitHub settings. See [Security](#security) for where it is stored.

---

## Features

### Reviewing a Push or Pull

Push and Pull never write anything until you have seen what they will change. Pressing either one opens a **review** (a modal), and nothing is sent or imported until you confirm it. The review is always shown; when nothing would change it says so and offers only **Close**.

- **What a row shows**: the token name grouped by collection, what happens (changed, added, removed, renamed), old to new value, a color swatch for colors, every mode when a token has several, and notes when the type or description changed. A filter appears above 8 rows, and long lists load 100 at a time.
- **Push** (Figma to GitHub): lists what GitHub will gain, change or lose. In pull-request sync mode a banner says it opens a pull request and nothing changes on the branch until it is merged, and the button reads "Open pull request" instead of "Push to <branch>". Only changes that would lose something on GitHub block a Push: GitHub edits Figma lacks, or tokens changed on both sides to different values. Those open the per-token conflict list; one-sided Figma edits go straight to the review. With no baseline every difference still opens the conflict list. A first push to an empty path has nothing to protect and goes to the review.
- **Pull** (GitHub to Figma): lists what Figma will gain, change, lose or have overwritten. Variables that exist only in Figma are deleted by a Pull (it uses the "replace" strategy), so they appear under "Will be removed from Figma" and **Pull stays disabled until you tick the acknowledgement**. Edits you made in Figma since the last sync are marked "Overwrites your Figma edit", with a **Push first** shortcut.
- **Picker scopes** (Pull and the overview): scopes are derived from token names, not stored in the token JSON, and every import re-applies them, so a Pull can change them even when no token differs (for example after the scope rules change). The review lists them in a "Picker scopes will change" section, grouped by transition ("42 variables: all pickers → font size") with the variable list behind each group. The plugin thread reports each variable's current scopes beside the tokens (`localScopes` in the `local-tokens-exported` message, never inside the token objects), and the UI compares them, ignoring order, with what `inferScopes` gives the incoming tokens. Pull can be confirmed when there are token rows or scope rows; with neither it says "Nothing to pull". Push never lists scopes and never writes them, and the sync baseline hashes ignore them. On the Sync tab the status stays "Up to date" for tokens and adds a line "N variables' picker scopes will change on Pull", and the overview reads "Tokens match, but N variables' picker scopes differ" instead of "in sync". Scopes are the only setting the token diff cannot see: descriptions, the original type and modes already show as token changes.
- **Text styles** (Pull and the overview): linked text styles whose line height or letter spacing differs from what their tokens give are the second derived setting a Pull writes; they get a "Text styles will change" group in the same review, with styles that have no link listed read-only. Pull can be confirmed when there are token rows, scope rows or text style rows. See [Text styles follow their tokens](#text-styles-follow-their-tokens).
- **Text styles from the definitions file** (Pull and the overview, when "Text styles" is ticked in the Sync tab's Styles section): the styles Token Bridge creates and keeps from `packages/tokens/io/styles/text-styles.json` are a third group in the same "Text styles" section: "Text styles will be created (N)", "Text styles will be updated (N)" with the changes, and read-only notes for styles left alone. See [Text styles from the definitions file](#text-styles-from-the-definitions-file).
- **Choose per token** (Pull): opens the conflict list, where each difference can **Keep Local** (the Figma value), **Take Remote** (the GitHub value), or be set by hand, per token or in bulk. The list is virtualized. The detection logic is in `src/plugin/sync/`.
- **Changes summary**: when a pull's import finishes, a summary lists every token changed, added or removed in Figma (old and new value, per mode when several). After a per-token pull it also has a collapsed "Kept as in Figma" list.
- **Review changes** button: the status card shows one once a check has finished (on open, or after Refresh). It opens a read-only overview that names Figma's and GitHub's value side by side, so you can look before choosing Push or Pull.
- **Mark as synced**: if Figma and GitHub already match but no sync is on record, the Pull review offers this to record the current state as the baseline without changing anything.

The review is built from the same comparison as the status card (`src/plugin/sync/sync-diff.ts`), so the numbers agree. What Push and Pull write to GitHub and Figma is unchanged; the review is a gate in front of them.

### Sync status and the sync baseline

The Sync tab tells you which side changed since the last sync, not just that the two sides differ. A plain Figma-versus-GitHub diff cannot do that: a rename in Figma looks the same as a change on GitHub, and it once showed "1 local, 3 remote" for a rename nobody had touched on GitHub.

After every successful **direct Push** or **Pull**, the plugin records a **baseline**: for each token, a hash of how Figma exported it and a hash of how GitHub held it at that moment. The status check then compares Figma with its own recorded hash and GitHub with its own, so the two export formats are never compared with each other. Each token ends up in one state:

| Figma vs baseline | GitHub vs baseline           | Shown as                        |
| ----------------- | ---------------------------- | ------------------------------- |
| changed           | same                         | **to push** (Push sends it)     |
| same              | changed                      | **to pull** (Pull brings it in) |
| changed           | changed, to different values | **conflict**                    |
| changed           | changed, to the same value   | nothing (converged)             |
| same              | same                         | nothing                         |

- **When it checks**: the Sync tab checks by itself when it opens, so the card never shows a status nobody verified. Until that first check finishes it reads "Not checked yet" (then "Checking sync status…"), never "Up to date". If a push or pull is running when you open the tab, the check waits for it to finish. It runs once per repository: **Refresh** re-checks on demand, and the card says when it last checked ("Checked 3:42 PM", clock time so it cannot go stale). Only one check runs at a time.
- **Labels**: `N to push`, `N to pull`, `N conflicts`. Hover a label for the plain meaning.
- **Renames**: a token removed and a token added on the same side with identical content count once, as a rename ("Includes 1 renamed"). Figma re-points aliases when you rename a variable, so the aliasing tokens show up as their own changes.
- **No baseline yet** (first run, a new file, or you switched repo, branch or token path): the tab shows `N differences, direction unknown` with "Pull once to set a baseline" (or **Mark as synced** in the Pull review if nothing differs). It never guesses push or pull.
- **Pull safety**: the Pull review (see above) lists every Figma-side change a Pull would overwrite and every variable it would delete.
- **What does not move the baseline**: a push that opens a pull request (the branch is untouched), a manual file import, and a push after resolving conflicts and a pull resolved token by token (Figma may still differ from GitHub). Figma edits then keep showing as changes to push, which is the safe direction. Re-run a Push or Pull to reset it.
- **Where it lives**: in the Figma file's own plugin data, one entry per repo, branch, token path and collection (about 60 KB for a 1,000-token collection; Figma allows 100 KB per entry, and a collection that would not fit simply leaves the file without a baseline). It never goes to GitHub. A duplicated file starts with the original's baseline, which is correct at the moment of duplication.
- **Last sync is per file**: it is stored with the baseline, so two Figma files no longer share one "Last sync" time (it used to be a single `figma.clientStorage` key). Files show "Never" until their first Push or Pull after this change; the old shared value is not copied.

The logic is in `src/plugin/sync/sync-baseline.ts` (pure functions) and `src/plugin/storage/sync-state-storage.ts`.

### Sync Modes

The repository configuration includes a sync mode:

- `direct` - commit the token files straight to the configured branch
- `pull-request` - push to a new branch and open a pull request

In both modes a file is written only when its content changed. Files are compared as parsed JSON, so a repository that formats its token files its own way (compact objects, another indent, another key order) keeps that formatting for every file the Push did not change. The default commit message names only the collections that changed, and a Push that changes nothing makes no commit (and, in pull-request mode, no branch or pull request). A file that did change is rewritten in the plugin's format (2-space indent).

### Skipped Variables

Spring easings (which have no cubic-bezier form), composed colors and anything that aliases them cannot be exported yet. Durations are native `TIMING` variables (seconds in Figma, `150ms` in the repo) and cubic-bezier easings are native `EASING` variables, in both directions. After an export or push, a notice lists what was left out, grouped by collection with the reason. It covers two cases: Figma variables Token Bridge cannot export, and, in a repository in the DTCG layout, tokens that cannot be written in that format (the push leaves them out and they stay in Figma). Each entry shows the token name and why. Details are in [docs/API.md](docs/API.md).

### Wylie Dog conventions

The token contract fixes only the file format. Two behaviours below, [hidden from publishing](#hidden-from-publishing) and name-based [variable scopes](#variable-scopes), are this project's own conventions, and Token Bridge applies them only to a repository that follows them (`src/plugin/conventions.ts`):

- **Wylie Dog conventions** apply when the saved config sets `isWylieDogProject: true`, or, with no such flag, when the token folder is `packages/tokens/io/sync`. A fork of this repository keeps that folder, so it keeps them. Step 3 of the setup wizard has the checkbox "Use Wylie Dog conventions", ticked by default only for that folder.
- **Any other repository** gets none: a new variable gets the scope its type implies (colors and numbers stay in every picker), a scope a designer set is never overwritten by a Pull, no collection is hidden from publishing, and the Sync tab does not report scope differences.

Text styles and code syntax were already optional: text styles need the box ticked and a definitions file, and code syntax needs a `code-syntax/web.json` next to the token folder. Without those files nothing happens.

### Finding the token folder

Step 3 of the setup wizard looks inside the repository (one request for its file tree) and fills in "Token Storage Path": the folder holding a `tokens.resolver.json` (Wylie Dog's folder first, else the shallowest), else the first of `packages/tokens/io/sync`, `tokens`, `design-tokens`, `src/tokens`, `packages/tokens`, `design/tokens` that has JSON files directly in it, else `tokens/`. A path already saved is kept when the repository has files under it, so editing a setup for a different repository no longer carries the old folder along. What you type is never overwritten, and the wizard says what it found. The logic is in `src/ui/utils/find-token-folder.ts`.

### Push, Pull and the collections list

- **Push** sends the ticked collections from Figma to GitHub. **Pull** brings everything in the repository into Figma. Both show what will change before anything is written ("Review changes" shows the same list at any time).
- The Sync tab ticks the collections that changed in Figma since the last sync after the first status check (all that differ, when there has been no sync yet) and tags them "changed in Figma". Your own ticking is never replaced. With nothing ticked Push says why: "Tick the collections to push", or "Nothing changed in Figma since the last sync. Tick a collection to push it anyway."
- The collections list and the Push and Pull cards are their own components in `src/ui/components/tabs/sync/`.

### When something goes wrong

A failed Pull, Push or status check says what happened and offers the one fix, not a generic list of tips. The client keeps the HTTP status and what it was reading (`src/shared/sync-failure.ts`), so:

| Failure                                    | What you see                                                                         | The button                |
| ------------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------- |
| Token rejected (401)                       | "GitHub rejected your access token. It may have expired or been revoked."            | Enter a new token         |
| Token lacks access (403)                   | What a private repository needs of the token (classic `repo` scope, or fine-grained) | Enter a new token         |
| Rate limit (403 or 429)                    | "Try again at 14:05", from GitHub's reset time                                       | Try Again                 |
| Repository, token folder or file not found | Names the repository, the folder and branch, or the file                             | Edit setup                |
| Branch moved during a sync (409 or 422)    | "Nothing was lost. Try again."                                                       | Try Again                 |
| A token file is not valid JSON             | Names the file                                                                       | none (fix it in the repo) |
| No answer from GitHub (offline)            | "Can't reach GitHub. Check your connection."                                         | Try Again                 |

Edit setup and Enter a new token both open the GitHub setup on the Sync tab. "Show Details" has the original error text, and "Read Docs" opens the section of the [user docs](docs/SETUP.md) that helps.

### Hidden from publishing

With Wylie Dog conventions, on every import the plugin sets `hiddenFromPublishing` from the collection name (`src/plugin/variables/publishing.ts`): `primitive` and `components` are hidden, `semantic` is published, so a file that uses the library sees only the semantic variables. The Pull success message says how many collections changed (a second Pull changes none). It is applied after the collection is found or created, so a collection someone hid or published by hand goes back to this rule on the next Pull. Not verified inside Figma: Pull once, then check Publish library lists only `semantic`.

### Variable Scopes

Scopes decide which pickers (fill, text fill, stroke, font size, opacity...) list a variable. A variable left on `ALL_SCOPES` appears in every picker of its type, so every variable gets a scope. Under [Wylie Dog conventions](#wylie-dog-conventions) they are inferred from the token name by `src/plugin/variables/scopes.ts` and re-applied on every import, so importing or pulling updates scopes on variables that already exist. Without them a new variable gets the scope its type implies and an existing variable keeps the scopes it has.

| Token                                                                                                                                                                                               | Scopes                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `color.background.*`                                                                                                                                                                                | `FRAME_FILL`, `SHAPE_FILL`     |
| `color.foreground.*`                                                                                                                                                                                | `TEXT_FILL`, `SHAPE_FILL`      |
| `color.border.*`                                                                                                                                                                                    | `STROKE_COLOR`                 |
| `color.focus.ring`, `color.focus.halo`                                                                                                                                                              | `STROKE_COLOR`, `EFFECT_COLOR` |
| Component, name contains `background`, `fill`, `track`, `thumb`, `indicator`, `overlay`, `range`, `separator`, `handle` or `gradient`                                                               | `FRAME_FILL`, `SHAPE_FILL`     |
| Component, no property word, only a state word (`hover`, `pressed`, `selected`, `highlighted`, `active`, `open`, `disabled`)                                                                        | `FRAME_FILL`, `SHAPE_FILL`     |
| Component, name contains `text`, `label`, `foreground`, `placeholder`, `link`, `icon`, `title`, `description`, `caption`, `shortcut`, `heading`, `empty`, `current`, `error`, `required` or `close` | `TEXT_FILL`, `SHAPE_FILL`      |
| Component, name contains `border`, `ring`, `outline` or `stroke`                                                                                                                                    | `STROKE_COLOR`                 |
| Primitive colors (`color.blue.600`): bound through semantic and component variables, not directly                                                                                                   | none (hidden)                  |
| Component name that no rule matches (`select.trigger-focus`, `ring-offset`): none in the real tokens; `scopes.test.ts` fails if one appears                                                         | `ALL_SCOPES`                   |

For component tokens the last name segment is read first (`background-hover`), then earlier ones. A state word counts only when no segment has a property word, so `tabs.trigger.text-hover` is text and `calendar.day-hover` a fill. A bare `color` segment takes its scope from the part before it: a border is a stroke (`checkbox.border.color`), a title or content is text (`card.header.title.color`), a separator is a fill (`separator.color`).

Non-color variables are scoped by the property word in the name, whatever their `$type` (font size, weight, line height, opacity and z-index are typed `number` on purpose, for Figma Variables compatibility):

| Name contains                                                              | Scopes                                    |
| -------------------------------------------------------------------------- | ----------------------------------------- |
| `font-size`                                                                | `FONT_SIZE`                               |
| `font-weight`                                                              | `FONT_WEIGHT`                             |
| `tracking`, `letter-spacing`                                               | none (hidden), see below                  |
| `opacity`                                                                  | none (hidden), see below                  |
| `shadow.blur`, `shadow.offset`, `shadow.spread`                            | `EFFECT_FLOAT`                            |
| `radius`                                                                   | `CORNER_RADIUS`                           |
| `border-width`                                                             | `STROKE_FLOAT`                            |
| size, width, height, space, gap, padding (spacing and dimension variables) | `WIDTH_HEIGHT` and/or `GAP`               |
| `line-height`                                                              | none (hidden), see below                  |
| `z-index`, `scale`, motion `distance`, shadow value strings, `focus.*`     | none (hidden): CSS-only values            |
| durations (`TIMING`) and easings (`EASING`)                                | none: Figma has no scopes for these types |

An empty scope list (`[]`) is valid Figma: the variable still exists and aliases still resolve, but no picker lists it. The importer assigns it as is.

**Line height and letter spacing are hidden on purpose.** The line-height tokens are percentages (100, 125, 137.5) and the tracking tokens are em fractions (`-0.025em`), but Figma binds a number variable to line height or letter spacing as **pixels**: tested in the Token Bridge file, `150` gave a 150px line height and `-0.05` gave -0.05px letter spacing. Figma variables cannot carry a percent, so `LINE_HEIGHT` and `LETTER_SPACING` scopes would only let a designer pick a wrong value. The 6 primitive and 14 component line-height variables and the 6 primitive and 9 component tracking and letter-spacing variables stay in the sync (they are tokens) with an empty scope list.

**Opacity is hidden too.** The opacity tokens are fractions (`0.7`), but Figma reads a bound opacity variable as a **percent**, so `0.7` would draw a layer at 0.7%. The 15 primitive, 12 semantic and 17 component opacity variables stay in the sync with an empty scope list, and the component builder sets the number on the layer instead of binding it (`bindOpacity`).

In Figma both properties are **percent text-style properties generated from the tokens** (decision recorded in [figma-gateway.md](../../documentation/reference/figma-gateway.md), 2026-10-25). Token Bridge writes `lineHeight` as `PERCENT` on the text styles (125% stays 125%, so 14px text gets 17.5px as in CSS), leaves it `AUTO` where the real component sets no line height, and writes `letterSpacing` as `PERCENT` (em x 100, `-0.025em` becomes -2.5%) where the component has a tracking token. It binds no variable to either property. (The component builder no longer creates styles; see [The builder uses Token Bridge's styles](#the-builder-uses-token-bridges-styles).) To change a value, edit the token and Pull: Token Bridge keeps the styles in line with their tokens (see [Text styles follow their tokens](#text-styles-follow-their-tokens)).

### Text styles from the definitions file

**Token Bridge is the product; the component builder is not.** The builder (`wylie-dog-figma-builder/code.js`, owner-run, in git) is a one-time internal scaffold. It is kept and updated for a future fresh file, and it is **never re-run on the Wylie Dog Design System file**: that file has been worked well beyond what the builder draws, a run would duplicate components and undo those edits, and every fix to it is made directly in the file (owner decision, 2026-12-08). Nothing the design system needs after the first build depends on it: in an empty Figma file that has only the synced variables, Token Bridge creates the text styles itself (plan 206).

The repo holds the style definitions: `packages/tokens/io/styles/text-styles.json`, one entry per text part (79 today), each a style name plus the **token paths** that drive it (`fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`), never values. The file is derived, so it lives outside `io/sync` (Push writes `io/sync`; styles are never pushed) and the token baseline never sees it. `pnpm generate:text-styles` rewrites it from the component tokens; `pnpm check:tokens` fails when it is stale or names a token that does not exist. The tokens build does not regenerate it. A text part is a component token prefix with a font-size token (`button.font-size.sm`, `dialog.title-font-size`) plus the weight, line-height and letter-spacing or tracking tokens with the same prefix; only the font size is required (no weight means Regular, no line height AUTO, no tracking 0%). Names are `<component>/<part>[/<size>]`, for example `button/sm`, `alert/title`, `section-hero/title/lg`. Weight, line-height and tracking tokens with no font-size sibling (16 today, such as `card.title.*`) get no style and are listed by the generator, never paired by guesswork. The font family is `typography.font-family.sans` unless the part has a `font-family` token of its own with the same prefix (`badge.font-family`, which aliases the mono family).

**Pairs and orphans.** A weight, line-height or tracking token pairs with a font size only when its name shares the font-size token's prefix. The one confirmed exception is `PAIRS` in `scripts/text-styles.mjs`: the Card title's weight, line height and tracking (`card.title.*`) join `card/header/title`, so Figma's Card title leads and tracks like the code. Thirteen tokens stay orphans on purpose (`menubar.trigger.font-weight`, `menubar.label-font-weight`, `calendar.nav-button.font-weight`, `command.shortcut-letter-spacing`, `form.label-font-weight`, ...): each styles a part that shares its font size with another part at a different weight, and a text style holds one weight, so those layers keep their weight as a node-level variable binding. The generator lists them on every run and a test pins the list, so a new orphan is a decision.

Decisions (owner, 2026-10-25):

1. **Granularity.** One generated style per component font-size token, mirroring the code, with no authoring. The Sync tab only chooses the kind of style, never the granularity.
2. **Where it lives.** `<token folder>/../styles/text-styles.json` on the pulled branch (for `packages/tokens/io/sync`, `packages/tokens/io/styles/text-styles.json`); generated by hand and checked in `pnpm check:tokens`, not by the tokens build.
3. **Sync tab.** A **Styles** section under Collections with a **Text styles** checkbox, Pull only (Push never reads or writes styles). With no definitions file on the branch Pull still works: the review says "No text style definitions found on this branch" and tokens are pulled as usual. A file that exists but cannot be read or parsed is an error, so it never silently skips the styles.

Remembered, announced, defaulted (plan 207). Decisions (owner, 2026-10-26):

- **Remembered per file.** The choice is stored in the Figma file's root plugin data (`include-text-styles`, `"1"`, `"0"` or absent when the file never chose), so a plugin reload or hot reload keeps it. It is per file, not per repo or branch.
- **Announced.** A status check reads the definitions file once even when the box is unticked and keeps only its size. The status card then reads "Tokens up to date" with "N text styles are available from GitHub. Tick Text styles to review them."; the Styles section shows "N styles available from GitHub." beside the checkbox; and the Pull review reads "No token changes to pull" with a note that text styles are not included in this Pull, instead of "Nothing to pull". A missing file, an empty one or a failed read says nothing and never blocks. Pull itself makes the same single read when the box is unticked, so the review is right even if Refresh was never pressed. The card reads its status again when the box is ticked or unticked after a Refresh.
- **Default on for a first run.** When the file has no stored choice, the first check that finds definitions ticks the box if the file has no definition-managed styles yet (an empty file). The default is stored like a click, so it is not re-decided after the first Pull creates the styles. A stored or made choice always wins, and a file that already has managed styles stays unticked. Nothing is written without the review.
- **Probed by the status check.** The check runs when the Sync tab opens and on Refresh, so opening the tab reads the definitions file once. Ticking or unticking Text styles after a check reads it again.

4. **Name collisions.** A style with a definition's name but no Token Bridge link and no marker is a designer's own: it is skipped, reported in the review and never modified. A style the builder linked (the plan 205 keys) is already Token Bridge's, and is adopted.
5. **Removed definitions.** A managed style whose definition is gone is reported ("N text styles no longer in the definitions (kept, not changed)") and kept; Token Bridge never deletes a style.

What Pull creates for each definition: the font (loaded first; an unavailable font skips and names that style), `fontSize`, and `fontFamily`, `fontSize` and `fontWeight` **bound to the Figma variables** (they then follow the variables, so a font size or weight token change needs no style write); `lineHeight` as `PERCENT` (the token's percent, 125 stays 125) or `AUTO`; `letterSpacing` as `PERCENT` (em x 100, `-0.025em` becomes -2.5). No variable is ever bound to line height or letter spacing, because Figma turns a bound number into pixels (plan 204). Links are shared plugin data in namespace `wylie_dog` (letters, digits, underscore and dot only; a hyphen throws): `fontSizeToken` (plan 208: the dotted path of the style's font-size token, for example `button.font-size.md`; one per style, so it identifies it), `lineHeightToken`, `letterSpacingToken` (plan 205) and `definition` (the marker that says Token Bridge manages the style). A managed style created before plan 208 gains `fontSizeToken` on the next Pull with Text styles ticked, **with no review row**: the review shows a quiet note ("N text styles will record a font size link (no visible change)"), and a Pull with only that pending can still be confirmed so the key gets written. The Pull review shows the plan (creates, updates with the change, how many already match) in the "Text styles" group, and Pull can be confirmed when only styles differ. After the import the plugin creates and updates the styles; a style whose variable is missing or font is unavailable is named in the result message and the Pull still completes.

Recurring use: change a token (for example `typography.line-height.none` 100 to 110), push to GitHub, regenerate the definitions if a part was added or removed, and Pull with Text styles ticked: the review lists the affected styles with from and to. The advanced per-token path carries the reviewed styles too.

Not in this plan: **effect styles** (phase 2, its own plan; owner decision: bind the shadow color to a mode-aware variable so one set follows Light and Dark, which needs shadows as composite tokens with a color token), and **renaming variables in place** so component bindings survive (a separate plan; the importer deletes and recreates on rename today).

Unverified until the owner runs it: Token Bridge cannot be run inside Figma from the repo, so style creation, the variable bindings and the shared plugin data are covered by unit tests with a mocked `figma` only.

### Code syntax on variables

Dev Mode shows a variable's **code syntax** next to it, so a designer reads `var(--space-button-padding-x-md)` instead of `button/padding-x/md`. On every Pull Token Bridge sets the WEB syntax on each variable the repo's file names.

The repo holds the names: `packages/tokens/io/code-syntax/web.json`, token path to `var(--name)` (1,396 today). It is generated, never written by hand and never pushed: `pnpm generate:code-syntax` derives it from `io/sync` with the same function the Style Dictionary build uses for the CSS names (`packages/tokens/lib/css-variable.js`), and `pnpm check:tokens` fails when the file is stale or names a variable the built CSS does not declare. Token Bridge works no name out itself.

On Pull the plugin reads `<token folder>/../code-syntax/web.json` from the pulled branch, best effort: a missing or unreadable file skips code syntax and never blocks or changes the review. After the import lands it sets the syntax on the matching variables, changing only those that differ, and the success message says how many it set. The review does not list code syntax changes. Behaviour inside Figma is unverified.

### Text styles follow their tokens

Because a variable cannot hold a percent, a text style records which tokens drive it and Pull keeps it in line (plan 205). Decisions (owner, 2026-10-25):

1. **Link format.** Two shared plugin data keys on the style, namespace `wylie_dog`: `lineHeightToken` and `letterSpacingToken`, the value a dotted token path (`button.line-height`, `card.title.letter-spacing`). Shared plugin data is readable by any plugin. Token Bridge writes the links on every style it creates or updates (and clears them where a style has no token); to make a hand-built style token-driven, add the two keys yourself.
2. **Review shape.** A "Text styles" group in the Pull review, beside the picker scopes: "Text styles will change (N)" with one line per style, for example `button/label/sm: line height 100% → 125%`. One review, one confirm.
3. **Styles with no link** are designer-owned and never modified. The review lists them read-only ("N text styles with no token link (not changed)") so you can see what is not token-driven.
4. **Font availability.** After the import the plugin loads each style's font before setting its values. A style whose font is unavailable is skipped and named in the result message ("Updated 3 text styles, skipped 1: ..."); the rest still update and the Pull still completes. A style whose linked token no longer exists (or has a unit that cannot give a percent) is listed in the review and not changed.
5. **Wording.** Mirrors the picker scopes wording: the Sync tab keeps "Up to date" for tokens and adds "N text styles' line height or letter spacing will change on Pull"; the Pull headline reads "Pull will update the line height and letter spacing of N text styles" (or adds it to the token and scope counts); the overview reads "Tokens match, but N text styles' line height or letter spacing differ".

How a value is computed (`plugin/variables/text-style-links.ts`, pure and unit-tested): the token's value is resolved through `{alias}` chains in the tokens the Pull will import, because Figma's variables still hold the old value until the import runs; line height is the token's percent (125 gives 125%); letter spacing is em times 100 (`-0.025em` gives -2.5%). A style already at that percent is not listed. The plugin thread reports every local text style and its links beside the tokens (`textStyles` in the `local-tokens-exported` message, never inside the token objects), the UI compares, and the reviewed changes travel with the `import-tokens` message (`textStyleChanges`) and are applied after a successful import. Push never lists or writes text styles, and the token JSON and baseline hashes ignore them. The advanced per-token conflict path now carries the reviewed style work too (linked changes and, with "Text styles" ticked, the definitions plan).

### The builder uses Token Bridge's styles

Plan 208 (owner decisions 2026-10-26: look styles up by the `fontSizeToken` link; stop only when the file has no Token Bridge styles; adopt old styles silently; commit a coverage script). The component builder (`wylie-dog-figma-builder/code.js`, owner-run, in git) is a one-time internal scaffold. **It creates no text styles.** Token Bridge never depends on it; it depends on Token Bridge.

Order for a file: **Token Bridge Pull with Text styles ticked first, then the builder.** In `initialize()` the builder indexes the file's text styles that carry the `definition` marker by their `fontSizeToken`. In `makeText` it takes the layer's font-size variable, turns it into a dotted path (`tokenPathOf`) and uses the style with that `fontSizeToken`. Because the manifest sets `documentAccess: "dynamic-page"`, where the synchronous `node.textStyleId = id` setter fails, it queues (text layer, style) pairs and applies them with `await node.setTextStyleIdAsync(id)` in one pass at the end of the run, then re-binds font size, weight, family and fill on each layer.

- **No Token Bridge styles in the file:** the run stops before building anything, with "No Token Bridge text styles in this file. Run Token Bridge first".
- **A layer with no matching style** keeps its direct variable bindings, gets no style, and is listed in the console at the end of the run (layer, token). Today that is the 13 call sites (43 layers in a full run) that pass no font-size token: `card/footer`, `popover/title` and `body`, `dialog/body` and `footer-action`, `hover-card/title` and `body`, `collapsible/trigger` and `body`, `alert-dialog/footer`, `carousel/slide`. Giving them a style needs component font-size tokens for those parts. The 16 orphan weight, line-height or tracking tokens (no font-size sibling) get no style either; no builder layer uses them today.
- **Coverage check:** `node scripts/check-builder-coverage.mjs` (hand-run, not CI; skips when the builder file is absent) runs the builder's build functions under a stub, and reports layers with and without a style, the definitions the builder never uses (22 today: site header and footer, section hero and features, shortcuts, `table/caption`, `toast/action`, `command/group-heading`), and `getVar` names that do not resolve.

Tests build their expectations from the real sync files, so a new token family with no rule fails `scopes.test.ts` instead of silently becoming `ALL_SCOPES`. Behaviour inside Figma is checked by hand: after a pull, open the font size, font weight, line height and letter spacing pickers on a text layer and the opacity field, and confirm each lists only its own variables (line height and letter spacing list none) and that no primitive appears in a fill picker.

### Dark Mode

The UI defines its colors as CSS variables in `src/ui/index.html` and switches them with `@media (prefers-color-scheme: dark)`, so it follows the operating system setting. There is no manual theme toggle.

### Other

- **Onboarding** - Guided first-run setup for new files
- **Help menu** - Links to documentation and issues, and a reset option
- **Error handling** - Errors show contextual help links based on their type
- **Loading states** - Skeletons while collections load

---

## Documentation

For people using the plugin:

- **[Setup](docs/SETUP.md)** - Install, create a GitHub token, connect a repository
- **[Sync](docs/SYNC.md)** - Push, Pull, the review, the backup before a Pull, sync status, errors
- **[Formats](docs/FORMATS.md)** - Supported token formats and what a Push writes

For people working on it:

- **[Contributing Guide](CONTRIBUTING.md)** - Development workflow, code style, PR guidelines
- **[Architecture](docs/ARCHITECTURE.md)** - Technical deep-dive into plugin architecture
- **[API](docs/API.md)** - Message contract between the UI and the plugin thread
- **[Testing](docs/TESTING.md)** - Test setup, writing tests, CI/CD configuration
- **[Source control providers](docs/SOURCE_CONTROL_PROVIDERS.md)** - Provider design (GitHub only today)
- **[Release readiness](docs/RELEASE.md)** - What a Community listing needs, network access, the name check, token storage, the draft support policy
- **[Usability test](docs/USABILITY_TEST.md)** - The script for the three-person exit test
- **[Changelog](CHANGELOG.md)** - Version history and release notes

---

## Development

### Project Structure

```text
apps/figma-plugin/
├── src/
│   ├── plugin/           # Plugin thread (Figma API access)
│   │   ├── handlers/     # Message handlers (registry in handlers/index.ts)
│   │   ├── sync/         # Conflict detection & resolution
│   │   ├── variables/    # Export, import and format adapters
│   │   ├── github/       # GitHub client
│   │   ├── storage/      # Configuration persistence
│   │   └── main.ts       # Entry point & message routing
│   ├── ui/               # UI thread (Preact components)
│   │   ├── components/   # UI components (tabs, modals, onboarding)
│   │   ├── hooks/        # State & logic hooks
│   │   ├── state/        # Context + reducer pattern
│   │   └── App.tsx       # Main application
│   └── shared/           # Shared types & utilities
├── docs/                 # Documentation
├── dist/                 # Build output (plugin.js, UI bundled into one HTML file)
└── manifest.json         # Figma plugin manifest
```

### Scripts

```bash
# Development
pnpm dev                # Clean, build, then rebuild on change
pnpm build              # Production build (plugin and UI)
pnpm build:watch        # Rebuild on change

# Testing
pnpm test               # Single run (vitest run)
pnpm test:run           # Same as test; used by CI
pnpm test:coverage      # Coverage report (60% thresholds)
pnpm test:ui            # Interactive Vitest UI

# Quality
pnpm lint               # ESLint, zero warnings allowed
pnpm typecheck          # TypeScript validation
```

### Testing

- **Vitest** with **@testing-library/preact** and jsdom
- Coverage thresholds in `vitest.config.ts`: 60% for lines, functions, branches and statements
- CI (`.github/workflows/figma-plugin-test.yml`) runs typecheck, lint, tests and coverage, uploads coverage to Codecov and comments on pull requests

Behavior that depends on the live Figma API (variable creation, client storage, the UI inside Figma) is not covered by automated tests; see [docs/TESTING.md](docs/TESTING.md).

---

## Architecture Highlights

### Two-Thread Model

Figma plugins run in two separate JavaScript contexts.

**Plugin thread** (`src/plugin/main.ts`)

- ✅ Full Figma API access
- ✅ Token processing, validation and conflict detection
- ✅ GitHub sync preparation and token storage
- ❌ No UI rendering

**UI thread** (`src/ui/App.tsx`)

- ✅ Preact UI with hooks
- ✅ Network requests to the GitHub API
- ✅ State management (Context + Reducer)
- ❌ No direct Figma API

The two threads communicate with messages. The plugin side routes them through a handler registry (`src/plugin/handlers/index.ts`); the message contract is in [docs/API.md](docs/API.md).

### Format Adapter System

```text
JSON input → format detection → adapter → normalization → Figma variables
```

- Wylie Dog native and W3C DTCG adapters are registered at start-up; the others are imported on demand (the plugin build is a single bundle, so this does not reduce its size)
- References are resolved across collections, and collections are imported in dependency order
- A transformation log reports what the adapter changed

### Result Pattern

Fallible operations return a result object instead of throwing (`src/shared/result.ts`):

```typescript
type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E; suggestions?: string[] };
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full technical documentation.

---

## Usage

### Connect a repository

The repository settings the plugin stores for a file:

| Field        | Meaning                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| `owner`      | GitHub user or organization                                                   |
| `repo`       | Repository name                                                               |
| `branch`     | Branch to read from and push to                                               |
| `tokenPath`  | Folder in the repo that holds the token files, e.g. `packages/tokens/io/sync` |
| `tokenFiles` | Optional comma-separated file names; empty means every `.json` in the path    |
| `syncMode`   | `direct` or `pull-request`                                                    |

### Import a token file

1. Go to the **Sync** tab and choose **Import from file**
2. Select a token file; the plugin detects the format
3. Review the transformation summary
4. Confirm the import

### Export tokens

1. Go to the **Tokens** tab and select the collections to export
2. Choose **Download** for one JSON file per collection, or push to GitHub
3. Save the files in your repository (this repo keeps them in `packages/tokens/io/sync/`)

See also [documentation/guides/FIGMA-IMPORT-GUIDE.md](../../documentation/guides/FIGMA-IMPORT-GUIDE.md) for importing this repo's tokens.

---

## Security

### Authentication Security

- **Personal access tokens**: GitHub PAT authentication only
- **Token storage**: The personal access token is stored per Figma user in `figma.clientStorage` (key `github-access-token`) and is never written to the file. The file's plugin data holds only repo settings (owner, repo, branch, token path, sync mode). Collaborators therefore enter their own token once per Figma account: when someone opens a file that already has repo settings but they have no token, the Sync tab shows "Add your GitHub token" with the repository prefilled. Files saved by older versions that still hold a token in plugin data are migrated automatically the first time they are opened (token moved to your `clientStorage` if you have none, then removed from the file). **Disconnect** (Sync tab) clears only the current file's repo settings and keeps your token, so your other files stay connected. **Forget token** deletes your stored token for every file, after a confirmation; files keep their repo settings and ask for a token again. Revoke a token from GitHub settings if you believe it was exposed by an older file
- **Network access**: The manifest allows only `api.github.com` (every token file is read and written through the API) and the two Google Fonts domains

### Data Validation

- **Structure validation** of token files before import
- **Validation report** with errors and warnings for token structure and references

---

## Requirements

The plugin is developed and run from the Figma **desktop app** (importing a plugin from a manifest requires it). Node.js and pnpm requirements are listed in the repository root `README.md`.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development environment, code style, and pull request process.

### Quick Contribution Checklist

- [ ] Run `pnpm typecheck` (no TypeScript errors)
- [ ] Run `pnpm lint` (no ESLint warnings)
- [ ] Run `pnpm test` (all tests passing)
- [ ] Run `pnpm test:coverage` (stay above the 60% thresholds)
- [ ] Test manually in the Figma desktop app
- [ ] Update documentation if needed
- [ ] Add tests for new functionality

---

## Roadmap

GitHub is the only implemented provider, and PAT is the only authentication method. See [docs/PLAN.md](docs/PLAN.md) and [docs/SOURCE_CONTROL_PROVIDERS.md](docs/SOURCE_CONTROL_PROVIDERS.md) for what is intentionally deferred. Shipped history is in [CHANGELOG.md](CHANGELOG.md).

---

## License

See [LICENSE](../../LICENSE) in the repository root.

---

## Support

- **Documentation**: guides in the `docs/` folder
- **Issues**: [GitHub Issues](https://github.com/travishall/wylie-dog-ds/issues) for bug reports
- **Changelog**: [CHANGELOG.md](CHANGELOG.md) for version history

---

**Built with Preact, TypeScript and Vite**
