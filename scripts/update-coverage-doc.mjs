#!/usr/bin/env node
/**
 * Rewrites the figures in documentation/reference/testing-coverage.md from the last UI coverage
 * run, so the doc is regenerated instead of hand-edited each time a component changes them.
 *
 *   pnpm docs:coverage   # runs the coverage, then this script
 *
 * It updates what `scripts/check-docs.mjs` verifies: the four percentages in the table (and the
 * margin over each target), the same two figures in the headline, the line-coverage and branch
 * figures quoted in prose, the utility file figures, and the test file count. It does not touch
 * the passing and skipped test counts: coverage output has no test count, so those stay a
 * hand-kept snapshot (check-docs does not check them either).
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DOC = "documentation/reference/testing-coverage.md";
const SUMMARY = "packages/ui/coverage/coverage-summary.json";
const UI_SRC = "packages/ui/src";

const METRICS = [
  ["Statements", "statements"],
  ["Lines", "lines"],
  ["Functions", "functions"],
  ["Branches", "branches"],
];

const pct = (n) => `${n.toFixed(2)}%`;

/** Counts the test files under packages/ui/src, the way check-docs does. */
export function countTestFiles(srcDir = UI_SRC) {
  return fs
    .readdirSync(srcDir, { recursive: true })
    .filter((f) => /\.test\.tsx?$/.test(f)).length;
}

/** Returns the doc with its figures taken from `summary` (coverage-summary.json) and `testFiles`. */
export function renderCoverageDoc(doc, summary, testFiles) {
  const total = summary.total;
  let out = doc;

  for (const [label, key] of METRICS) {
    const row = new RegExp(
      `(\\|\\s*${label}\\s*\\|\\s*)[\\d.]+%(\\s*\\|\\s*(\\d+)%\\s*\\|\\s*✅ Pass \\(\\+)[\\d.]+%`
    );
    out = out.replace(
      row,
      (_, head, mid, target) =>
        `${head}${pct(total[key].pct)}${mid}${(total[key].pct - Number(target)).toFixed(2)}%`
    );
  }

  out = out.replace(
    /(\*\*Overall Coverage:\*\* )[\d.]+% lines \/ [\d.]+% statements/,
    `$1${pct(total.lines.pct)} lines / ${pct(total.statements.pct)} statements`
  );
  out = out.replace(
    /[\d.]+% lines overall/,
    `${pct(total.lines.pct)} lines overall`
  );
  out = out.replace(
    /(Branch coverage \()[\d.]+%\)/,
    `$1${pct(total.branches.pct)})`
  );
  out = out.replace(
    /(\*\*Test files:\*\* )\d+( passing test files)/,
    `$1${testFiles}$2`
  );

  const fileLines = (name) => {
    const hit = Object.entries(summary).find(
      ([file]) =>
        file !== "total" &&
        file.split(path.sep).join("/").endsWith(`/src/lib/${name}`)
    );
    return hit ? hit[1].lines.pct : null;
  };
  const utils = fileLines("utils.ts");
  const testUtils = fileLines("test-utils.ts");
  if (utils !== null && testUtils !== null) {
    out = out.replace(
      /[\d.]+% lines \(utils\.ts\), [\d.]+% lines \(test-utils\.ts\)/,
      `${pct(utils).replace(/\.00%$/, "%")} lines (utils.ts), ${pct(testUtils)} lines (test-utils.ts)`
    );
  }
  return out;
}

function main() {
  if (!fs.existsSync(SUMMARY)) {
    console.error(
      `No ${SUMMARY}. Run \`pnpm docs:coverage\`, which runs the coverage first.`
    );
    process.exit(1);
  }
  const summary = JSON.parse(fs.readFileSync(SUMMARY, "utf8"));
  const before = fs.readFileSync(DOC, "utf8");
  const after = renderCoverageDoc(before, summary, countTestFiles());
  if (after === before) {
    console.log(`${DOC} already matches the last coverage run.`);
    return;
  }
  fs.writeFileSync(DOC, after);
  console.log(`Updated ${DOC} from ${SUMMARY}. Review the diff, then commit.`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
