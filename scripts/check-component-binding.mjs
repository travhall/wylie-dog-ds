#!/usr/bin/env node
// Binding check for the UI package (Plan 193).
//
// The rule: components bind only to component tokens. Every --color-* reference in
// packages/ui/src (tests excluded) must be a color token from the components
// collection. A reference to a semantic or primitive color is a violation, with
// the documented exceptions below.
//
// Everything that is not a color is covered too (Plan 198), in every file of
// packages/ui/src (tests excluded): a variable reference to a token that is not in
// the components collection (a semantic or primitive such as --space-icon-size-md,
// --shadow-md, --layer-modal, --duration-normal, --border-radius-md,
// --line-height-none) is a violation. The exceptions are the focus indicator and
// the variables Radix sets at runtime. A font family is a component token too (Plan 217:
// the Badge's mono family was a primitive reference that Figma never saw).
//
// Compositions are components too (Plan 196): the files in
// packages/ui/src/compositions and the pattern-level compositions card-grid.tsx and
// feature-grid.tsx also fail on a hardcoded Tailwind scale utility (px-4, gap-8,
// h-16, max-w-4xl, text-lg, font-bold, rounded-md, z-50 ...), unless it is a
// documented layout exception.
//
// Reads the tracked token source, so no build is needed.
// Usage: node scripts/check-component-binding.mjs

import fs from "node:fs";
import path from "node:path";
import { stripVariants } from "./class-variants.mjs";
import { readSyncCollection } from "../packages/tokens/lib/read-sync.js";

const SYNC_DIR = "packages/tokens/io/sync";
const srcDir = "packages/ui/src";

// Documented exceptions. Each needs a reason; keep this list short.
// An entry matches a reference by exact name, or by prefix when it ends in "-".
const ALLOWLIST = [
  {
    name: "--color-focus-ring",
    reason:
      "Focus indicator outline: one centralized semantic token on purpose, so the indicator is the same everywhere (Plan 193 decision 2, kept by Plan 197).",
  },
  {
    name: "--space-focus-",
    reason:
      "Focus indicator width, offset and halo width: the dimensions of the same centralized indicator, shared by every component through focusRingClasses (Plan 197).",
  },
  {
    name: "--color-focus-halo",
    reason:
      "Focus indicator halo: the second tone of the same centralized indicator (Plan 197).",
  },
  {
    name: "--space-icon-size-",
    reason:
      "The Icon component exists to expose the semantic icon.size scale (sm to lg); component tokens such as dialog.close-button.icon-size alias the same scale for their own icons (Plan 217).",
  },
  {
    name: "--radix-",
    reason:
      "Variables Radix sets at runtime (trigger, viewport and content sizes): measurements, not design tokens.",
  },
  {
    name: "--transform-origin",
    reason:
      "Variable Base UI sets on a popup Positioner (where the popup anchors, for the open and close motion): a measurement, not a design token. Phase 0 spike of plan 226.",
  },
  {
    name: "--anchor-",
    reason:
      "Anchor width and height Base UI sets on a popup Positioner (a select or combobox list is as wide as its trigger): measurements, not design tokens (plan 226, lib/popup.ts).",
  },
  {
    name: "--available-",
    reason:
      "Room left on screen around a popup, set by Base UI on the Positioner: measurements, not design tokens (plan 226, lib/popup.ts).",
  },
  {
    name: "--accordion-panel-",
    reason:
      "Panel height and width Base UI measures and sets on an accordion panel, for the expand and collapse motion: measurements, not design tokens (plan 226).",
  },
  {
    name: "--collapsible-panel-",
    reason:
      "Panel height and width Base UI measures and sets on a collapsible panel, for the expand and collapse motion: measurements, not design tokens (plan 226).",
  },
  {
    name: "--drawer-swipe-movement-",
    reason:
      "How far the user has dragged a drawer, written by Base UI while it is swiped: a measurement, not a design token (plan 226).",
  },
  {
    name: "--drawer-snap-point-offset",
    reason:
      "Where a drawer rests between its snap points, written by Base UI: a measurement, not a design token (plan 226).",
  },
  {
    name: "--popup-",
    reason:
      "Size of a navigation menu's popup for the content showing, set by Base UI so the panel can animate between items: a measurement, not a design token (plan 226).",
  },
  {
    name: "--positioner-",
    reason:
      "Size of a popup's Positioner, set by Base UI: measurements, not design tokens (plan 226).",
  },
];

// Layout exceptions for compositions (none are needed today): utilities that carry
// no design decision, or that belong to another system. Matched against the class with its variants
// (sm:, focus:, ...) removed. A value in LAYOUT_VALUES is always allowed.
const LAYOUT_VALUES = ["0", "auto", "full", "screen", "min", "max", "fit"];
const COMPOSITION_LITERAL_ALLOWLIST = [];

const variables = Object.assign(
  {},
  ...readSyncCollection(SYNC_DIR, "components")
).components.variables;
// The token build does not double the prefix: a component named "color-picker" is
// --color-picker-*, not --color-color-picker-*.
const colorVarName = (key) =>
  key.startsWith("color-") ? `--${key}` : `--color-${key}`;
const componentColors = new Set(
  Object.entries(variables)
    .filter(([, token]) => token.$type === "color")
    .map(([name]) => colorVarName(name.replaceAll(".", "-")))
);

// CSS variable name of every component token, by the naming of the token build
// (packages/tokens/style-dictionary.config.js): spacing and dimension are
// --space-*, duration --duration-*, numbers --font-size-*, --font-weight-*,
// --line-height-* by name, and any other number is unprefixed (z-index).
const cssVarName = (name, type) => {
  const key = name.replaceAll(".", "-");
  if (type === "color") return colorVarName(key);
  if (type === "spacing" || type === "dimension") return `--space-${key}`;
  if (type === "duration") return `--duration-${key}`;
  if (type === "shadow") return `--shadow-${key}`;
  if (type === "number") {
    if (key.includes("font-weight")) return `--font-weight-${key}`;
    if (key.includes("line-height")) return `--line-height-${key}`;
    if (key.includes("font-size")) return `--font-size-${key}`;
    return `--${key}`;
  }
  return `--${key}`;
};
const componentVars = new Set(
  Object.entries(variables).map(([name, token]) =>
    cssVarName(name, token.$type)
  )
);

const isAllowed = (ref) =>
  ALLOWLIST.some((entry) =>
    entry.name.endsWith("-") ? ref.startsWith(entry.name) : ref === entry.name
  );

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (
        !["__tests__", "node_modules", "dist", "coverage"].includes(entry.name)
      )
        walk(full);
    } else if (
      /\.(ts|tsx)$/.test(entry.name) &&
      !/\.(test|d)\.tsx?$/.test(entry.name)
    ) {
      files.push(full);
    }
  }
})(srcDir);

// Comments mention placeholder names; blank them out, keeping line breaks.
const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|\s)\/\/.*$/gm, "$1");

const problems = [];
let checked = 0;
for (const file of files) {
  const lines = stripComments(fs.readFileSync(file, "utf8")).split("\n");
  lines.forEach((line, index) => {
    for (const match of line.matchAll(
      /--(?:color|typography-font-family|font-family)-[a-z0-9-]*[a-z0-9]/g
    )) {
      const ref = match[0];
      checked++;
      // A component whose name starts with "color-" (Color Picker) also has number tokens such as
      // --color-picker-opacity-disabled, which the pattern above reads as a color reference.
      if (componentColors.has(ref) || componentVars.has(ref) || isAllowed(ref))
        continue;
      problems.push(`${file}:${index + 1}  ${ref}`);
    }
  });
}

// Non-color variable references in every file, and hardcoded scale utilities in the
// compositions.
const SCALE_PROPERTY =
  /^-?(?:p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|space-[xy]|(?:min-|max-)?[hw]|size|inset(?:-[xy])?|top|left|right|bottom|start|end|leading|tracking|rounded(?:-[a-z]{1,2})?|shadow|z|duration|delay|opacity|ring|ring-offset)-(.+)$/;
const SCALE_TEXT = /^text-(?:xs|sm|base|lg|xl|[2-9]xl)$/;
const SCALE_FONT =
  /^font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;
const SCALE_VALUE =
  /^(?:\d[\d./]*|px|xs|sm|md|lg|xl|[2-9]?xl|[2-9]xl|none|tight|snug|normal|relaxed|loose|wide|wider|widest|tighter|prose|base|inner|outer)$/;
// Compositions: the compositions folder and the pattern-level compositions at the
// package root (Plan 198 decision 6).
const PATTERN_COMPOSITIONS = ["card-grid.tsx", "feature-grid.tsx"];
const isComposition = (file) =>
  file.split(path.sep).includes("compositions") ||
  PATTERN_COMPOSITIONS.includes(path.basename(file));
let literalClasses = 0;
let nonColorVars = 0;
for (const file of files) {
  const lines = stripComments(fs.readFileSync(file, "utf8")).split("\n");
  lines.forEach((line, index) => {
    for (const match of line.matchAll(
      /\((?:[a-z]+:)?(--[a-z0-9-]*[a-z0-9])[,)]/g
    )) {
      const ref = match[1];
      if (ref.startsWith("--color-")) continue; // colors: handled above
      nonColorVars++;
      if (componentVars.has(ref) || isAllowed(ref)) continue;
      problems.push(`${file}:${index + 1}  ${ref}  (not a component token)`);
    }
    if (!isComposition(file)) return;
    for (const literal of line.matchAll(/"([^"]*)"|`([^`]*)`/g)) {
      for (const cls of (literal[1] ?? literal[2]).split(/\s+/)) {
        const bare = stripVariants(cls);
        if (!bare || /^[a-z-]*[(\[]/.test(bare) || bare.includes("/")) continue;
        const prop = SCALE_PROPERTY.exec(bare);
        const isLiteral =
          SCALE_TEXT.test(bare) ||
          SCALE_FONT.test(bare) ||
          (prop &&
            SCALE_VALUE.test(prop[1]) &&
            !LAYOUT_VALUES.includes(prop[1]));
        if (!isLiteral) continue;
        literalClasses++;
        if (COMPOSITION_LITERAL_ALLOWLIST.some((entry) => entry.name === bare))
          continue;
        problems.push(
          `${file}:${index + 1}  ${cls}  (hardcoded scale value: add a component token)`
        );
      }
    }
  });
}

if (problems.length) {
  console.error(
    `Component binding: ${problems.length} reference(s) to a token that is not a component token\n`
  );
  for (const p of problems) console.error(`  ${p}`);
  console.error(
    "\nA component binds only to component tokens. Add a token to the components collection in packages/tokens/io/sync that aliases the semantic tone (or the scale, for a non-color value), then reference it."
  );
  process.exit(1);
}
console.log(
  `Component binding OK: ${checked} color references in ${files.length} files, all component tokens or allowlisted (${ALLOWLIST.length} exceptions).`
);
console.log(
  `Non-color OK: ${nonColorVars} variable references in ${files.length} files are component tokens or allowlisted; compositions have ${literalClasses} scale literals (${COMPOSITION_LITERAL_ALLOWLIST.length} allowlisted).`
);
