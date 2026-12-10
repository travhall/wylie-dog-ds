// Plan 226: the Radix guard. Run with: pnpm test:scripts
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  radixDependencies,
  radixImports,
  radixInLockfile,
  scan,
  scanLockfile,
  scanManifests,
} from "../check-primitives.mjs";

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
    const files = scan(dir, ["src", "missing"]);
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

test("finds @radix-ui in every dependency field and the radix-ui umbrella package", () => {
  assert.deepEqual(
    radixDependencies({
      dependencies: { "@radix-ui/react-slot": "^1", "@base-ui/react": "1.9.0" },
      devDependencies: { "radix-ui": "^1" },
      peerDependencies: { "@radix-ui/react-popper": "^1" },
      optionalDependencies: { "@radix-ui/react-portal": "^1" },
    }),
    [
      "@radix-ui/react-popper",
      "@radix-ui/react-portal",
      "@radix-ui/react-slot",
      "radix-ui",
    ]
  );
  assert.deepEqual(radixDependencies({ dependencies: { react: "^19" } }), []);
  assert.deepEqual(radixDependencies({}), []);
});

test("scanManifests names each manifest that lists Radix and skips missing ones", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "primitives-"));
  try {
    fs.writeFileSync(
      path.join(dir, "a.json"),
      JSON.stringify({ dependencies: { "@radix-ui/react-tabs": "^1" } })
    );
    fs.writeFileSync(
      path.join(dir, "b.json"),
      JSON.stringify({ dependencies: { "@base-ui/react": "1.9.0" } })
    );
    assert.deepEqual(
      [...scanManifests(dir, ["a.json", "b.json", "c.json"])],
      [["a.json", ["@radix-ui/react-tabs"]]]
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("finds Radix packages anywhere in a lockfile, direct or underneath", () => {
  const lock = `
packages:
  '@radix-ui/react-dialog@1.3.4':
    resolution: {integrity: sha512-x}
  '@base-ui/react@1.9.0':
    resolution: {integrity: sha512-y}
  radix-ui@1.4.3:
    resolution: {integrity: sha512-z}
  cmdk@1.1.1:
    dependencies:
      '@radix-ui/react-dialog': 1.3.4
`;
  assert.deepEqual(radixInLockfile(lock), [
    "@radix-ui/react-dialog",
    "radix-ui",
  ]);
  assert.deepEqual(radixInLockfile("'@base-ui/react@1.9.0':\n"), []);
});

test("scanLockfile reads the file and treats a missing one as clean", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "primitives-"));
  try {
    assert.deepEqual(scanLockfile(dir), []);
    fs.writeFileSync(
      path.join(dir, "pnpm-lock.yaml"),
      "'@radix-ui/react-slot@1.5.3':\n  resolution: {}\n"
    );
    assert.deepEqual(scanLockfile(dir), ["@radix-ui/react-slot"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the repository has no Radix import, dependency or locked package", () => {
  const out = execFileSync(
    process.execPath,
    [path.join(root, "scripts/check-primitives.mjs")],
    { encoding: "utf8" }
  );
  assert.match(out, /^Primitives OK/);
});
