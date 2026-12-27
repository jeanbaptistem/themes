// Packs dist/ into the files of a GitHub release, in release/. Run `npm run build` first.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { apps } from "./apps/index.ts";

const ROOT = join(import.meta.dirname, "..");
const out = join(ROOT, "release");
rmSync(out, { recursive: true, force: true });
mkdirSync(out);

for (const [id, app] of Object.entries(apps)) {
  const source = join(ROOT, "dist", id);
  if (app.release === "vsix") {
    execFileSync("npx", ["vsce", "package", "--no-dependencies", "--skip-license", "--out", join(out, "scene-themes.vsix")], { cwd: source, stdio: "inherit" });
  } else if (app.release === "zip") {
    // Zipped from a folder of the same name, so unpacking does not spill files.
    const folder = `scene-themes-${id}`;
    cpSync(source, join(out, folder), { recursive: true });
    execFileSync("python3", ["-m", "zipfile", "-c", `${folder}.zip`, folder], { cwd: out });
    rmSync(join(out, folder), { recursive: true });
  } else {
    cpSync(source, out, { recursive: true });
  }
}
console.log(readdirSync(out).join("\n"));
