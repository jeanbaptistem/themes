import { hues, type Theme } from "../theme.ts";
import { cap, json, license, type App } from "./app.ts";

function pi(t: Theme): string {
  const { surface: s, text: x } = t;
  const A = t.accent;
  const S = t.second;
  const vars: Record<string, string> = {
    strong: x.strong, body: x.body, muted: x.muted, faint: x.faint,
    sunken: s.sunken, base: s.base, raised: s.raised, overlay: s.overlay, match: s.match, line: s.line, selection: s.selection, edge: s.edge,
    ...Object.fromEntries(hues.map((h) => [h, t.ansi[h]])), brightMagenta: t.ansi.brightMagenta,
    ...Object.fromEntries(hues.map((h) => [`tint${cap(h)}`, t.tint[h]])),
  };
  const colors: Record<string, string> = {
    accent: A, border: "line", borderAccent: A, borderMuted: "overlay",
    success: "green", error: "red", warning: "yellow", muted: "muted", dim: "faint", text: "body",
    thinkingText: "faint", selectedBg: "selection", scrollbarTrack: "raised", scrollbarThumb: "edge",
    searchMatchBg: "match", searchMatchText: "strong",
    userMessageBg: "raised", userMessageText: "strong",
    customMessageBg: `tint${cap(S)}`, customMessageText: "muted", customMessageLabel: S,
    toolPendingBg: "sunken", toolSuccessBg: "raised", toolErrorBg: "tintRed",
    toolTitle: "strong", toolOutput: "muted",
    mdHeading: A, mdLink: S, mdLinkUrl: "faint", mdCode: "yellow", mdCodeBlock: "body",
    mdCodeBlockBorder: "line", mdQuote: "muted", mdQuoteBorder: "edge", mdHr: "line", mdListBullet: A,
    toolDiffAdded: "green", toolDiffRemoved: "red", toolDiffContext: "faint",
    syntaxComment: "faint", syntaxKeyword: t.syntax.keyword, syntaxFunction: t.syntax.function,
    syntaxVariable: "body", syntaxString: t.syntax.string, syntaxNumber: t.syntax.constant,
    syntaxType: t.syntax.type, syntaxOperator: "muted", syntaxPunctuation: "muted",
    thinkingOff: "line", thinkingMinimal: "faint", thinkingLow: "cyan", thinkingMedium: "blue",
    thinkingHigh: "magenta", thinkingXhigh: "brightMagenta", thinkingMax: "yellow", bashMode: "green",
  };
  return json({
    $schema: "https://pi.dev/schemas/theme.schema.json",
    name: t.id,
    appearance: t.appearance,
    vars,
    colors,
    export: { pageBg: s.sunken, cardBg: s.base, infoBg: t.tint.yellow },
  }, "\t");
}

/** A pi package: `pi install <folder>` adds every theme. */
export const app: App = {
  name: "pi",
  release: "zip",
  files: (themes, version) => [
    { path: "package.json", content: json({ name: "scene-themes", version, license: "MIT", keywords: ["pi-package"], pi: { themes: ["./themes/*.json"] } }) },
    license(),
    ...themes.map((t) => ({ path: `themes/${t.id}.json`, content: pi(t) })),
  ],
};
