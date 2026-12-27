import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { examples } from "../src/examples/index.ts";
import { themes } from "../src/themes.ts";

const ROOT = join(import.meta.dirname, "../examples");

test("examples/ is what the themes generate (npm run build updates it)", () => {
  for (const { path, content } of examples(themes)) assert.equal(readFileSync(join(ROOT, path), "utf8"), content, path);
});

test("every font and photo a page uses exists", () => {
  for (const { path, content } of examples(themes)) {
    for (const [, file] of content.matchAll(/(?:\.\.\/)?assets\/([\w.-]+)/g)) assert.ok(existsSync(join(ROOT, "assets", file!)), `${path}: ${file}`);
  }
});
