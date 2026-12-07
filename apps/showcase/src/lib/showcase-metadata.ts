/**
 * showcase-metadata.ts
 *
 * Single source of truth for all counts shown across the Showcase app.
 * Counts are derived at request-time from actual source files — never hardcoded.
 *
 * USAGE: Import only in Server Components or server-side utilities.
 * Do NOT import in Client Components (files with "use client").
 *
 * Token counts → read from packages/tokens/io/sync (Figma Variables sync, either layout)
 * Component count → walk packages/ui/src/*.tsx (exclude pattern-level files)
 * Pattern counts → walk apps/storybook/stories/patterns/**\/*.stories.tsx
 */

import { cache } from "react";
import fs from "fs";
import path from "path";
import { readSyncCollection } from "@wyliedog/tokens/read-sync";

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------
// Next.js sets process.cwd() to the app root (apps/showcase/), regardless of
// how webpack compiles the server bundle. We navigate from there to reach
// sibling packages in the monorepo. __dirname is NOT reliable here because
// webpack may resolve it to the .next/ output directory at runtime.

const MONOREPO_ROOT = path.resolve(process.cwd(), "../..");
const TOKENS_SYNC_DIR = path.join(MONOREPO_ROOT, "packages/tokens/io/sync");
const UI_SRC_DIR = path.join(MONOREPO_ROOT, "packages/ui/src");
const STORIES_COMPONENTS_DIR = path.join(
  MONOREPO_ROOT,
  "apps/storybook/stories/Components"
);
const PATTERNS_DIR = path.join(
  MONOREPO_ROOT,
  "apps/storybook/stories/Patterns"
);

// ---------------------------------------------------------------------------
// Token metadata
// ---------------------------------------------------------------------------

/**
 * Pattern-level compositions in packages/ui/src — these ship as UI primitives
 * but their Storybook stories live under `stories/patterns/`, so they are
 * excluded from the component count.
 */
const PATTERN_LEVEL_COMPONENTS = new Set(["card-grid.tsx", "feature-grid.tsx"]);

interface SyncCollection {
  variables: Record<string, unknown>;
}

function loadSync(filename: string): SyncCollection {
  try {
    // The shared reader handles either sync layout; the collection is named
    // after the file ("primitive.json" is "primitive").
    const parsed = readSyncCollection(
      TOKENS_SYNC_DIR,
      filename.replace(/\.json$/, "")
    );
    // Each collection is an array with one object whose only key is its name
    return Object.values(parsed[0])[0];
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Failed to load token sync file "${filename}": ${message}`);
  }
}

function countTokensInFile(filename: string): number {
  const collection = loadSync(filename);
  return Object.keys(collection.variables).length;
}

/** Count variables whose key starts with the given prefix (before first dot). */
function countByPrefix(collection: SyncCollection, prefix: string): number {
  return Object.keys(collection.variables).filter(
    (k) => k.split(".")[0] === prefix
  ).length;
}

export interface TokenMeta {
  /** Tokens in primitive.json (color scales, spacing steps, …) */
  primitive: number;
  /** Tokens in semantic.json (bg-primary, text-muted, …) */
  semantic: number;
  /** Tokens in components.json (per-component design decisions) */
  component: number;
  /** Sum of all three tiers */
  total: number;
}

export function getTokenMeta(): TokenMeta {
  const primitive = countTokensInFile("primitive.json");
  const semantic = countTokensInFile("semantic.json");
  const component = countTokensInFile("components.json");
  return {
    primitive,
    semantic,
    component,
    total: primitive + semantic + component,
  };
}

// ---------------------------------------------------------------------------
// Token subcategory metadata
// ---------------------------------------------------------------------------

export interface TokenSubcategoryMeta {
  /** color.* vars across primitive + semantic */
  colors: number;
  /** space.* vars in primitive */
  spacing: number;
  /** typography.* vars in primitive */
  typography: number;
  /** shadow.* vars across primitive + semantic */
  shadows: number;
  /** border-radius.* vars in primitive */
  radii: number;
  /** duration.* vars in primitive */
  motion: number;
  /** border-width.* vars in primitive */
  borders: number;
  /** opacity.* vars across primitive + semantic */
  opacity: number;
}

export function getTokenSubcategoryMeta(): TokenSubcategoryMeta {
  const primitive = loadSync("primitive.json");
  const semantic = loadSync("semantic.json");

  return {
    colors:
      countByPrefix(primitive, "color") + countByPrefix(semantic, "color"),
    spacing: countByPrefix(primitive, "space"),
    typography: countByPrefix(primitive, "typography"),
    shadows:
      countByPrefix(primitive, "shadow") + countByPrefix(semantic, "shadow"),
    radii: countByPrefix(primitive, "border-radius"),
    motion: countByPrefix(primitive, "duration"),
    borders: countByPrefix(primitive, "border-width"),
    opacity:
      countByPrefix(primitive, "opacity") + countByPrefix(semantic, "opacity"),
  };
}

// ---------------------------------------------------------------------------
// Component metadata
// ---------------------------------------------------------------------------

export interface ComponentMeta {
  /** Number of component source files (pattern-level compositions excluded) */
  count: number;
  /** Number of Storybook story categories for components */
  categories: number;
}

/**
 * Counts tsx files in packages/ui/src, excluding pattern-level compositions.
 * Category count is derived from the number of subdirectories in
 * apps/storybook/stories/Components/.
 */
export function getComponentMeta(): ComponentMeta {
  const files = fs
    .readdirSync(UI_SRC_DIR)
    .filter((f) => f.endsWith(".tsx") && !PATTERN_LEVEL_COMPONENTS.has(f));

  let categories = 6; // fallback
  try {
    const entries = fs.readdirSync(STORIES_COMPONENTS_DIR, {
      withFileTypes: true,
    });
    categories = entries.filter((e) => e.isDirectory()).length;
  } catch {
    // if dir doesn't exist, keep default
  }

  return { count: files.length, categories };
}

// ---------------------------------------------------------------------------
// Component category counts
// ---------------------------------------------------------------------------

const COMPONENT_CATEGORY_LABELS: Record<string, string> = {
  "Content Display": "Content Display",
  "Feedback-Status": "Feedback & Status",
  "Inputs-Controls": "Inputs & Controls",
  "Layout-Structure": "Layout & Structure",
  Navigation: "Navigation",
  "Overlays-Popovers": "Overlays & Popovers",
};

export interface ComponentCategoryCount {
  dirName: string;
  label: string;
  count: number;
}

export function getComponentCategoryCounts(): ComponentCategoryCount[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(STORIES_COMPONENTS_DIR, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries
    .filter((e) => e.isDirectory())
    .map((e) => {
      const dirPath = path.join(STORIES_COMPONENTS_DIR, e.name);
      let count = 0;
      try {
        count = fs
          .readdirSync(dirPath)
          .filter(
            (f) =>
              f.endsWith(".stories.tsx") &&
              !PATTERN_LEVEL_COMPONENTS.has(
                f.replace(/\.stories\.tsx$/, ".tsx")
              )
          ).length;
      } catch {
        // empty
      }
      return {
        dirName: e.name,
        label: COMPONENT_CATEGORY_LABELS[e.name] ?? e.name,
        count,
      };
    });
}

// ---------------------------------------------------------------------------
// Pattern metadata
// ---------------------------------------------------------------------------

export interface PatternMeta {
  /** Total number of pattern story files */
  count: number;
  /** Number of pattern category directories (Overview excluded) */
  categories: number;
}

/**
 * Walks apps/storybook/stories/patterns/ for *.stories.tsx files.
 * The Overview directory contains no story files and is excluded from
 * the category count.
 */
export function getPatternMeta(): PatternMeta {
  const EXCLUDED_DIRS = new Set(["Overview"]);

  const entries = fs.readdirSync(PATTERNS_DIR, { withFileTypes: true });
  const categoryDirs = entries
    .filter((e) => e.isDirectory() && !EXCLUDED_DIRS.has(e.name))
    .map((e) => path.join(PATTERNS_DIR, e.name));

  let storyCount = 0;
  for (const dir of categoryDirs) {
    const stories = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".stories.tsx"));
    storyCount += stories.length;
  }

  return { count: storyCount, categories: categoryDirs.length };
}

// ---------------------------------------------------------------------------
// Pattern category counts
// ---------------------------------------------------------------------------

export interface PatternCategoryCount {
  dirName: string;
  label: string;
  count: number;
}

export function getPatternCategoryCounts(): PatternCategoryCount[] {
  const EXCLUDED_DIRS = new Set(["Overview"]);
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(PATTERNS_DIR, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries
    .filter((e) => e.isDirectory() && !EXCLUDED_DIRS.has(e.name))
    .map((e) => {
      const dirPath = path.join(PATTERNS_DIR, e.name);
      let count = 0;
      try {
        count = fs
          .readdirSync(dirPath)
          .filter((f) => f.endsWith(".stories.tsx")).length;
      } catch {
        // empty
      }
      return {
        dirName: e.name,
        label: e.name,
        count,
      };
    });
}

// ---------------------------------------------------------------------------
// Package versions
// ---------------------------------------------------------------------------

export interface PackageVersions {
  ui: string;
  tokens: string;
  storybook: string;
  plugin: string;
}

function readPackageVersion(pkgPath: string): string {
  try {
    const raw = fs.readFileSync(pkgPath, "utf-8");
    const pkg = JSON.parse(raw) as {
      version?: string;
      devDependencies?: Record<string, string>;
      dependencies?: Record<string, string>;
    };
    return pkg.version ?? "unknown";
  } catch {
    return "unknown";
  }
}

function readStorybookVersion(pkgPath: string): string {
  try {
    const raw = fs.readFileSync(pkgPath, "utf-8");
    const pkg = JSON.parse(raw) as {
      devDependencies?: Record<string, string>;
      dependencies?: Record<string, string>;
    };
    const deps = { ...pkg.devDependencies, ...pkg.dependencies };
    const sbKey = Object.keys(deps).find((k) => k === "@storybook/react-vite");
    if (sbKey) {
      // Strip leading ^ or ~ from semver range
      return deps[sbKey].replace(/^[\^~]/, "");
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function getPackageVersions(): PackageVersions {
  return {
    ui: readPackageVersion(
      path.join(MONOREPO_ROOT, "packages/ui/package.json")
    ),
    tokens: readPackageVersion(
      path.join(MONOREPO_ROOT, "packages/tokens/package.json")
    ),
    storybook: readStorybookVersion(
      path.join(MONOREPO_ROOT, "apps/storybook/package.json")
    ),
    plugin: readPackageVersion(
      path.join(MONOREPO_ROOT, "apps/figma-plugin/package.json")
    ),
  };
}

// ---------------------------------------------------------------------------
// Storybook links
// ---------------------------------------------------------------------------

/** Storybook's id sanitizer: lowercase, non-alphanumerics to "-", trimmed. */
export function storybookId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Where a story file lives in Storybook: its docs page when the file has
 * `autodocs`, otherwise its first story. Built from the file's `title` and
 * exported story names, so it needs no running Storybook. A story that pins
 * its meta `id` (to keep a URL stable when the title is respaced) uses that
 * id, as Storybook does, instead of one derived from the title.
 */
function storyTarget(
  source: string
): { kind: "docs" | "story"; id: string } | null {
  const title = /title:\s*"([^"]+)"/.exec(source);
  if (!title) return null;
  const pinned = /^ {2}id:\s*"([^"]+)"/m.exec(source);
  const base = pinned ? pinned[1] : storybookId(title[1]);
  if (/autodocs/.test(source)) return { kind: "docs", id: `${base}--docs` };
  const first = /export const (\w+)\s*:\s*Story/.exec(source);
  if (!first) return null;
  const name = storybookId(first[1].replace(/([a-z0-9])([A-Z])/g, "$1-$2"));
  return { kind: "story", id: `${base}--${name}` };
}

/**
 * Storybook id for a component: its docs page (`components-feedback-status-alert--docs`)
 * when the story file has `autodocs`, otherwise its first story; null if it has no story file.
 */
export function getStoryDocsId(component: string): string | null {
  try {
    for (const dir of fs.readdirSync(STORIES_COMPONENTS_DIR, {
      withFileTypes: true,
    })) {
      if (!dir.isDirectory()) continue;
      const file = path.join(
        STORIES_COMPONENTS_DIR,
        dir.name,
        `${component}.stories.tsx`
      );
      if (!fs.existsSync(file)) continue;
      const target = storyTarget(fs.readFileSync(file, "utf-8"));
      return target ? target.id : null;
    }
  } catch {
    // fall through
  }
  return null;
}

/**
 * Storybook path (`/docs/<id>--docs`) for a pattern, found by story file name
 * anywhere under apps/storybook/stories/Patterns, or null if it has no story.
 */
export function getPatternDocsPath(file: string): string | null {
  try {
    for (const dir of fs.readdirSync(PATTERNS_DIR, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      const full = path.join(PATTERNS_DIR, dir.name, `${file}.stories.tsx`);
      if (!fs.existsSync(full)) continue;
      const target = storyTarget(fs.readFileSync(full, "utf-8"));
      return target ? `/${target.kind}/${target.id}` : null;
    }
  } catch {
    // fall through
  }
  return null;
}

/** Full Storybook URL for a component's docs page; the site root if unknown. */
export function getStoryDocsUrl(component: string): string {
  const id = getStoryDocsId(component);
  if (!id) return "https://wyliedogstorybook.com";
  const kind = id.endsWith("--docs") ? "docs" : "story";
  return `https://wyliedogstorybook.com/?path=/${kind}/${id}`;
}

// ---------------------------------------------------------------------------
// Site search
// ---------------------------------------------------------------------------

export interface SearchEntry {
  label: string;
  href: string;
  group: "Pages" | "Components";
  /** Leaves the site (the component's Storybook docs). */
  external: boolean;
}

/** "alert-dialog" -> "Alert Dialog" */
function titleCase(file: string): string {
  return file
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * What the header search looks through: the given pages, then every component
 * in packages/ui (pattern-level compositions excluded), each linked to its
 * Storybook docs. Built from the source files, so a new component appears
 * without a list to update.
 */
export function getSearchIndex(
  pages: Array<{ label: string; href: string }>
): SearchEntry[] {
  const components = fs
    .readdirSync(UI_SRC_DIR)
    .filter((f) => f.endsWith(".tsx") && !PATTERN_LEVEL_COMPONENTS.has(f))
    .map((f) => f.replace(/\.tsx$/, ""))
    .sort()
    .map((name): SearchEntry => ({
      label: titleCase(name),
      href: getStoryDocsUrl(name),
      group: "Components",
      external: true,
    }));
  return [
    ...pages.map((p): SearchEntry => ({
      ...p,
      group: "Pages",
      external: false,
    })),
    ...components,
  ];
}

// ---------------------------------------------------------------------------
// Stack facts (versions and how components are built)
// ---------------------------------------------------------------------------

export interface StackMeta {
  /** UI components that import a Radix primitive (react-slot alone does not count) */
  radixBackedComponents: number;
  /** Major.minor of the installed toolchain, e.g. "6.0" */
  react: string;
  typescript: string;
  vite: string;
  tailwind: string;
  next: string;
}

function installedMajorMinor(relativePaths: string[]): string {
  for (const rel of relativePaths) {
    try {
      // Read at build time from the monorepo root on purpose. The ignore comment stops Turbopack
      // from tracing the whole project into the server output because of this dynamic path.
      const raw = fs.readFileSync(
        path.join(/*turbopackIgnore: true*/ MONOREPO_ROOT, rel),
        "utf-8"
      );
      const v = (JSON.parse(raw) as { version?: string }).version;
      if (v) return v.split(".").slice(0, 2).join(".");
    } catch {
      // try the next candidate
    }
  }
  return "unknown";
}

export function getStackMeta(): StackMeta {
  let radixBacked = 0;
  try {
    for (const f of fs.readdirSync(UI_SRC_DIR)) {
      if (!f.endsWith(".tsx") || PATTERN_LEVEL_COMPONENTS.has(f)) continue;
      const src = fs.readFileSync(path.join(UI_SRC_DIR, f), "utf-8");
      const radix = [...src.matchAll(/from "@radix-ui\/react-([a-z-]+)"/g)];
      if (radix.some((m) => m[1] !== "slot")) radixBacked += 1;
    }
  } catch {
    radixBacked = 0;
  }
  return {
    radixBackedComponents: radixBacked,
    react: installedMajorMinor(["packages/ui/node_modules/react/package.json"]),
    typescript: installedMajorMinor(["node_modules/typescript/package.json"]),
    vite: installedMajorMinor([
      "apps/storybook/node_modules/vite/package.json",
    ]),
    tailwind: installedMajorMinor([
      "packages/ui/node_modules/tailwindcss/package.json",
    ]),
    next: installedMajorMinor(["apps/showcase/node_modules/next/package.json"]),
  };
}

// ---------------------------------------------------------------------------
// Convenience: all metadata in one call
// ---------------------------------------------------------------------------

export interface ShowcaseMeta {
  tokens: TokenMeta;
  tokenSubcategories: TokenSubcategoryMeta;
  components: ComponentMeta;
  componentCategories: ComponentCategoryCount[];
  patterns: PatternMeta;
  patternCategories: PatternCategoryCount[];
  versions: PackageVersions;
  stack: StackMeta;
}

// Memoized with React's cache() so the ~10 synchronous fs reads/JSON parses
// this pulls together run once per render pass instead of once per call site
// (6 page components call this independently). Memoization is real under
// Next.js's build/server runtime, where the `react-server` module condition
// resolves to React's request-scoped cache implementation — but NOT under
// this package's vitest config (`environment: "node"`, no `react-server`
// condition), where `cache()` resolves to a plain pass-through stub. That
// mismatch means no unit test in this repo can assert memoization directly;
// see Plan 079 for the investigation.
export const getShowcaseMeta = cache((): ShowcaseMeta => {
  return {
    tokens: getTokenMeta(),
    tokenSubcategories: getTokenSubcategoryMeta(),
    components: getComponentMeta(),
    componentCategories: getComponentCategoryCounts(),
    patterns: getPatternMeta(),
    patternCategories: getPatternCategoryCounts(),
    versions: getPackageVersions(),
    stack: getStackMeta(),
  };
});
