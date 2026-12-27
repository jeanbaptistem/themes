import { contrast, type Hex } from "../color.ts";
import type { Specimens } from "./specimens.ts";
import { hues, recipes, slots, type Hue, type Theme } from "../theme.ts";

/** What a family of themes brings to the example pages. */
export interface Example {
  readonly page: (t: Theme) => string;
  /** For the welcome page: styles, the picture of a variant, and who made the pictures. */
  readonly css: string;
  readonly picture: (t: Theme) => string;
  readonly credits: string;
}

/** Pages live in examples/<theme id>/ and share examples/assets/. */
export const asset = (file: string): string => `../assets/${file}`;
export const ratio = (a: Hex, b: Hex): string => contrast(a, b).toFixed(1);
export const each = <T>(items: readonly T[], f: (item: T, i: number) => string): string => items.map(f).join("");

export const paint = (text: string): string =>
  text
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replace(/«([\w -]+)\|([^»]*)»/g, '<span class="$1">$2</span>');

export const lines = (text: string): string => each(text.split("\n"), (l) => `<div class="ln">${paint(l) || " "}</div>`);

export function variables(t: Theme): string {
  const groups = { surface: t.surface, text: t.text, ansi: t.ansi, tint: t.tint };
  const prefix = { surface: "s", text: "t", ansi: "a", tint: "tint" };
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

/** The swatches of a theme by token name. `top` is the overlay surface. */
export const swatches = (t: Theme): readonly (readonly [token: string, swatch: Theme["swatches"]["base"]])[] =>
  Object.entries(t.swatches).flatMap(([token, s]) => (s ? [[token === "top" ? "overlay" : token, s] as const] : []));

/** The eight columns of the ANSI table: a normal slot and its bright partner. */
export const pairs = (t: Theme): readonly { n: number; name: string; ansi: string; normal: Hex; bright: Hex }[] =>
  slots.slice(0, 8).map((slot, n) => ({
    n, ansi: slot, normal: t.ansi[slot], bright: t.ansi[slots[n + 8]!],
    name: slot === "black" ? "Raised" : slot === "white" ? (t.appearance === "dark" ? "Haze" : "Umber") : t.hues[slot as Hue].name,
  }));

/** Text color for a label printed on a slot color. */
export const inkOn = (t: Theme, hex: Hex): Hex => (contrast(t.ansi.black, hex) > 4.5 ? t.ansi.black : t.text.strong);

export interface Screen { readonly title: string; readonly note: string; readonly html: string }

export function screens(t: Theme, { shell, code, diff, monitor, cpu }: Specimens): readonly Screen[] {
  const load = (v: number): Hex => t.load[v > 80 ? 2 : v > 50 ? 1 : 0];
  const graph = `<div class="graph">${each(cpu, (v) => `<i style="height:${v}%;background:${load(v)}"></i>`)}</div>`;
  const named = (h: Hue): string => `<span class="${h}">${t.hues[h].name}</span>`;
  const screen = (title: string, note: string, body: string): Screen => ({ title, note, html: `<div class="screen">${body}</div>` });
  return [
    screen("Shell", "Path, branch and commit hashes each keep one color. The prompt turns red after a failure.", lines(shell)),
    ...code.map(({ file, text }, i) => screen(file, i > 0 ? "The same five roles in another language." : `Keywords are ${named(t.syntax.keyword)}, functions ${named(t.syntax.function)}, strings ${named(t.syntax.string)}, constants ${named(t.syntax.constant)} and types ${named(t.syntax.type)}. Syntax never uses red.`, lines(text))),
    screen("Diff", `Each row sits on a tint with ${recipes[t.appearance].tint[1]}% of its own hue, and keeps its plus or minus sign.`, lines(diff)),
    screen("Monitor", "Load gets stronger as it rises. The current row uses the selection color.", graph + lines(monitor)),
  ];
}

export const copy = {
  palette: "The number after each color is its contrast on the background.",
  matrix: "Contrast of each text color on each surface. Do not set text in a struck pair: it is under 4.5 to 1.",
};

export function matrix(t: Theme): string {
  const surfaces = ["sunken", "base", "raised", "overlay", "selection"] as const;
  const rows: [string, Hex][] = [
    ...(["strong", "body", "muted", "soft", "faint"] as const).map((k): [string, Hex] => [k, t.text[k]]),
    ...hues.map((h): [string, Hex] => [h, t.ansi[h]]),
  ];
  return `<div class="scroll"><table class="matrix"><thead><tr><th></th>${each(surfaces, (s) => `<th>${s}<br><span class="faint">${t.surface[s]}</span></th>`)}</tr></thead><tbody>
  ${each(rows, ([name, hex]) => `<tr><th>${name} <span class="faint">${hex}</span></th>${each(surfaces, (s) => {
    const value = contrast(hex, t.surface[s]);
    return `<td style="background:${t.surface[s]};color:${hex}"${value < 4.5 ? ' class="low"' : ""}>${value.toFixed(1)}</td>`;
  })}</tr>`)}</tbody></table></div>`;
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
