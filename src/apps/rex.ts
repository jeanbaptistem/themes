import type { Theme } from "../theme.ts";
import { perTheme, type App } from "./app.ts";

function rex(t: Theme): string {
  const kv = ([k, v]: readonly [string, string]): string => `${k.padEnd(30)}= ${v}`;
  const { surface: s, text: x } = t;
  return [
    ["name", `"${t.name}"`],
    ["background", s.base],
    ["foreground", x.body],
    ["cursor", t.ansi[t.accent]],
    ["cursor_text", s.base],
    ["terminal_selection_background", s.selection],
    ["terminal_selection_foreground", x.strong],
    ["surface_color", s.sunken],
    ["surface_hover_color", s.raised],
    ["divider_color", s.line],
    ["text_color", x.body],
    ["text_muted_color", x.muted],
    ["overlay_tint_color", x.strong],
    ["scrollbar_bar_color", s.edge],
    ["scrollbar_active_color", t.ansi[t.accent]],
    ["tooltip_background_color", s.overlay],
    ["tooltip_border_color", s.edge],
    ["tooltip_text_color", x.body],
    ["tooltip_alt_text_color", x.muted],
    ["accent_color", t.ansi[t.accent]],
    ["colors", `[${Object.values(t.ansi).join(", ")}]`],
  ].map(([k, v]) => kv([k!, v!])).concat("").join("\n");
}

export const app: App = { name: "Rex", release: "files", files: perTheme((t) => `${t.id.replaceAll("-", "_")}.ini`, rex) };
