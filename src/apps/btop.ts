import type { Theme } from "../theme.ts";
import { perTheme, type App } from "./app.ts";

function btop(t: Theme): string {
  const { surface: s, text: x, ansi: a } = t;
  const gradient = (name: string, [start, mid, end]: readonly string[]): [string, string][] => [
    [`${name}_start`, start!], [`${name}_mid`, mid!], [`${name}_end`, end!],
  ];
  const traffic = t.load;
  const entries: [string, string][] = [
    ["main_bg", s.base], ["main_fg", x.body], ["title", x.strong], ["hi_fg", a[t.accent]],
    ["selected_bg", s.selection], ["selected_fg", x.strong], ["inactive_fg", x.faint], ["graph_text", x.muted],
    ["proc_misc", a[t.second]],
    ["cpu_box", s.line], ["mem_box", s.line], ["net_box", s.line], ["proc_box", s.line], ["div_line", s.line],
    ...gradient("temp", traffic), ...gradient("cpu", traffic),
    ...gradient("free", [a.cyan, a.cyan, a.cyan]),
    ...gradient("cached", [a.blue, a.blue, a.blue]),
    ...gradient("available", [a.yellow, a.yellow, a.yellow]),
    ...gradient("used", traffic),
    ...gradient("download", [a.blue, a.cyan, a.brightCyan]),
    ...gradient("upload", [a.magenta, a.magenta, a.brightMagenta]),
  ];
  return [`# btop theme: ${t.name}`, ...entries.map(([k, v]) => `theme[${k}]="${v}"`), ""].join("\n");
}

export const app: App = { name: "btop", release: "files", files: perTheme((t) => `${t.id}.theme`, btop) };
