// Tests for scripts/update-coverage-doc.mjs, on a small fixture doc and summary.
import test from "node:test";
import assert from "node:assert/strict";
import { renderCoverageDoc } from "../update-coverage-doc.mjs";

const doc = `# Testing and Coverage Status

**Overall Coverage:** 90.00% lines / 90.00% statements (exceeds 80% threshold)

| Metric     | Current | Target | Status            |
| ---------- | ------- | ------ | ----------------- |
| Statements | 90.00%  | 80%    | ✅ Pass (+10.00%) |
| Lines      | 90.00%  | 80%    | ✅ Pass (+10.00%) |
| Functions  | 90.00%  | 80%    | ✅ Pass (+10.00%) |
| Branches   | 90.00%  | 70%    | ✅ Pass (+20.00%) |

- **Component tests:** 90.00% lines overall (every component is tested)
- **Utility tests:** 90% lines (utils.ts), 90.00% lines (test-utils.ts)
- **Test files:** 10 passing test files

Branch coverage (90.00%) trails line coverage.
Tests Passing: 1,783
`;

const summary = {
  total: {
    statements: { pct: 99.33 },
    lines: { pct: 99.76 },
    functions: { pct: 99.56 },
    branches: { pct: 92.74 },
  },
  "/repo/packages/ui/src/lib/utils.ts": { lines: { pct: 100 } },
  "/repo/packages/ui/src/lib/test-utils.ts": { lines: { pct: 98.78 } },
};

test("rewrites the table, headline, prose and test file count", () => {
  const out = renderCoverageDoc(doc, summary, 62);
  assert.match(
    out,
    /\| Statements \| 99\.33%\s+\| 80%\s+\| ✅ Pass \(\+19\.33%\) \|/
  );
  assert.match(
    out,
    /\| Lines\s+\| 99\.76%\s+\| 80%\s+\| ✅ Pass \(\+19\.76%\) \|/
  );
  assert.match(
    out,
    /\| Functions\s+\| 99\.56%\s+\| 80%\s+\| ✅ Pass \(\+19\.56%\) \|/
  );
  assert.match(
    out,
    /\| Branches\s+\| 92\.74%\s+\| 70%\s+\| ✅ Pass \(\+22\.74%\) \|/
  );
  assert.match(out, /99\.76% lines \/ 99\.33% statements/);
  assert.match(out, /99\.76% lines overall/);
  assert.match(out, /Branch coverage \(92\.74%\)/);
  assert.match(out, /62 passing test files/);
  assert.match(
    out,
    /100% lines \(utils\.ts\), 98\.78% lines \(test-utils\.ts\)/
  );
});

test("leaves the hand-kept test counts alone", () => {
  assert.match(renderCoverageDoc(doc, summary, 62), /Tests Passing: 1,783/);
});

test("is a no-op when the doc already matches", () => {
  const once = renderCoverageDoc(doc, summary, 62);
  assert.equal(renderCoverageDoc(once, summary, 62), once);
});
