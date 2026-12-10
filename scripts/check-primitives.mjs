#!/usr/bin/env node
// Primitive-library ratchet (plan 226, ADR 0002).
//
// The UI package is moving from Radix UI to Base UI one component family at a time, and both
// libraries live in it until the last phase. This check counts the files in packages/ui/src
// (tests included) that import a @radix-ui package and fails when the count goes UP, so no
// component can move back to Radix and no new file can start on it. The count only goes down:
// it starts at the baseline in scripts/check-primitives.baseline.json and ends at 0.
//
// When the count is below the baseline the check passes and says so; run it with --update to
// lower the baseline and commit the new number with the change that earned it. It never raises
// the baseline.
//
//   node scripts/check-primitives.mjs            check against the baseline
//   node scripts/check-primitives.mjs --list     also print every file and what it imports
//   node scripts/check-primitives.mjs --update   lower the baseline to the current count
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baselineFile = "scripts/check-primitives.baseline.json";
export const SCAN_DIRS = ["packages/ui/src"];
const SKIP_DIRS = new Set(["node_modules", "dist", "coverage", ".vitest"]);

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

// Every source file under `dirs` that imports a @radix-ui package, with what it imports.
export function scan(rootDir = root, dirs = SCAN_DIRS) {
  const files = new Map();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(path.join(rootDir, dir), {
      withFileTypes: true,
    })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(rel);
      } else if (/\.(tsx?|jsx?|mjs|cjs)$/.test(entry.name)) {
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

// What the count means against the baseline.
export function evaluate(count, baseline) {
  if (count > baseline)
    return {
      ok: false,
      message: `${count} files import @radix-ui, the baseline is ${baseline}. A component moved back to Radix or a new file started on it. Use Base UI (plan 226).`,
    };
  if (count < baseline)
    return {
      ok: true,
      message: `${count} files import @radix-ui, below the baseline of ${baseline}. Run \`node scripts/check-primitives.mjs --update\` and commit the lower baseline.`,
    };
  return {
    ok: true,
    message: `${count} files import @radix-ui, equal to the baseline.`,
  };
}

function run() {
  const args = new Set(process.argv.slice(2));
  const baselinePath = path.join(root, baselineFile);
  const baseline = JSON.parse(fs.readFileSync(baselinePath, "utf8")).files;
  const files = scan();
  const packages = new Set([...files.values()].flat());
  const result = evaluate(files.size, baseline);

  if (args.has("--list"))
    for (const [file, imports] of files)
      console.log(`  ${file}: ${imports.join(", ")}`);

  if (args.has("--update")) {
    if (files.size > baseline) {
      console.error(`Primitives: ${result.message}`);
      process.exit(1);
    }
    fs.writeFileSync(
      baselinePath,
      `${JSON.stringify({ files: files.size }, null, 2)}\n`
    );
    console.log(`Primitives: baseline set to ${files.size}.`);
    return;
  }

  const summary = `${result.message} (${packages.size} @radix-ui packages in use)`;
  if (!result.ok) {
    console.error(`Primitives: ${summary}`);
    process.exit(1);
  }
  console.log(`Primitives OK: ${summary}`);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  run();
