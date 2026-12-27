import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { site } from "../src/site/index.ts";
import { themes } from "../src/themes.ts";

const pages = site(themes);

test("the README links only to pages and files the website has", () => {
  const paths = new Set(pages.map((page) => page.path.replace(/index\.html$/, "")));
  for (const [, path] of readFileSync(join(import.meta.dirname, "../README.md"), "utf8").matchAll(/jeanbaptistem\.github\.io\/themes\/([^)#\s]*)/g)) assert.ok(paths.has(path!), path);
});

test("every font and photo a page uses exists", () => {
  for (const { path, content } of pages) {
    for (const [, file] of content.matchAll(/(?:\.\.\/)?assets\/([\w.-]+)/g)) assert.ok(existsSync(join(import.meta.dirname, "../site/assets", file!)), `${path}: ${file}`);
  }
});
