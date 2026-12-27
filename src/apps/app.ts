import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Hue, Slot, Theme } from "../theme.ts";

export interface OutputFile { readonly path: string; readonly content: string }

export interface App {
  readonly name: string;
  /**
   * What a release holds. `vsix` and `zip` are one artifact with every theme; `files` attaches each file as it is, which
   * is one per theme for apps that read a theme per file.
   */
  readonly release: "vsix" | "zip" | "files";
  readonly files: (themes: readonly Theme[], version: string) => readonly OutputFile[];
}

export const DESCRIPTION = "Color themes built from photos of Toulouse, dark and light.";

/** For the bundles people install as a package. */
export const license = (path = "LICENSE"): OutputFile => ({ path, content: readFileSync(join(import.meta.dirname, "../../LICENSE"), "utf8") });

export const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
export const brightSlot = (h: Hue): Slot => `bright${cap(h) as Capitalize<Hue>}`;
export const json = (value: unknown, indent: string | number = 2): string => JSON.stringify(value, null, indent) + "\n";
/** One file per theme. */
export const perTheme = (path: (t: Theme) => string, render: (t: Theme) => string): App["files"] =>
  (themes) => themes.map((t) => ({ path: path(t), content: render(t) }));
