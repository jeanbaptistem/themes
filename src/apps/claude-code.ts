import type { Theme } from "../theme.ts";
import { brightSlot, json, license, type App } from "./app.ts";

/** Claude Code rounds diff colors to xterm-256, so these are exact entries of that table. */
const claudeDiff = {
  dark: {
    diffAdded: "#005f00", diffRemoved: "#5f0000", diffAddedWord: "#008700", diffRemovedWord: "#af0000",
    diffAddedDimmed: "#303030", diffRemovedDimmed: "#303030",
  },
  light: {
    diffAdded: "#d7ffd7", diffRemoved: "#ffd7d7", diffAddedWord: "#87ffaf", diffRemovedWord: "#ffafaf",
    diffAddedDimmed: "#eeeeee", diffRemovedDimmed: "#eeeeee",
  },
};

function claude(t: Theme): string {
  const { surface: s, text: x, ansi: a } = t;
  const A = a[t.accent];
  const Ab = a[brightSlot(t.accent)];
  const S = a[t.second];
  const Sb = a[brightSlot(t.second)];
  const overrides: Record<string, string> = {
    claude: A, claudeShimmer: Ab,
    clawd_body: A, clawd_background: s.base,
    briefLabelClaude: A, briefLabelYou: S,
    text: x.body, inverseText: s.base,
    inactive: x.faint, inactiveShimmer: x.muted, subtle: s.line,
    promptBorder: s.edge, promptBorderShimmer: x.soft,
    suggestion: S, remember: S, background: S,
    success: a.green, error: a.red, warning: a.yellow, warningShimmer: a.brightYellow,
    merged: A, autoAccept: A, autoAcceptShimmer: Ab,
    skill: A, effortUltra: A,
    permission: a.yellow, permissionShimmer: a.brightYellow,
    claudeBlue_FOR_SYSTEM_SPINNER: S, claudeBlueShimmer_FOR_SYSTEM_SPINNER: Sb,
    planMode: S, bashBorder: a.green,
    fastMode: a.yellow, fastModeShimmer: a.brightYellow,
    rate_limit_fill: A, rate_limit_empty: s.line,
    ...claudeDiff[t.appearance],
    red_FOR_SUBAGENTS_ONLY: a.red, orange_FOR_SUBAGENTS_ONLY: a.brightRed,
    yellow_FOR_SUBAGENTS_ONLY: a.yellow, green_FOR_SUBAGENTS_ONLY: a.green,
    cyan_FOR_SUBAGENTS_ONLY: a.cyan, blue_FOR_SUBAGENTS_ONLY: a.blue,
    purple_FOR_SUBAGENTS_ONLY: a.magenta, pink_FOR_SUBAGENTS_ONLY: a.brightMagenta,
    userMessageBackground: s.raised, userMessageBackgroundHover: s.overlay,
    composerSidebarBackground: s.sunken, selectionBg: s.selection,
    bashMessageBackgroundColor: s.raised, memoryBackgroundColor: t.tint[t.second],
    ide: S, professionalBlue: S, chromeYellow: a.yellow,
    rainbow_red: a.red, rainbow_orange: a.brightRed, rainbow_yellow: a.yellow, rainbow_green: a.green,
    rainbow_blue: a.blue, rainbow_indigo: a.magenta, rainbow_violet: a.brightMagenta,
    rainbow_red_shimmer: a.brightRed, rainbow_orange_shimmer: a.brightRed,
    rainbow_yellow_shimmer: a.brightYellow, rainbow_green_shimmer: a.brightGreen,
    rainbow_blue_shimmer: a.brightBlue, rainbow_indigo_shimmer: a.brightMagenta,
    rainbow_violet_shimmer: a.brightMagenta,
  };
  return json({ name: t.name, base: `${t.appearance}-ansi`, overrides }, 2);
}

const DESCRIPTION = "Color themes built from photos: Nordic Winter and Toulouse";

/** A marketplace with one plugin that carries every theme. The JSON files also work alone, in ~/.claude/themes. */
export const app: App = {
  name: "Claude Code",
  release: "zip",
  files: (themes, version) => [
    {
      path: ".claude-plugin/marketplace.json",
      content: json({ name: "scene-themes", description: DESCRIPTION, owner: { name: "jeanbaptistem" }, plugins: [{ name: "scene-themes", source: "./plugin", description: DESCRIPTION }] }),
    },
    { path: "plugin/.claude-plugin/plugin.json", content: json({ name: "scene-themes", version, license: "MIT", description: DESCRIPTION, author: { name: "jeanbaptistem" }, homepage: "https://github.com/jeanbaptistem/themes" }) },
    license("plugin/LICENSE"),
    ...themes.map((t) => ({ path: `plugin/themes/${t.id}.json`, content: claude(t) })),
  ],
};
