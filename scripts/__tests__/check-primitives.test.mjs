// Plan 226: the primitive-library ratchet. Run with: pnpm test:scripts
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { evaluate, radixImports, scan } from "../check-primitives.mjs";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../.."
);

test("finds static, side-effect, dynamic and require imports", () => {
  const src = `
    import * as Dialog from "@radix-ui/react-dialog";
    import { Slot } from '@radix-ui/react-slot';
    import "@radix-ui/react-visually-hidden";
    const lazy = () => import("@radix-ui/react-popper");
    const old = require("@radix-ui/react-portal");
  `;
  assert.deepEqual(radixImports(src), [
    "@radix-ui/react-dialog",
    "@radix-ui/react-popper",
    "@radix-ui/react-portal",
    "@radix-ui/react-slot",
    "@radix-ui/react-visually-hidden",
  ]);
});

test("ignores Base UI, other libraries and mentions in comments", () => {
  const src = `
    // moved off @radix-ui/react-switch, see import { Switch } from "@radix-ui/react-switch"
    /* import { Tabs } from "@radix-ui/react-tabs"; */
    import { Switch } from "@base-ui/react/switch";
    import { cn } from "./lib/utils";
    const note = "@radix-ui is gone";
  `;
  assert.deepEqual(radixImports(src), []);
});

test("scan lists only files that import Radix, skipping node_modules and dist", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "primitives-"));
  try {
    fs.mkdirSync(path.join(dir, "src/__tests__"), { recursive: true });
    fs.mkdirSync(path.join(dir, "src/node_modules"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "src/old.tsx"),
      'import * as T from "@radix-ui/react-tabs";\n'
    );
    fs.writeFileSync(
      path.join(dir, "src/__tests__/old.test.tsx"),
      'import { Root } from "@radix-ui/react-avatar";\n'
    );
    fs.writeFileSync(
      path.join(dir, "src/new.tsx"),
      'import { Tabs } from "@base-ui/react/tabs";\n'
    );
    fs.writeFileSync(
      path.join(dir, "src/node_modules/x.js"),
      'require("@radix-ui/react-slot");\n'
    );
    const files = scan(dir, ["src"]);
    assert.deepEqual(
      [...files.keys()].sort(),
      [
        path.join("src", "__tests__", "old.test.tsx"),
        path.join("src", "old.tsx"),
      ].sort()
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a rise fails, equal and lower pass", () => {
  assert.equal(evaluate(26, 25).ok, false);
  assert.match(evaluate(26, 25).message, /Use Base UI/);
  assert.equal(evaluate(25, 25).ok, true);
  const lower = evaluate(20, 25);
  assert.equal(lower.ok, true);
  assert.match(lower.message, /--update/);
});

test("the repository is at or below its baseline", () => {
  const out = execFileSync(
    process.execPath,
    [path.join(root, "scripts/check-primitives.mjs")],
    { encoding: "utf8" }
  );
  assert.match(out, /^Primitives OK/);
});
