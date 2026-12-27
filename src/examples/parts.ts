import { contrast, type Hex } from "../color.ts";
import photoHues from "../../themes/nordic-winter/photo-hues.json" with { type: "json" };
import type { Specimens } from "./specimens.ts";
import { hues, recipes, slots, type Hue, type Theme } from "../theme.ts";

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

/** Chroma over hue: what the photo holds (filled) and where the six ANSI hues sit (dots). */
export function hueChart(t: Theme): string {
  const [W, H, LEFT, BOTTOM] = [820, 430, 62, 42];
  const x = (hue: number): number => LEFT + (hue / 360) * (W - LEFT);
  const y = (chroma: number): number => H - BOTTOM - (chroma / 0.22) * (H - BOTTOM - 12);
  const bins = photoHues;
  const bars = each(bins, (b) => `<rect x="${x(b.hue) + 1}" y="${y(b.chroma)}" width="${x(10) - x(0) - 2}" height="${y(0) - y(b.chroma)}" fill="${b.hex}"/>`);
  const grid = each([0, 0.05, 0.1, 0.15, 0.2], (c) => `<line x1="${LEFT}" x2="${W}" y1="${y(c)}" y2="${y(c)}"/><text x="0" y="${y(c) + 6}">${c.toFixed(2)}</text>`);
  const ticks = each([0, 60, 120, 180, 240, 300], (h) => `<text x="${x(h)}" y="${H - 10}">${h}°</text>`);
  const dots = each(hues, (h) => {
    const { normal, name, source } = t.hues[h];
    const [cx, cy] = [x(normal.h), y(normal.c)];
    const onLeft = normal.h > 40 && hues.some((o) => t.hues[o].normal.h > normal.h && t.hues[o].normal.h - normal.h < 50);
    const stem = source ? `<path d="M${cx} ${cy}L${x(source.hue)} ${y(bins.find((b) => source.hue - b.hue < 10)?.chroma ?? 0) - 3}" stroke="${t.ansi[h]}"/>` : "";
    const dot = source ? `fill="${t.ansi[h]}"` : `fill="${t.surface.base}" stroke="${t.ansi[h]}" stroke-width="3"`;
    return `${stem}<circle cx="${cx}" cy="${cy}" r="11" ${dot}/><text class="name" ${onLeft ? `text-anchor="end" x="${cx - 20}"` : `x="${cx + 20}"`} y="${cy + 7}">${name}</text>`;
  });
  return `<svg class="hues" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chroma by hue, photo against theme"><g class="grid">${grid}${ticks}</g>${bars}${dots}</svg>`;
}

/** Percent of the photo within about 15 degrees of a hue. */
export function photoShare(hue: number): number {
  const near = photoHues.filter((b) => Math.abs(((b.hue + 5 - hue + 540) % 360) - 180) <= 15);
  return near.reduce((sum, b) => sum + b.share, 0);
}

/** Which hue comes from where. */
export function hueTable(t: Theme, missing: (hue: number) => string): string {
  return `<table class="data origin"><tr><th>Hue</th><th>Seen in</th><th>Photo</th><th>Theme</th></tr>${each(hues, (h) => {
    const { name, source, normal } = t.hues[h];
    const place = source ? source.what : missing(normal.h);
    return `<tr><td class="${h}">${name}</td><td${source ? "" : ' class="faint"'}>${place}</td><td>${source ? `${source.hue}°` : ""}</td><td>${normal.h}°</td></tr>`;
  })}</table>`;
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

/** Peak chroma of the photo against the range of the theme, for the caption of `hueChart`. */
export function chromaRange(t: Theme): { readonly photo: string; readonly low: string; readonly high: string } {
  const chromas = hues.map((h) => t.hues[h].normal.c);
  const photo = Math.max(...photoHues.map((b) => b.chroma));
  return { photo: photo.toFixed(3), low: Math.min(...chromas).toFixed(3), high: Math.max(...chromas).toFixed(3) };
}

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

export function components({ files, hosts }: Specimens): readonly Component[] {
  const spec = (name: string, text: string, demo: string): Component => ({ name, spec: paint(text), demo });
  return [
    spec("Prompt input", "Fill «code|raised». The border goes «code|line», then the accent on focus, then «code|red» on error. The cursor is the accent.",
    `<div class="input">Ask about this file</div><div class="input focus">Rename this file<i></i></div><div class="input error">/themee<span class="red">unknown command</span></div>`),
    spec("List", "The current row is «code|selection» with «code|strong» text and an accent bar, so it still reads without color.",
    `<ul class="list"><li>${files[0]}<span class="faint">412 lines</span></li><li class="on">${files[1]}<span>88 lines</span></li><li>${files[2]}<span class="faint">203 lines</span></li><li class="faint">${files[3]}<span>ignored</span></li></ul>`),
    spec("Tabs and status bar", "The active tab takes «code|base» and an accent rule. The status bar is ANSI 0, which equals «code|raised».",
    `<div class="tabs"><span class="on">${files[1]}</span><span>${files[0]}</span><span>${files[2]} <b class="yellow">~</b></span></div><div class="tabbody"></div><div class="status"><b>NORMAL</b><span class="soft">main</span><span class="green">+12</span><span class="red">-4</span><span class="right muted">88:14</span></div>`),
    spec("Badges", "Filled badges put ANSI 0 on a hue. Quiet badges put the hue on its own tint.",
    `<div class="badges">${each(hues, (h) => `<span class="on-${h}">${h}</span>`)}</div><div class="badges">${each(hues, (h) => `<span class="${h}" style="background:var(--tint-${h})">${h}</span>`)}</div>`),
    spec("Progress", "The track is «code|raised». The fill is the accent, and turns «code|green» or «code|red» only when the job ends.",
    `${each([["indexing", 62, "accent"], ["build", 100, "a-green"], ["deploy", 38, "a-red"]] as const, ([n, v, c]) => `<div class="bar"><span>${n}</span><i><b style="width:${v}%;background:var(--${c})"></b></i><span class="right">${v}%</span></div>`)}`),
    spec("Dialog", "«code|overlay» fill and «code|edge» border. The safe choice is the filled one, and a destructive choice is «code|red» text.",
    `<div class="dialog"><p class="strong">Discard 3 changed files?</p><p class="muted">This cannot be undone.</p><p><span class="btn">Keep</span><span class="btn quiet red">Discard</span></p></div>`),
    spec("Notices", "A tinted row, a sign and a word. The sign carries the meaning when color does not.",
    `<div class="notice" style="background:var(--tint-red)"><b class="red">x</b> 2 tests failed</div><div class="notice" style="background:var(--tint-yellow)"><b class="yellow">!</b> 4 warnings</div><div class="notice" style="background:var(--tint-green)"><b class="green">+</b> Published 2.4.0</div>`),
    spec("Table", "The header is «code|soft», rules are «code|line» and numbers align right. Only the cell that needs attention takes a hue.",
    `<table class="data"><tr><th>host</th><th>cpu</th><th>mem</th></tr><tr><td>${hosts[0]}</td><td>12%</td><td>3.1G</td></tr><tr><td>${hosts[1]}</td><td class="red">97%</td><td>7.8G</td></tr><tr><td>${hosts[2]}</td><td>4%</td><td>1.2G</td></tr></table>`),
    spec("Search", "Matches sit on «code|match» with «code|strong» text. The current match is ANSI 0 on «code|yellow».",
    `<div class="notice">let <mark>width</mark> = cols / 4;</div><div class="notice">self.<mark class="on-yellow">width</mark> = 28;</div><div class="notice">max(<mark>width</mark>, 24)</div>`),
  ];
}


/** Type scale, terminal specimens and components. Layouts add only composition. */
export const baseCss = (t: Theme): string => `
@font-face{font-family:Sans;font-weight:100 900;src:url(${asset("Geist.woff2")})}
@font-face{font-family:Mono;font-weight:100 900;src:url(${asset("GeistMono.woff2")})}
:root{${variables(t)};color-scheme:${t.appearance}}
html{font-size:clamp(19px,1.1vw + 9px,44px)}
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
.hues{display:block;width:100%;overflow:visible}
.hues .grid line{stroke:var(--s-line)}.hues text{fill:var(--t-muted);font-size:17px}
.hues .name{fill:var(--t-strong);font:500 20px Sans,sans-serif}.hues path{stroke-width:2;opacity:.8}
.data{border-collapse:collapse;width:100%}.data th{font-weight:400;color:var(--t-soft)}
.data th,.data td{text-align:right;padding:.35rem 0;border-bottom:1px solid var(--s-line)}.data :is(th,td):first-child{text-align:left}
.origin :is(th,td):nth-child(2){text-align:left;padding-left:1rem}.origin :is(th,td):nth-child(n+3){padding-left:1.4rem}.origin td:first-child{font-weight:500;white-space:nowrap}
.demo{display:flex;flex-direction:column;justify-content:center;gap:.6rem}
.input{display:flex;justify-content:space-between;background:var(--s-raised);border:1px solid var(--s-line);padding:.4rem .8rem;color:var(--t-faint)}
.input.focus{border-color:var(--accent);color:var(--t-strong);justify-content:flex-start}
.input.focus i{width:1ch;margin-left:1px;background:var(--accent)}
.input.error{border-color:var(--a-red);color:var(--t-strong)}
.list{list-style:none}.list li{display:flex;justify-content:space-between;padding:.25rem .8rem;border-left:4px solid transparent}
.list .on{background:var(--s-selection);color:var(--t-strong);border-color:var(--accent)}
.tabs{display:flex;background:var(--s-sunken)}.tabs span{padding:.4rem 1ch;color:var(--t-muted);border-top:3px solid transparent;white-space:nowrap}
.tabs .on{background:var(--s-base);color:var(--t-strong);border-color:var(--accent)}
.demo:has(.tabs){gap:0}.tabbody{height:2.4rem}
.status{display:flex;gap:2ch;background:var(--a-black);padding-right:1ch}.status b{background:var(--accent);color:var(--a-black);padding:0 1ch;font-weight:600}
.right{margin-left:auto;text-align:right}
.badges{display:flex;flex-wrap:wrap;gap:.3rem}.badges span{padding:.05rem .5ch}
.bar{display:grid;grid-template-columns:9ch 1fr 5ch;align-items:center;gap:1ch}.bar i{height:.7rem;background:var(--s-raised)}.bar b{display:block;height:100%}
.dialog{background:var(--s-overlay);border:1px solid var(--s-edge);padding:1rem 1.3rem;text-align:left}
.dialog p+p+p{margin-top:.8rem}.btn{display:inline-block;padding:.05rem 2ch;background:var(--accent);color:var(--a-black);margin-right:1ch;font-weight:600}.btn.quiet{background:none;color:var(--a-red);font-weight:400}
.notice{padding:.3rem .8rem}.notice b{margin-right:1ch}
mark{background:var(--s-match);color:var(--t-strong)}mark.on-yellow{background:var(--a-yellow);color:var(--a-black)}
${classes(t)}`;
