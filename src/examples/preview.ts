import type { Theme } from "../theme.ts";
import { each } from "./parts.ts";
import { ice, pastel } from "./specimens.ts";

/** The first code sample as an image, for the README. GitHub shows SVG but strips the page fonts, so any monospace will do. */
export function preview(t: Theme): string {
  const [size, line, left] = [15, 23, 28];
  const lines = (t.family === "toulouse" ? pastel : ice).code[0]!.text.split("\n");
  const color = (name: string): string => {
    const role = name.replace("syn-", "") as keyof Theme["syntax"];
    return role in t.syntax ? t.ansi[t.syntax[role]] : t.text.faint;
  };
  // Leading spaces collapse in an SVG shown through <img>, so they become no-break spaces.
  const escape = (s: string): string => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replace(/^ +/, (spaces) => "\u00a0".repeat(spaces.length));
  const row = (text: string, i: number): string =>
    `<text x="${left}" y="${78 + i * line}">${escape(text).replace(/«([\w -]+)\|([^»]*)»/g, (_, name: string, run: string) => `<tspan fill="${color(name)}">${run}</tspan>`)}</text>`;
  const height = 78 + lines.length * line + 62;
  const bar = [t.ansi.red, t.ansi.green, t.ansi.yellow, t.ansi.blue, t.ansi.magenta, t.ansi.cyan];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${height}" width="720" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="${size}" role="img" aria-label="${t.name}">
<rect width="720" height="${height}" rx="12" fill="${t.surface.base}"/><text x="${left}" y="42" font-weight="700" font-size="17" fill="${t.text.strong}">${t.name}</text>
<g fill="${t.text.body}">${each(lines, row)}</g>
${each(bar, (hex, i) => `<rect x="${left + i * 44}" y="${height - 50}" width="38" height="22" rx="6" fill="${hex}"/>`)}
</svg>
`;
}
