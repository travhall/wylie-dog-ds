# Comparing the Figma library with the UI

`pnpm check:figma-parity` compares a component's _properties_ (is there a `size` axis, does it match the code). This comparison checks what is _drawn_: for every variant in the Figma library it renders the same variant in Storybook and compares size, padding, gap, radius, border, fill, opacity and shadow, and for the first text layer the font family, size, weight, line height, letter spacing, decoration and colour, and for the first icon the stroke width it draws. A hover or pressed variant is measured with the mouse hovering or pressed, so the states are compared too.

It exists because earlier audits compared sizes, colours and spacing by hand and missed the Badge's font family, the Command shortcut's tracking, the Tabs shadow and the Calendar's button opacity. Every one of those is a column in this report.

## Run it

1. **Measure Figma.** Open `scripts/figma/measure-library.js`, set `PAGE_NAME`, `SET_NAMES` (empty means every set on the page) and `MODE` (`light` or `dark`; the file's variable mode must match), and run its body as one `use_figma` call. It writes nothing. Run it once per page that holds component sets and merge the `items` arrays. Save the result as `figma-metrics.json`.
2. **Measure the UI.** Start Storybook, restart it first if the tokens changed (the dev server can serve a stale generated stylesheet), then:

```bash
node scripts/figma/harvest-ui.mjs figma-metrics.json > code-metrics.json
```

3. **Compare.**

```bash
pnpm compare:ui figma-metrics.json code-metrics.json
```

The harvester lower-cases variant names and values and turns spaces into hyphens (`State=With Ellipsis` becomes `state=with-ellipsis`), because the library is Title Case (`Variant=Default`; see [naming in Figma](figma-naming.md)) and the config and stories use the code's names. An `allow` entry's `variant` text is matched the same way, so write it the code's way (`state=with-selection`). It takes the theme from the `mode` in the Figma file, so both sides are measured in the same one. The report groups what differs by component and variant, with both values. It exits 1 on any open finding.

## Adding a component

`scripts/figma/compare-ui.config.json` says how a Figma set is rendered: the story, the element to measure (`root`), how Figma variant properties become story args (`args`, with `values` where the names differ) and which property is the interaction state (`state`: `default`, `hover` or `pressed`). The config maps 62 of the 63 sets (Icon is a glyph set; Aspect Ratio has no Figma set; see the file for the list); add a set by naming its story and root. A set with no entry is skipped and listed.

Two optional keys cover a Figma value that does not map to one story arg. `valueArgs` gives the whole args string for one value (a property with only `valueArgs`, like Input's `filled`, needs no `args` entry; the Select, Input and Textarea `filled=true` render a selected or typed value through `defaultValue`) (Checkbox's `checked=error` is an unchecked box with `error` on: `"valueArgs": { "checked": { "error": "error:!true;checked:!false" } }`). `valueStories` points one value at another story when the main story does not render it (Toast's default variant).

`rootValues` is for a story that draws several variants at once: it maps a Figma value to the selector for it, used where `root` names the property in braces (Typography: `"root": "{variant}"` with `"rootValues": { "variant": { "h1": "#storybook-root .flex > :nth-child(1)", ... } }`). `blur: true` drops focus after the story loads, for a story whose play function focuses a field and so leaves the focus ring drawn (Combobox, Date Picker).

A set whose Figma root is a wrapper and whose look sits in inner layers (Slider: track, range, thumb) uses `parts`: a map from a Figma layer name to an absolute CSS selector. Set the same layer names in `PARTS` in `measure-library.js` (`{ Slider: ["track", "range", "thumb"] }`). Each part is compared as its own item named `<variant> :: <part>`; the harvester measures it with its parent variant and skips part items when it walks the Figma file. A layer name that repeats (Tabs' `tabs-row-row`) takes an index, `tabs-row-row#1` for the second one, in both `PARTS` and `parts`. A part selector can name a Figma property in braces, like `root` (`[data-orientation={orientation}]`). A text layer's fill is its text colour, so the measurer leaves a text part's box fill empty. Only send the Figma variants the story can render (a variant with an axis the story cannot reach would be compared against the default and report false drift).

Overlays and menus (Dialog, Alert Dialog, Sheet, Popover, Hover Card, Tooltip, Dropdown Menu, Context Menu, Menubar) are closed by default, so a set's `open` key says how the story opens them before measuring: `{ "click": "<selector>" }`, `{ "hover": "<selector>" }` or `{ "contextmenu": "<selector>" }`, with an optional `wait` in milliseconds and `when`. Reduced motion is emulated, so nothing animates. The `root` is then the portal content (`[role=dialog]`, `[role=menu]`).

`open` can also be a list of steps, each with its own `when`, a `repeat` count and `leave` (move the mouse off the control so its hover style is not measured): the Carousel reaches its middle state with one click on Next and its end state with four.

Four more optional keys keep a story's limits out of the findings. `unrenderable` maps a Figma property to the values its story cannot draw (for example `"Tabs": { "size": ["sm", "lg"] }`; no set uses it since 2026-12-14, see "Unrenderable variants, 2026-12-14"); the harvester skips them and the report lists them as having no UI measurement, so they never show up as false drift. `stateTarget` is an element to hover or press instead of the root (a menu's first item, so Dropdown Menu and Context Menu hover states reach the item). Parts are read while the mouse is still on the target, so a hover or pressed state reaches them too. `ONLY_PARTS` in `measure-library.js` (`["Select"]` with `PARTS = { Select: ["trigger"] }`) emits only a set's parts, for a set whose root is a bare wrapper; the harvester then drives the story from a parts-only work item for the parent variant.

`SHOW` in `measure-library.js` (`{ Badge: ["Show Icon", "Show Dismiss"], Button: ["Show Icon"] }`) measures a set's optional parts, which sit behind a boolean property and are hidden in every variant, so the plain rows never draw them. For each resting variant and each listed boolean it creates a temporary instance, turns the boolean on, measures it as `<variant>, Show Icon=True` (or `Show Dismiss=True`) together with the icon's drawn size, and deletes the instance. The config's `valueStories` renders that row from another story (`"show-icon": { "true": "components-content-display-badge--with-icon" }`, `"show-dismiss"` the same way), and the report then compares the icon's size as well as its stroke (an `icon size` finding). A Figma row measured without a size skips the size check, so earlier runs stay valid.

A `use_figma` call returns at most 48,000 bytes and cannot write a file, so a large measurement goes out in chunks of compact rows (`[set, variant, w, h, [pad x4], gap, radius, border, stroke, fill, opacity, [[x, y, blur, spread, color]], [chars, family, size, weight, lineHeight, tracking, decoration, color] or null, and optionally [icon stroke, icon size]]`). Save them as a JSON array and turn them into the metrics file with `node scripts/figma/rows-to-metrics.mjs rows.json figma-metrics.json dark` (or `light`).

## Tolerances and accepted differences

A size, padding, gap, radius, border width, font size, line height or shadow offset may differ by 1px; a colour by 3 of 255 per channel; opacity by 0.02; letter spacing by 0.1px; an icon stroke by 0.1px (a flat 2px and a 1.33px stroke must not pass). A radius is capped at half the smaller side on both sides, so a pill compares equal whether it is drawn as 9999 or as half the height.

A difference the owner accepts goes in the `allow` list with a reason (`set`, `property`, and optionally `scope` or a `variant` substring). A `variant` ending in `$` must match the end of the name (`":: select-stack$"` covers the menu and not `:: select-stack-row`). An entry that matches nothing fails the run, so the list cannot rot. An entry for a difference that exists in one mode only (a shadow that is 40% black in dark and 10% in light) carries `"mode": "dark"` or `"light"`, and a run in the other mode does not count it as stale.

## Wiring hover and press without a rebuild

Button has a `state` axis (`default`, `hover`, `pressed`), and the builder wires the transitions between those variants when it runs. To wire an existing library instead, run the body of `scripts/figma/wire-state-reactions.js` through `use_figma`. It **writes**, so run it only when you mean to. It sets Default to Hover on hover, Default to Pressed on press and Hover to Pressed on press, each with Smart Animate and the duration and curve of `transition/duration/fast` and `transition/easing/default`. Figma will not bind a variable to a transition, so those are literal values read when it runs; run it again after the tokens change. It also underlines the link's hover and pressed labels. Those labels carry no text style: the labels of a Button share one text property, and on a label with a style a decoration set on one spreads to all of them, so the script first clears any spread underline and then removes the style from just those labels before underlining them.

It refuses unless those two variables are native TIMING and EASING (Pull the tokens with the current Token Bridge first), says why, and changes nothing. Running it twice is safe: each variant's reactions are replaced.

## Full pass of 2026-11-06 (plan 218)

After the last rebuild of the library, every mapped set was measured in dark (600 variants, 48 sets) and in light (298 variants, sizes `md` and `default` only, since a size does not change a colour), and compared with the UI: 0 open findings in both, every allow entry carries a reason, and no entry is stale. The `Open (owner decision)` entries are the owner's open calls, listed by `grep "Open (owner" scripts/figma/compare-ui.config.json`. Alpha modifiers on token colours stay as they are (the Section Hero gradient and the Section Features icon tiles, 10% each): Figma reproduces them as 10% paint opacity on token-bound fills.

## Full pass of 2026-12-08

After the 14 new sets were drawn (62 of 63 sets mapped), every set was measured again, in dark (883 variants and parts, all sizes) and in light (480, sizes `md` and `default` only), and compared with the UI. The Sidebar was also checked by eye against its story (same layout, borders and spacing; only the Inbox, Team and Reports icons are stand-ins). The pass found 15 allow entries that no longer matched anything in either mode and removed them: Command `pad` on the empty message, the Dialog body and footer width, padding and gap entries (the Figma Dialog has only `sm`, `md` and `lg`, and no footer drawn), the two Dialog `size=full` width entries, the Alert Dialog width, and the Select `sm` and `lg` error entries (the story now draws them at their own size).

The pass left four findings. One was real drift, which was fixed directly in the Wylie Dog file the same day. The other three were the comparison measuring the wrong thing, and the config now says so:

- **Tabs** `tabs-stack` text colour (real, fixed in Figma): the code's `TabsContent` sets no colour and inherits the strongest foreground, because a panel holds arbitrary content that brings its own colour. Figma bound a muted one. The panel text in Size sm, md and lg is now bound to `color/foreground/default` in the file. The code stays as it is.
- **Calendar** weekday row (measurement): `calendar-row#1` pointed at the month caption. The weekday cells are 12px Regular with an 18px line height in both Figma and the UI, and the selector is now `thead tr`. The first row, `calendar-row` (the month header), had its own selector bug: it pointed at the first `div` child of the wrapper, but the nav chevrons sit before the caption as a `<nav>`, so nothing matched and the row was skipped in every run. It now selects the caption row (`#storybook-root > div > div > div > div:nth-child(1)`, 224 by 24 in both), and it is compared in light and dark: 0 open. The month label's colour was the one difference (muted in Figma, foreground in the UI); the owner chose muted on 2026-12-08, so the code now binds the label to `--color-calendar-header-text`, the same token as the weekday row, and the allow entry is gone.
- **Command** `State=Empty` (measurement): the config maps `State=Empty` to the `NoResults` story, so the first text in the UI is the empty message, while Figma's first text is the `Search...` placeholder, which the UI draws as an input placeholder attribute, not as text. The text size and line height match (14px, 21px); the colour differs only because of that pairing, so one allow entry says so. The `No results found.` part (`[data-slot=command-empty]`, the visible message in the list; the screen-reader announcement is a separate visually hidden live region) is compared through the same `NoResults` story (`valueStories`). It is the muted 14px text in both; the one difference is padding, because the UI measures Command's padded empty element (24px above and below) and Figma measures the text layer inside a padded wrapper (one allow entry).
- **Navigation Menu** `State=Open`, the open trigger row (`list-row#2`): the harness opens the menu with a click and leaves the pointer on the trigger, so it read the hover fill. The resting open fill is `color.background.muted` in both, and one allow entry says so.

The four sets were measured again after the fix, in dark (55 rows) and in light (58 rows, every size and part): 0 open and no stale entry in either. In light the Tabs panel text resolves to the same foreground as in dark, as expected of a variable alias. Two entries only apply in dark (the Command overlay shadow, 40% black against the story's 10%, and the Navigation Menu hover read), so they carry `"mode": "dark"` and a light run does not report them as stale.

To repeat the run: set the sections' variable modes (the `components` and `semantic` collections) to Dark or Light, preload every font on the page plus Roboto, Besley and Noto Sans Symbols2, measure in chunks of about 150 rows, convert with `rows-to-metrics.mjs`, harvest against a running Storybook on :6006, then `pnpm compare:ui`. The Wylie Dog Design System file is the working file, and every fix is made directly in it, by hand or through Token Bridge, and then re-measured. The component generator (`apps/figma-plugin/wylie-dog-figma-builder/code.js`) is **never re-run on that file** (owner decision, 2026-12-08): the file has been worked well beyond what the generator draws, and a run would duplicate components and undo those edits. The generator is kept and updated for a future fresh file.

## Meter, Toolbar and Autocomplete, 2026-12-10

The three sets drawn after plan 226 (Meter, Toolbar, Autocomplete) were measured in dark (24 rows) and light (22 rows, Autocomplete at size `md`) and compared with the UI: 0 open. The allow entries cover story layout, not look: the story's field is 288px wide and its list holds eight fruits, Figma draws a 240px field and three options, the Meter story draws 40% where Figma draws 75%, the harness reads the hover fill and the focus ring on the field after the click that opens the list, and Figma draws the first option highlighted where the story opens with nothing highlighted. Two things came out of the first run and were fixed in Figma: the Meter hugged 40px instead of 32px, and the Toolbar buttons now carry the labels the stories use. `State=Empty` was `unrenderable` then; it is typed into the field since 2026-12-14.

The Fieldset is a single component, not a set, and the measuring script reads sets only, so it is not compared. Its look is two bound values (`fieldset.gap`, `fieldset.legend-gap`) and Form instances.

## Missing states drawn on 2026-12-08

The 14 sets drawn for PR 177 left out some states the code supports. They were listed against `packages/ui/src` and the stories, and the ones that change how the component looks were drawn straight into the Wylie Dog file (never through the generator), bound to the same variables and text styles as the existing variants, then measured in dark (43 rows) and light (23 rows, size `md`) with 0 open findings.

Drawn:

- **Data Table**: `State=Loading` (no rows: a spinner in the body, no pagination), `Loading With Rows` (the rows stay, a small spinner sits in the toolbar) and `No Results` (the default Empty message). Heights match the stories (246, 439 and 338px against 245.5, 438.5 and 337px). `Paged` is not a separate variant: every variant already draws the footer with "Page 1 of 5", Previous and Next.
- **Combobox** and **Date Picker**: a `Filled` axis (`False` and `True`, the same name as Select, Input and Textarea) and a `Value` text property, so the selected text shows in the foreground colour next to the placeholder colour (the trigger text and the icon). Every size, error and disabled variant has a filled twin (24 variants each).
- **Input Group**: `Show Prefix` and `Show Suffix` booleans, each with a text property (`$` and `USD`), for the text addons the Currency story draws.
- **Button Group**: a `Show Text` boolean and `Text` property for the `ButtonGroupText` segment, drawn after the first button of the horizontal bar (106px, the same as the Mixed story).
- **Kbd**: `State=Group`, two key caps with the `kbd.group-gap` (52 by 24px, as the Shortcut story).
- **Icon**: `Search X` in all three sizes, the glyph the default Data Table message uses.

How the new rows are measured: the booleans are `SHOW` rows (`measure-library.js`), which compare the instance with the story that draws the part (`show-prefix` with Currency, `show-text` with Mixed). Only `Show Prefix` is compared for the Input Group, because the first text of a `Show Suffix` instance is the placeholder, while the Currency story's first text is the prefix. The suffix is a copy of the prefix layer with the same bindings. One allow entry covers the Button Group width: Figma's bar is Left, the segment, Center and Right (378px) and the Mixed story has two buttons (304px).

Not drawn, and why:

- **Input OTP active slot**: the focus indicator and the caret exist only while the field has focus, and the focus ring is not drawn in Figma for any component (see Known limits).
- **Typography ordered list**: the Figma list draws no bullet or number markers at all, so an ordered list would look the same.
- **Native Select groups** (`optgroup`): the browser draws the picker.
- **Sidebar hidden** (`collapsible="offcanvas"`): the sidebar draws nothing when it is away, as noted for the `view` axis.
- **Drawer overlay and snap points**: the overlay is a full-screen scrim behind the sheet, not part of the sheet's own box, and the snap points move the sheet, they do not change how it looks at rest.
- **Chart axes**: the axes are options on the chart definition, not props; the tooltip is drawn by the `Type=Tooltip` variant and compared through the Lines story's hover tooltip (see the Chart section below).
- **Data Table custom empty state and toolbar** (`emptyState`, `toolbar`): slots for the consumer's own content.
- **Combobox and Date Picker open popover, a date range, a disabled option**: the open popover is the Popover with the Command or Calendar set inside it, and a range or a disabled option changes the text or an item, not the trigger.
- **Spinner, Empty**: every state the code has is drawn.

## Missing states drawn on 2026-12-09 (tier-1 components)

The four components added on 2026-12-09 (63 components in code) were drawn straight into the Wylie Dog file, never through the generator, bound to the same variables and text styles as the existing sets, with a description and a Storybook link on every set. Naming follows `figma-naming.md` (Title Case properties, lower-case sizes, `Show` booleans).

Drawn:

- **Number Field** (24 variants: Size × Error × Disabled × Show Steppers, text property `Value`): the group is an Input Group look (`input/radius`, 1px border, 42/58/66px with steppers), the steppers are Ghost icon-only Button copies with a 16px glyph at stroke 2. They are detached from the Button set, because a nested Icon instance inside a Button instance cannot take another size.
- **Tag Input** (27 variants: Size × Error × Disabled × Filled × Read Only, text property `Placeholder`): the tags are Secondary small Badge instances with the `tag-input/tag-border` outline, a nested X icon, and no X when Read Only. Heights 34/44/54 filled and 31/42/53 empty, as the stories.
- **File Upload** (7 variants: State Default, Hover and Dragging × Error × Disabled; properties `Title`, `Description`, `Show Description`) and **File Upload Item** (3 variants: Default, Uploading with a Progress instance, Error; properties `Name`, `Meta`, `Show Remove`). The item has no code story of its own, so it maps to the File Upload story's list.
- **Color Picker** (18 variants: Size × Error × Disabled × Swatches None and Selected, text property `Value`): the swatch is 24px with a 2px radius, the preset row has 32px presets, and the selected preset draws `color-picker/preset/border-selected` at 2px.
- **Icon**: `Upload` in all three sizes, the glyph the File Upload drop zone uses (added to `GLYPHS` in the Icon story, and to the manifest).

Measured, dark (37 rows, every set, sizes and parts sampled) and light (24 rows, size `md`), and compared with the UI from a Storybook on :6007: 0 open. The Input Group, Combobox, Date Picker, Command and Calendar sets (the existing sets whose code or tokens changed since the 2026-12-08 pass) were measured again, in dark (31 rows) and light (8 rows, `md`): 0 open. The comparison found one real drift, fixed in the file: the Number Field and Tag Input variants had a radius of 0 after `combineAsVariants` (code uses `input/radius`, 4px); both are bound now. The other findings were the comparison measuring the wrong thing, and the config says so: the value and placeholder of the three fields are attributes of an `input`, not text nodes (`layer` allow entries); the Color Picker swatch reads `#1f3a5f` because the Default story's play function retypes the value; and the File Upload Item `Error` row is `unrenderable`, because the list story's play function removes the error row.

A full pass over all 68 sets followed the same day: dark, every size (1154 rows, measured in three chunks and typed to disk by hand), and light, size `md` (611 rows, measured in one call). Both come out at 0 open. Three findings were the comparison again, and the config records each: the Button Group vertical `Show Text` row has no matching code render (`h` allow entry), the Color Picker row of presets is dimmed as one layer in Figma but per button in code (`opacity` allow entry), and the Data Table `Loading With Rows` row reads the toolbar spinner's open arc (2px) as the first icon, where code has a bordered ring and its first icon is the sort chevron (1.5px). One tool gap was fixed in the measuring script: a Show instance made from a variant lands on the page, outside the sections' variable modes, so it must set the `components` and `semantic` modes on itself, or a dark pass reads its light colours (71 false findings on the first dark pass). A light run limited to `md` reports four allow entries as unused (Avatar and Select, `size` and `lineHeight`); they belong to the sizes it skips and match in the dark run.

A tool result over the Figma MCP's size limit is saved to a file by the harness, and that file is the JSON the call returned, so a measurement that is too big for the screen can be copied from there with `cp` instead of being typed back in. Return the whole pass in one call and let it spill; below the limit it has to be typed.

Not drawn, and why:

- **Input Group button hover and pressed** (`input-group.button.background-hover` and `background-active`): the Input Group draws no button reactions, and the buttons inside it are drawn at rest. The two variables exist in the file.
- **Command and Combobox 2px focus underline** (`command.input.focus-border`): both only draw it while the field has focus, and no set draws a focus ring (see Known limits).
- **Tag hover, tag remove hover, stepper hover and pressed, preset hover and focus**: states that only exist while the pointer or focus is on the part.
- **Tag Input minimum width of the text field**: Figma cannot bind a minimum width on a text layer.
- **Color Picker selected preset with Error**: the preset row looks the same with or without Error, so it is not drawn.
- **File Upload hover and dragging with Disabled**: a disabled zone takes neither.

## Chart on TanStack Charts, 2026-12-13

PR 208 moved Chart from Recharts to TanStack Charts, so the Chart entry in the config was rewritten for the new DOM and the set was measured again, in dark and light (4 rows, plus the legend and tick text as parts): 0 open, and no Chart allow entry is stale.

- **Root** is `#storybook-root .ts-chart-host` (the DOM is `.ts-chart-host > .ts-chart-surface > svg.ts-chart`), 672 by 378 in both Figma and the UI. The old selector (`#storybook-root > div > div`) was written for the Recharts markup.
- **Stories**: Bars, Lines and Areas. The Areas story was added (`areaY`, the same data and token helpers as the others) because Figma has a `Type=Areas` variant, so the value is rendered instead of listed under `unrenderable`.
- **Tooltip** (`Type=Tooltip`, 113 by 74, just the card): measured from the Lines story, whose `group-x` focus shows a tooltip with a title and one row per series, like the drawing. The harness hovers the chart (`open` with `when: { type: tooltip }`) and the root for that value is `.ts-chart-tooltip` (`rootValues`), so no story has to hold it open. The first run found real drift: `Chart` never set the tooltip font, so it drew `system-ui` with the library's own 650 title weight, and the `chart.tooltip.font-size`, `font-weight` and `gap` tokens were unused. `Chart` now inherits the family from the page, like the axis text (a component can only bind component tokens, so the sans family is not bound; `--ts-chart-tooltip-font: inherit` does not work, since `inherit` in a custom property inherits the property), and rules on `.ts-chart-tooltip`, `.ts-chart-tooltip__title` and `.ts-chart-tooltip__rows` set the weight, size and a 1.3333 line height (the 16px line Figma draws at 12px), the title's bottom margin and the rows' gap from the tokens (`!` outranks the library's inline styles; the class names are written with `String.raw` so the escaped underscores reach Tailwind). Measured in dark and light: 0 open, with two allow entries (`w`: the two draw different text; `gap`: the UI spacing is margin and row-gap on a block, so the root has no flex gap to read).
- **Parts**: the whole-chart row compares the first text in each tree, and that is the legend label in Figma but the first axis tick in the UI (TanStack draws the legend after the axes). So the legend label (Figma layer `Desktop`, UI `[data-ts-key=legend] text`) and the first tick (`x-tick`, `[data-ts-key=axes] text`) are compared as parts (`PARTS = { Chart: ["Desktop", "x-tick"] }` in `measure-library.js`), and the root's first-text size and colour carry six allow entries (Bars, Lines and Areas, `$`-anchored so they cannot hide a part).
- **Real drift found and fixed in code**: the first run showed 11px text and dimmed fills everywhere. TanStack draws every tick and legend label with its own `font-size` and `fill-opacity` attributes, so the host's inherited token size never reached them, and the `chart.legend.*` tokens were not used at all. `Chart` now sets the axis text to `chart.axis.font-size` (12px) and the legend text to `chart.legend.font-size` (14px) and `chart.legend.text` through a CSS rule on `[data-ts-key=axes]` and `[data-ts-key=legend]` (a rule outranks an attribute), and `chartAxis` and `chartLegend` pass the same sizes to the library so it lays the labels out at the size they are drawn. The Tailwind arbitrary variant cannot select the BEM class `.ts-chart__legend` (the double underscore is turned into spaces), which is why the rule uses the `data-ts-key` attributes.
- **Line height**: SVG text ignores line height, so the UI value is only what the container inherits; the one `lineHeight` entry says so.
- **Series colours** and the shapes themselves (bars, lines, areas, grid) are not compared: the comparison reads the first text, the box and the first stroked vector, and the series fills are `chart.series.fill-*` in both.

## Full pass of 2026-12-13 (after the Base UI move)

The first full pass since plan 226 moved the primitive layer to Base UI. All 70 mapped sets were measured at size `md` / `default` only, in dark and in light (571 variants each; Icon is unmapped): **0 open in both modes**. Non-default sizes were not run, so the allow entries that only apply to them (Avatar size and line height, Select size and line height) show as "matched nothing"; that is expected for this partial run, not rot.

The run found selector rot, not look drift. The config was written against the previous primitive library's attributes (`data-state`, `role=radiogroup`, `span[data-orientation]`, `data-input-otp-container`), and after the move the harvester silently skipped 66 variants. Repaired in the config, then compared in both modes:

- **Slider**: Base UI draws `div[role=group]` > control > track > indicator, with the thumb a sibling of the track.
- **Toggle Group**: root `[role=group]`, rows `button[aria-pressed=true|false]`.
- **Input OTP**: root `[role=group]`, slot is the first `input`. The digits are input values, so the text rows carry allow entries (the group's first text is the visually hidden label; the slot's computed font is 18px / 500 / 18px, as in Figma).
- **Tabs** (`[data-active]`), **Accordion** (`[data-closed]`), **Context Menu** (the story's trigger is a `div`, not a `span`), **Select** (the popup is `div:has(> [role=listbox])`, not the listbox inside it).
- **Autocomplete** is measured with `ONLY_PARTS` like Select (its Figma root is a stack that wraps the field and the popup, not the field). `ONLY_PARTS` in `measure-library.js` is therefore `["Select", "Autocomplete"]` for a full run.
- The Select `Open` trigger carries a fill allow entry for the hover the harness leaves on it, as the Autocomplete field already does.

Left as they were, all listed under "no UI measurement" (26 at the time of the pass): Radio checked, Toggle Group vertical pressed row, File Upload Item error, Autocomplete empty, Command with results, Navigation Menu active, Pagination many pages, Accordion open and the parts that exist only in Figma. Scrollbar horizontal was in this list at the time of the pass because `ScrollArea` only mounted one vertical `ScrollBar`, so the Horizontal story showed an overflowing row with no scrollbar. It now mounts both (each only while its axis overflows), and the horizontal thumb's minimum follows its axis (a minimum width, not the vertical minimum height that made it 40px tall); Scrollbar horizontal is compared, with one width allow entry for the story box and the proportional thumb.

Transport: one `use_figma` call returns at most 64,000 bytes, so the rows were measured in three chunks, light rows in full and dark as colour-only rows laid over them (sizes do not change with the mode), then rebuilt into the two metrics files.

## Non-default sizes, 2026-12-14

The full pass covered `md` / `default` only. The non-default sizes (`sm`, `lg`, and Avatar `xl`) were measured the next day in light: 241 rows in 27 sets, resting variants only (no hover, pressed, disabled or loading, no `Size=icon`, and Icon is unmapped). **0 open**. Colours do not change with size, so no dark run was repeated.

- 16 rows have no UI measurement, all already listed as unrenderable: Radio checked (sm, lg), Autocomplete empty (sm, lg) and the Tabs size rows (the story ignores the `size` arg).
- The two Select allow entries for text `size` and `lineHeight` on `:: select-stack` matched nothing at any size, so they were removed. The Avatar `size` and `lineHeight` entries now match.
- The Select item rows, Dialog parts and the Avatar sizes agree with Figma at every size.

Measuring that many rows fits in one `use_figma` call (about 34 kB) when each row is delta-encoded and only the non-default resting variants are read; the Figma sandbox has no `fetch`, so the result is saved by hand.

## Unrenderable variants, 2026-12-14

The eight sets that had an `unrenderable` entry now render, and the key is unused. Each was compared in light, and in dark for the colour-bearing parts: 0 open.

- **Radio `Checked=True`**: `root` takes a `{checked}` placeholder (`aria-checked={checked}`); the Default story already shows both.
- **Pagination `With Many Pages`**: `valueStories` points at the `WithManyPages` story. The ellipsis row is the code's icon plus a visually hidden label, so its text size, weight and line height are allowed (the item box matches). Comparing it found real drift, fixed in the file: both dots layers were bound to `pagination/text`, the code colours the ellipsis with `pagination/ellipsis-text`.
- **File Upload Item `Error`**: a new `ItemStates` story keeps a failed row in place (the list story's play function removes it).
- **Accordion `Open`**: `rootValues` picks `[data-open]` and the `open` step clicks the trigger; the story's open panel wraps, so its height is allowed.
- **Command `With Results`**: the Default palette story is compared. Its first text is the group heading (not the `Search...` placeholder), so four text properties are allowed. The `rounded-lg`, `border` and `shadow-md` allow entries now cover both Command stories.
- **Navigation Menu `Active`**: a new `ActiveLink` story passes `active` to the first link. Widths follow the story's own labels, as in the other states.
- **Autocomplete `Empty`**: `open` steps accept `type` (text typed after the click); the list is opened with `zzz`, which matches nothing.
- **Tabs `sm` and `lg`**: a new `Sized` story takes a `size` arg and `valueStories` points `sm` and `lg` at it. The gap and panel-text allow entries now cover every size.
- **Toggle Group `Vertical` and Table `With Footer`** (the last two rows without a measurement): the `Vertical` story now opens with `Home` pressed, and the `WithFooter` story has a caption, as the Figma variants draw. A Toggle Group colour allow entry became stale and was removed.

## Known limits

Not measured, and why:

- **Navigation Menu** is mapped by its parts: the list, three rows (a link, a trigger with the chevron, a link) and the open viewport box (border, radius, shadow, fill). The story's open content is a bespoke grid with story-only gradient classes, so the viewport's size and first text are allowed, as are the list width (the story's own labels) and the gap (the code spaces with margins). `State=Active` is rendered by the `ActiveLink` story since 2026-12-14. The viewport is portalled to the body (inside a Base UI positioner wrapper), so its selector starts at the wrapper, not at the story root. The `Orientation=Vertical` variants (added 2026-11-12) map to the story's `orientation` arg and were compared in light on 2026-11-15: 0 open. The one difference is the row width (Figma 109, code 114.64): Figma's space-between rows hug without the chevron's 4px spacing, which the code counts (two allow entries, Default and Open). `State=Active` is compared the same way. The vertical variants were measured in dark on 2026-12-08 (see the full pass above).
- **Site Header `size=sm`**: the story ignores the `size` URL arg, so the sm rows compare against the default size (allow entries).
- **Variants a story cannot render** (`unrenderable`): none, and every Figma row has a UI measurement except parts that exist only in Figma.
- **Table selected row**: the table story renders no selected row.
- **Hover and pressed inside overlays**: Dropdown Menu and Context Menu hover (first item) are measured with `stateTarget`; pressed and the Menubar items are not.
- **Icon stroke** is compared for the first stroked icon only, and only when both sides have one. The Badge's Show Icon and Show Dismiss rows also compare the icon's drawn size (`badge.icon-size.sm|md|lg`: 12, 12 and 16px). The UI side is the width actually drawn: `icon.stroke-width.sm|md|lg` (1.5, 2, 2.5px) is non-scaling in the `Icon` (`vector-effect: non-scaling-stroke`), so it draws the same pixels in Figma and in code, and each component passes the `size` that matches its icon. A component that draws its own svg (Checkbox) must do the same, and where the stroke should differ by size it gets one token per size (`checkbox.icon-stroke-width.sm`, `.md`, `.lg`: 1.5, 2.5, 3.5px), drawn as written and bound to the same variable in Figma. The `Icon` set itself is not mapped.
- The focus ring, a second text layer or icon (beyond the stroke), and the Input and Textarea placeholder colour (an attribute in the UI, a text layer in Figma) are not compared.
