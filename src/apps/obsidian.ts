import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mix, type Hex } from "../color.ts";
import { chrome, type Theme } from "../theme.ts";
import { cap, type App } from "./app.ts";

const rgb = (hex: Hex): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

function hsl(hex: Hex): readonly [h: number, s: number, l: number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number];
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const [d, l] = [max - min, (max + min) / 2];
  if (d === 0) return [0, 0, l * 100];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, (d / (1 - Math.abs(2 * l - 1))) * 100, l * 100];
}

/** Colors of one theme. Everything after them in the snippet only refers to these names. */
function palette(t: Theme, selector: string): string {
  const { surface: s, text: x, ansi: a } = t;
  const light = t.appearance === "light";
  const hues: Record<string, Hex> = {
    // On a light page the "yellow" slot is already orange, so yellow is the graph gold, darkened until it reads as text.
    red: a.red, orange: light ? a.yellow : mix(a.red, a.yellow, 0.5), yellow: light ? mix(t.load[1], x.strong, 0.4) : a.yellow, green: a.green, cyan: a.cyan, blue: a.blue, purple: a.magenta,
    pink: mix(a.red, a.magenta, 0.5),
  };
  const [accent, base] = [hsl(a[t.accent]), hsl(s.base)];
  const vars: Record<string, string> = {
    ...Object.fromEntries(["base", "raised", "overlay", "line", "selection", "edge"].map((k) => [`--st-${k}`, s[k as keyof typeof s]])),
    ...Object.fromEntries(Object.entries(x).map(([k, v]) => [`--st-${k}`, v])),
    ...Object.fromEntries(Object.entries(t.syntax).map(([role, hue]) => [`--st-${role}`, a[hue]])),
    "--st-match": light ? s.match : `rgba(${rgb(a.yellow).join(", ")}, 0.28)`, "--st-heading": a.yellow,
    "--st-chrome": chrome(t), "--st-on-accent": a.black, "--st-link": a[t.second], "--st-accent": a[t.accent],
    "--st-link-unresolved": mix(a[t.second], s.base, 0.35),
    "--accent-h": accent[0].toFixed(0), "--accent-s": `${accent[1].toFixed(0)}%`, "--accent-l": `${accent[2].toFixed(0)}%`,
    "--base-h": base[0].toFixed(0), "--base-s": `${base[1].toFixed(0)}%`, "--base-l": `${base[2].toFixed(0)}%`,
    ...Object.fromEntries(Object.entries(hues).flatMap(([k, v]) => [[`--color-${k}`, v], [`--color-${k}-rgb`, rgb(v).join(", ")]])),
  };
  return `${selector} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;
}

/** Obsidian, Minimal and editor variables, by the role that fills them. */
const variables: Readonly<Record<string, string>> = {
  base: "--bg1 --sp1 --background-primary --tab-background-active --graph-background",
  chrome: "--bg2 --background-secondary --background-secondary-alt --titlebar-background --titlebar-background-focused --ribbon-background --tab-container-background --code-background",
  raised: "--bg3 --background-primary-alt --background-modifier-form-field --background-modifier-hover --status-bar-background --tag-background --table-header-background --table-row-background-hover",
  overlay: "--menu-background --modal-background --prompt-background --background-modifier-message --interactive-normal --background-modifier-active-hover --tag-background-hover",
  line: "--ui1 --background-modifier-border --divider-color --tab-outline-color --table-border-color --scrollbar-thumb-bg",
  edge: "--ui2 --ui3 --background-modifier-border-hover --menu-border-color --modal-border-color --prompt-border-color --blockquote-border-color --hr-color --checkbox-border-color --scrollbar-active-thumb-bg --graph-node-unresolved",
  selection: "--hl1 --text-selection --interactive-hover --nav-item-background-active",
  match: "--hl2 --text-highlight-bg",
  body: "--tx1 --text-normal --code-normal --code-property",
  strong: "--nav-item-color-active --nav-item-color-hover --bold-color --tab-text-color-focused-active",
  muted: "--tx2 --text-muted --blockquote-color --icon-color --nav-item-color --code-operator --code-punctuation --h6-color --status-bar-text-color",
  faint: "--tx3 --tx4 --text-faint --checklist-done-color --code-comment --list-marker-color --icon-color-hover",
  soft: "--h5-color --metadata-label-text-color --nav-heading-color",
  accent: "--background-modifier-border-focus --caret-color --checkbox-color --checkbox-color-hover --graph-node-focused --text-accent --h2-color --link-external-color --tag-color --interactive-accent --interactive-accent-hover --icon-color-active --icon-color-focused",
  heading: "--inline-title-color --h1-color",
  "on-accent": "--text-on-accent --checkbox-marker-color",
  link: "--link-color --link-color-hover --link-external-color-hover --text-accent-hover",
  "link-unresolved": "--link-unresolved-color --link-unresolved-decoration-color",
  keyword: "--code-keyword --code-tag --code-important",
  function: "--code-function",
  string: "--code-string",
  constant: "--code-value",
};
const direct = `  --h3-color: var(--color-purple);
  --h4-color: var(--color-green);
  --text-error: var(--color-red);
  --text-success: var(--color-green);
  --background-modifier-error: var(--color-red);
  --background-modifier-success: var(--color-green);
  --graph-node-tag: var(--color-green);
  --graph-node-attachment: var(--color-yellow);
  --link-unresolved-opacity: 1;
  --scrollbar-bg: transparent;
  --tag-border-color: transparent;`;

/** CodeMirror classes, for the editor in live preview and source mode. */
const editor: readonly (readonly [color: string, classes: string])[] = [
  ["var(--st-keyword)", "keyword tag"], ["var(--st-muted)", "operator bracket punctuation"], ["var(--st-string)", "string string-2"],
  ["var(--st-constant)", "number atom"], ["var(--st-function)", "def property"], ["var(--st-type)", "variable-3 type builtin qualifier attribute meta"],
  ["var(--st-body)", "variable variable-2"], ["var(--st-faint)", "comment formatting"], ["var(--st-accent)", "hashtag url link"],
  ["var(--h1-color)", "header-1"], ["var(--h2-color)", "header-2"], ["var(--h3-color)", "header-3"], ["var(--h4-color)", "header-4"],
  ["var(--h5-color)", "header-5"], ["var(--h6-color)", "header-6"], ["var(--st-link)", "hmd-internal-link"],
];

const className = (t: Theme): string => `scene-${t.appearance}-${t.family}`;

/** A block the Style Settings plugin reads: one dropdown per mode, which puts the class of the choice on the body. */
function settings(themes: readonly Theme[], fallback: Readonly<Record<Theme["appearance"], Theme>>): string {
  const choice = (appearance: Theme["appearance"]): string => {
    const options = themes.filter((t) => t.appearance === appearance).map((t) => `        - label: ${t.name}\n          value: ${className(t)}`);
    return `    - id: scene-${appearance}\n      title: ${cap(appearance)} theme\n      type: class-select\n      allowEmpty: false\n      default: ${className(fallback[appearance])}\n      options:\n${options.join("\n")}`;
  };
  return `/* @settings\nname: Scene Themes\nid: scene-themes\nsettings:\n${choice("dark")}\n${choice("light")}\n*/`;
}

/**
 * One CSS snippet with every theme, for the Minimal theme. Obsidian's mode picks dark or light, and the Style Settings
 * plugin picks the theme of each mode. Without that plugin, the fallback family applies.
 */
export function obsidianSnippet(themes: readonly Theme[], fallbackFamily = "toulouse"): string {
  const pick = (appearance: Theme["appearance"]): Theme => {
    const candidates = themes.filter((t) => t.appearance === appearance);
    return candidates.find((t) => t.family === fallbackFamily) ?? candidates[0]!;
  };
  const fallback = { dark: pick("dark"), light: pick("light") };
  // Doubled class: outranks Minimal's named schemes, whichever is selected in its settings.
  const mode = (t: Theme): string => `body.theme-${t.appearance}.theme-${t.appearance}`;
  const palettes = [
    ...Object.values(fallback).map((t) => palette(t, mode(t))),
    ...themes.filter((t) => !Object.values(fallback).includes(t)).map((t) => palette(t, `${mode(t)}.${className(t)}`)),
  ];
  return `/* Scene Themes for Obsidian's Minimal theme. Generated: https://github.com/jeanbaptistem/scene-themes */

${settings(themes, fallback)}

${palettes.join("\n\n")}

body.theme-dark.theme-dark,
body.theme-light.theme-light {
${Object.entries(variables).map(([role, names]) => names.split(" ").map((n) => `  ${n}: var(--st-${role});`).join("\n")).join("\n")}
${direct}
}

:is(.theme-dark, .theme-light) :is(mark, .cm-s-obsidian span.cm-highlight) { color: var(--st-strong); }
${editor.map(([color, classes]) => `:is(.theme-dark, .theme-light) .cm-s-obsidian :is(${classes.split(" ").map((c) => `.cm-${c}`).join(", ")}) { color: ${color}; }`).join("\n")}
/* !important: the editor rules above and Minimal's link colors are more specific. */
:is(.theme-dark, .theme-light) :is(.is-unresolved, .is-unresolved *) {
  color: var(--link-unresolved-color) !important;
  text-decoration-color: var(--link-unresolved-color) !important;
  opacity: 1;
}
`;
}

export const app: App = {
  name: "Obsidian",
  release: "files",
  files: (themes) => [
    { path: "scene-themes.css", content: obsidianSnippet(themes) },
    { path: "minimal-layout.css", content: readFileSync(join(import.meta.dirname, "obsidian-layout.css"), "utf8") },
  ],
};
