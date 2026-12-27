// Writes the files of every app to dist/<app>/, and the website to dist/site/.
// Usage: npm run build [-- --app <name>] [-- --theme <id>]   (with a filter, the website is left alone)
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import manifest from "../package.json" with { type: "json" };
import type { OutputFile } from "./apps/app.ts";
import { apps } from "./apps/index.ts";
import { site } from "./site/index.ts";
import { themes } from "./themes.ts";

const ROOT = join(import.meta.dirname, "..");

function write(folder: string, files: readonly OutputFile[]): void {
  for (const { path, content } of files) {
    const file = join(ROOT, folder, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
    console.log(`${folder}/${path}`);
  }
}

const { values: only } = parseArgs({ options: { app: { type: "string" }, theme: { type: "string" } } });
const chosenThemes = themes.filter((t) => !only.theme || t.id === only.theme);
const chosenApps = Object.entries(apps).filter(([id]) => !only.app || id === only.app);
if (!chosenThemes.length) throw new Error(`no theme "${only.theme}": ${themes.map((t) => t.id).join(", ")}`);
if (!chosenApps.length) throw new Error(`no app "${only.app}": ${Object.keys(apps).join(", ")}`);

for (const [id, app] of chosenApps) {
  rmSync(join(ROOT, "dist", id), { recursive: true, force: true });
  write(`dist/${id}`, app.files(chosenThemes, manifest.version));
}
if (!only.app && !only.theme) {
  rmSync(join(ROOT, "dist/site"), { recursive: true, force: true });
  write("dist/site", site(themes));
  cpSync(join(ROOT, "site/assets"), join(ROOT, "dist/site/assets"), { recursive: true });
}
