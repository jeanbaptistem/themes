import type { Theme } from "../theme.ts";
import { perTheme, type App } from "./app.ts";

function btop(t: Theme): string {
  const { surface: s, text: x, ansi: a } = t;
  const gradient = (name: string, [start, mid, end]: readonly string[]): [string, string][] => [
    [`${name}_start`, start!], [`${name}_mid`, mid!], [`${name}_end`, end!],
  ];
  // Not `t.load`: btop also writes percentages in the gradient colors, and those fills are too dim for text.
  const traffic = [a.green, a.yellow, a.red];
  const entries: [string, string][] = [
    ["main_bg", s.base], ["main_fg", x.body], ["title", x.strong], ["hi_fg", a[t.accent]],
    ["selected_bg", s.selection], ["selected_fg", x.strong], ["inactive_fg", x.faint], ["graph_text", x.muted],
    ["meter_bg", s.line], ["proc_misc", a[t.second]],
    ["cpu_box", s.edge], ["mem_box", s.edge], ["net_box", s.edge], ["proc_box", s.edge], ["div_line", s.edge],
    ["followed_bg", a[t.second]], ["followed_fg", s.base],
    ["proc_follow_bg", a[t.second]], ["proc_pause_bg", a.yellow], ["proc_banner_bg", a.magenta], ["proc_banner_fg", s.base],
    ...gradient("temp", traffic), ...gradient("cpu", traffic),
    // Idle process names fade from `inactive_fg` to the start of this one, so it has to be the stronger of the two.
    ...gradient("process", [a.brightGreen, a.yellow, a.red]),
    ...gradient("free", [a.cyan, a.cyan, a.cyan]),
    ...gradient("cached", [a.blue, a.blue, a.blue]),
    ...gradient("available", [a.green, a.green, a.green]),
    ...gradient("used", traffic),
    ...gradient("download", [a.blue, a.cyan, a.brightCyan]),
    ...gradient("upload", [a.magenta, a.magenta, a.brightMagenta]),
  ];
  return [`# btop theme: ${t.name}`, ...entries.map(([k, v]) => `theme[${k}]="${v}"`), ""].join("\n");
}

export const app: App = { name: "btop", release: "files", files: perTheme((t) => `${t.id}.theme`, btop) };
