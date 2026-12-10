#!/usr/bin/env node
// Primitive-library guard (plan 226, ADR 0002).
//
// Base UI (@base-ui/react) is the primitive layer. The migration from Radix UI is finished, so this
// check fails on any trace of @radix-ui: an import in a source file (tests and stories included),
// a @radix-ui entry in any package.json dependency field, or a @radix-ui package anywhere in
// pnpm-lock.yaml (so a library that pulls one in underneath fails too). There is no baseline and
// no allowance.
//
//   node scripts/check-primitives.mjs            check the repository
//   node scripts/check-primitives.mjs --list     also print what it scanned
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SCAN_DIRS = [
  "packages/ui/src",
  "apps/storybook/stories",
  "apps/storybook/.storybook",
  "apps/showcase/src",
];
export const MANIFESTS = [
  "package.json",
  "packages/ui/package.json",
  "packages/tokens/package.json",
  "apps/storybook/package.json",
  "apps/showcase/package.json",
  "apps/figma-plugin/package.json",
];
export const LOCKFILE = "pnpm-lock.yaml";
const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
];
const SKIP_DIRS = new Set([
  "node_modules",
  "dist",
  "coverage",
  ".vitest",
  ".next",
  "storybook-static",
]);

const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|\s)\/\/.*$/gm, "$1");

// The @radix-ui packages a source file imports (static, side-effect, dynamic or require).
export function radixImports(src) {
  const text = stripComments(src);
  const found = new Set();
  const patterns = [
    /\bfrom\s*["'](@radix-ui\/[\w.-]+)["']/g,
    /\bimport\s*["'](@radix-ui\/[\w.-]+)["']/g,
    /\bimport\s*\(\s*["'](@radix-ui\/[\w.-]+)["']\s*\)/g,
    /\brequire\s*\(\s*["'](@radix-ui\/[\w.-]+)["']\s*\)/g,
  ];
  for (const pattern of patterns)
    for (const match of text.matchAll(pattern)) found.add(match[1]);
  return [...found].sort();
}

// The @radix-ui packages a package.json lists in any dependency field.
export function radixDependencies(manifest) {
  const found = new Set();
  for (const field of DEPENDENCY_FIELDS)
    for (const name of Object.keys(manifest[field] ?? {}))
      if (name.startsWith("@radix-ui/") || name === "radix-ui") found.add(name);
  return [...found].sort();
}

// Every source file under `dirs` that imports a @radix-ui package, with what it imports.
export function scan(rootDir = root, dirs = SCAN_DIRS) {
  const files = new Map();
  const walk = (dir) => {
    const abs = path.join(rootDir, dir);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(rel);
      } else if (/\.(tsx?|jsx?|mjs|cjs|mdx)$/.test(entry.name)) {
        const imports = radixImports(
          fs.readFileSync(path.join(rootDir, rel), "utf8")
        );
        if (imports.length) files.set(rel, imports);
      }
    }
  };
  for (const dir of dirs) walk(dir);
  return files;
}

// Every manifest that lists a @radix-ui package, with what it lists.
export function scanManifests(rootDir = root, manifests = MANIFESTS) {
  const found = new Map();
  for (const file of manifests) {
    const abs = path.join(rootDir, file);
    if (!fs.existsSync(abs)) continue;
    const deps = radixDependencies(JSON.parse(fs.readFileSync(abs, "utf8")));
    if (deps.length) found.set(file, deps);
  }
  return found;
}

// The Radix packages a lockfile resolves, direct or underneath another library.
export function radixInLockfile(text) {
  const found = new Set();
  for (const match of text.matchAll(
    /(@radix-ui\/[\w.-]+|\bradix-ui)@[\w.^~-]+/g
  ))
    found.add(match[1]);
  return [...found].sort();
}

export function scanLockfile(rootDir = root, lockfile = LOCKFILE) {
  const abs = path.join(rootDir, lockfile);
  if (!fs.existsSync(abs)) return [];
  return radixInLockfile(fs.readFileSync(abs, "utf8"));
}

function run() {
  const args = new Set(process.argv.slice(2));
  const files = scan();
  const manifests = scanManifests();
  const locked = scanLockfile();
  const problems = [
    ...[...files].map(
      ([file, imports]) => `${file} imports ${imports.join(", ")}`
    ),
    ...[...manifests].map(
      ([file, deps]) => `${file} depends on ${deps.join(", ")}`
    ),
    ...(locked.length
      ? [`${LOCKFILE} resolves ${locked.join(", ")} (a dependency pulls it in)`]
      : []),
  ];

  if (args.has("--list"))
    console.log(
      `Scanned ${SCAN_DIRS.join(", ")} and ${MANIFESTS.length} manifests.`
    );

  if (problems.length) {
    console.error(
      `Primitives: ${problems.length} use of @radix-ui. Base UI is the primitive layer (plan 226, ADR 0002).`
    );
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(
    "Primitives OK: no @radix-ui import, dependency or locked package."
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  run();
