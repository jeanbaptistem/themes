import { contrast, type Hex } from "../color.ts";
import type { Specimens } from "./specimens.ts";
import { hues, recipes, slots, type Hue, type Slot, type Theme } from "../theme.ts";

/** What a family of themes brings to its page and to the welcome page. */
export interface Example {
  readonly css: string;
  /** The picture under the title, and the styles it needs, its font included. */
  readonly picture: string;
  readonly pictureCss: string;
  readonly pictureCredit: string;
  readonly caption: string;
  /** The switch between dark and light. */
  readonly toggle: (dark: Theme) => string;
  readonly main: (variants: readonly Theme[], header: string) => string;
}

export const REPO = "https://github.com/jeanbaptistem/themes";
/** The GitHub mark, from Octicons (MIT), for the top right corner. */
export const github = `<a class="github" href="${REPO}" aria-label="Source on GitHub"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg></a>`;
export const githubCss = `.github{display:block;width:26px;height:26px;border-radius:50%;color:inherit}.github svg{display:block;fill:currentColor}`;

/** The colors of one variant, for the part of a page that has this `data-theme`. */
export const scope = (t: Theme): string => `[data-theme=${t.appearance}]{${variables(t)};color-scheme:${t.appearance};${classes(t)}}\n`;

/** Pages live in examples/<family>/ and share examples/assets/. */
export const asset = (file: string): string => `../assets/${file}`;
export const ratio = (a: Hex, b: Hex): string => contrast(a, b).toFixed(1);
export const each = <T>(items: readonly T[], f: (item: T, i: number) => string): string => items.map(f).join("");

export const paint = (text: string): string =>
  text
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replace(/«([\w -]+)\|([^»]*)»/g, '<span class="$1">$2</span>');

export const lines = (text: string): string => each(text.split("\n"), (l) => `<div class="ln">${paint(l) || " "}</div>`);

/**
 * Text that depends on the variant. A page is drawn once for all its variants and its colors are variables; where the text
 * differs, every version takes the same place, so that switching moves nothing.
 */
export function per(variants: readonly Theme[], text: (t: Theme) => string): string {
  const texts = variants.map(text);
  if (texts.every((html) => html === texts[0])) return texts[0]!;
  return `<span class="per">${each(variants, (t, i) => `<span class="${t.appearance}">${texts[i]}</span>`)}</span>`;
}

export function variables(t: Theme): string {
  const load = { low: t.load[0], mid: t.load[1], high: t.load[2] };
  const on = Object.fromEntries(slots.map((slot) => [slot, inkOn(t, t.ansi[slot])]));
  const groups = { surface: t.surface, text: t.text, ansi: t.ansi, tint: t.tint, load, on };
  const prefix = { surface: "s", text: "t", ansi: "a", tint: "tint", load: "load", on: "on" };
  return Object.entries(groups)
    .flatMap(([g, tokens]) => Object.entries(tokens).map(([k, v]) => `--${prefix[g as keyof typeof prefix]}-${k}:${v}`))
    .concat(`--accent:${t.ansi[t.accent]}`, `--second:${t.ansi[t.second]}`)
    .join(";");
}

export function classes(t: Theme): string {
  const color = (name: string, token: string): string => `.${name}{color:var(--${token})}`;
  return [
    ...slots.map((s) => color(s, `a-${s}`)),
    ...Object.keys(t.text).map((k) => color(k, `t-${k}`)),
    ...Object.entries(t.syntax).map(([role, h]) => color(`syn-${role}`, `a-${h}`)),
    ...hues.map((h) => `.on-${h}{background:var(--a-${h});color:var(--a-black)}`),
    color("accent", "accent"), color("second", "second"),
  ].join("");
}

/** The eight columns of the ANSI table: a normal slot and its bright partner. */
export const pairs: readonly (readonly [normal: Slot, bright: Slot])[] = slots.slice(0, 8).map((slot, n) => [slot, slots[n + 8]!]);
export const slotName = (t: Theme, slot: Slot): string =>
  slot === "black" ? "Raised" : slot === "white" ? (t.appearance === "dark" ? "Haze" : "Umber") : t.hues[slot as Hue].name;

/** The six hues with their names, bright under normal. */
export const paletteCss = `
.palette{list-style:none;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.4rem;font-size:.75rem;line-height:1.25;color:var(--t-muted)}
.palette i{display:block;height:3.2rem;border-radius:.6rem}.palette i+i{height:1.3rem;margin:.3rem 0 .45rem}
@media(max-width:480px){.palette{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:.9rem}}`;
export const palette = (v: readonly Theme[]): string =>
  `<ul class="palette">${each(hues, (h) => `<li><i class="on-${h}"></i><i style="background:var(--a-bright${h[0]!.toUpperCase()}${h.slice(1)})"></i>${per(v, (t) => t.hues[h].name)}</li>`)}</ul>`;

/** Text color for a label printed on a slot color. */
export const inkOn = (t: Theme, hex: Hex): Hex => (contrast(t.ansi.black, hex) > 4.5 ? t.ansi.black : t.text.strong);

export interface Screen { readonly title: string; readonly note: string; readonly html: string }

export function screens(v: readonly Theme[], { shell, code, diff, monitor, cpu }: Specimens): readonly Screen[] {
  const load = (percent: number): string => (percent > 80 ? "high" : percent > 50 ? "mid" : "low");
  const graph = `<div class="graph">${each(cpu, (percent) => `<i style="height:${percent}%;background:var(--load-${load(percent)})"></i>`)}</div>`;
  const named = (t: Theme, role: keyof Theme["syntax"]): string => `<span class="${t.syntax[role]}">${t.hues[t.syntax[role]].name}</span>`;
  const screen = (title: string, note: string, body: string): Screen => ({ title, note, html: `<div class="screen">${body}</div>` });
  return [
    screen("Shell", "Path, branch and commit hashes each keep one color. The prompt turns red after a failure.", lines(shell)),
    ...code.map(({ file, text }, i) => screen(file, i > 0 ? "The same five roles in another language." : per(v, (t) => `Keywords are ${named(t, "keyword")}, functions ${named(t, "function")}, strings ${named(t, "string")}, constants ${named(t, "constant")} and types ${named(t, "type")}. Syntax never uses red.`), lines(text))),
    screen("Diff", per(v, (t) => `Each row sits on a tint with ${recipes[t.appearance].tint[1]}% of its own hue, and keeps its plus or minus sign.`), lines(diff)),
    screen("Monitor", "Load gets stronger as it rises. The current row uses the selection color.", graph + lines(monitor)),
  ];
}

export const copy = {
  palette: "The number after each color is its contrast on the background.",
  matrix: "Contrast of each text color on each surface. Do not set text in a struck pair: it is under 4.5 to 1.",
};

export function matrix(v: readonly Theme[]): string {
  const surfaces = ["sunken", "base", "raised", "overlay", "selection"] as const;
  type Row = readonly [name: string, variable: string, hex: (t: Theme) => Hex];
  const rows: readonly Row[] = [
    ...(["strong", "body", "muted", "soft", "faint"] as const).map((k): Row => [k, `--t-${k}`, (t) => t.text[k]]),
    ...hues.map((h): Row => [h, `--a-${h}`, (t) => t.ansi[h]]),
  ];
  return `<div class="scroll"><table class="matrix"><thead><tr><th></th>${each(surfaces, (s) => `<th>${s}<br><span class="faint">${per(v, (t) => t.surface[s])}</span></th>`)}</tr></thead><tbody>
  ${each(rows, ([name, variable, hex]) => `<tr><th>${name} <span class="faint">${per(v, hex)}</span></th>${each(surfaces, (s) => `<td style="background:var(--s-${s});color:var(${variable})">${per(v, (t) => {
    const value = contrast(hex(t), t.surface[s]);
    return value < 4.5 ? `<span class="low">${value.toFixed(1)}</span>` : value.toFixed(1);
  })}</td>`)}</tr>`)}</tbody></table></div>`;
}

export interface Component { readonly name: string; readonly spec: string; readonly demo: string }

/** Type scale, terminal specimens and components. Layouts add only composition. */
export const baseCss = (t: Theme): string => `
@font-face{font-family:Sans;font-weight:100 900;src:url(${asset("Geist.woff2")})}
@font-face{font-family:Mono;font-weight:100 900;src:url(${asset("GeistMono.woff2")})}
:root{${variables(t)};color-scheme:${t.appearance}}
html{font-size:125%}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--s-base);color:var(--t-body);font:1rem/1.55 Sans,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
code,.code,.screen,.demo,.matrix,svg text,.mono{font-family:Mono,ui-monospace,monospace}
.per{display:inline-grid}.per>*{grid-area:1/1}
code,.code{font-size:.92em;color:var(--t-strong)}
.screen,.demo,.matrix{font-size:.86rem;line-height:1.6}
.screen{white-space:pre;overflow-x:auto;padding:1.1rem 0}
.ln{padding:0 1.3rem;min-width:max-content}
.ln:has(>.add){background:var(--tint-green)}.ln:has(>.del){background:var(--tint-red)}
.add{color:var(--a-green)}.del{color:var(--a-red)}
.ln:has(>.sel){background:var(--s-selection);color:var(--t-strong)}
.cursor{background:var(--accent);color:var(--s-base)}.bold{font-weight:700}
.graph{display:flex;align-items:flex-end;gap:3px;height:9rem;padding:0 1.3rem;margin-bottom:1rem}.graph i{flex:1}
.scroll{overflow-x:auto}
.matrix{width:100%;border-collapse:collapse}
.matrix th{text-align:left;font-weight:400;padding:.5rem .8rem .5rem 0;white-space:nowrap}
.matrix thead th{padding-left:.8rem;color:var(--t-soft)}.matrix thead th:first-child{padding-left:0}
.matrix td{padding:.5rem .8rem;font-weight:500}.matrix .low{font-weight:400;text-decoration:line-through}
.data{border-collapse:collapse;width:100%}.data th{font-weight:400;color:var(--t-soft)}
.data th,.data td{text-align:right;padding:.35rem 0;border-bottom:1px solid var(--s-line)}.data :is(th,td):first-child{text-align:left}
.demo{display:flex;flex-direction:column;justify-content:center;gap:.6rem}
.input{display:flex;justify-content:space-between;background:var(--s-raised);border:1px solid var(--s-line);padding:.4rem .8rem;color:var(--t-faint)}
.input.focus{border-color:var(--accent);color:var(--t-strong);justify-content:flex-start}
.input.focus i{width:1ch;margin-left:1px;background:var(--accent)}
.input.error{border-color:var(--a-red);color:var(--t-strong)}
.list{list-style:none}.list li{display:flex;justify-content:space-between;padding:.25rem .8rem;border-left:4px solid transparent}
.list .on{background:var(--s-selection);color:var(--t-strong);border-color:var(--accent)}
.status{display:flex;gap:2ch;background:var(--a-black);padding-right:1ch}.status b{background:var(--accent);color:var(--a-black);padding:0 1ch;font-weight:600}
.right{margin-left:auto;text-align:right}
.badges{display:flex;flex-wrap:wrap;gap:.3rem}.badges span{padding:.05rem .5ch}
.bar{display:grid;grid-template-columns:9ch 1fr 5ch;align-items:center;gap:1ch}.bar i{height:.7rem;background:var(--s-raised)}.bar b{display:block;height:100%}
.dialog{background:var(--s-overlay);border:1px solid var(--s-edge);padding:1rem 1.3rem;text-align:left}
.dialog p+p+p{margin-top:.8rem}.btn{display:inline-block;padding:.05rem 2ch;background:var(--accent);color:var(--a-black);margin-right:1ch;font-weight:600}.btn.quiet{background:none;color:var(--a-red);font-weight:400}
.notice{padding:.3rem .8rem}.notice b{margin-right:1ch}
mark{background:var(--s-match);color:var(--t-strong)}mark.on-yellow{background:var(--a-yellow);color:var(--a-black)}
${classes(t)}`;
