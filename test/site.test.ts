import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { site } from "../src/site/index.ts";
import { themes } from "../src/themes.ts";

const pages = site(themes);

test("every theme has a page, computed tokens, a guide and a preview", () => {
  const paths = new Set(pages.map((page) => page.path));
  for (const t of themes) {
    for (const path of [`${t.family}/index.html`, `${t.id}/theme.tokens.json`, `${t.id}/DESIGN.md`, `${t.id}/preview.svg`]) assert.ok(paths.has(path), path);
  }
});

test("every font and photo a page uses exists", () => {
  for (const { path, content } of pages) {
    for (const [, file] of content.matchAll(/(?:\.\.\/)?assets\/([\w.-]+)/g)) assert.ok(existsSync(join(import.meta.dirname, "../site/assets", file!)), `${path}: ${file}`);
  }
});
