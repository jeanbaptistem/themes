import type { Theme } from "../theme.ts";
import { perTheme, type App } from "./app.ts";

function terminalKeys(t: Theme): [string, string][] {
  return [
    ["background", t.surface.base],
    ["foreground", t.text.body],
    ["cursor-color", t.ansi[t.accent]],
    ["cursor-text", t.surface.base],
    ["selection-background", t.surface.selection],
    ["selection-foreground", t.text.strong],
  ];
}

function ghostty(t: Theme): string {
  const palette = Object.values(t.ansi).map((c, i) => `palette = ${i}=${c}`);
  return [...palette, ...terminalKeys(t).map(([k, v]) => `${k} = ${v}`), ""].join("\n");
}

/** Ghostty lists a theme under its file name, and Rex for macOS imports the same file. */
export const app: App = { name: "Ghostty", release: "zip", files: perTheme((t) => t.name, ghostty) };
