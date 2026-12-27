import { asset, copy, each, matrix, pairs, per, ratio, screens, slotName, type Example } from "./parts.ts";
import { pastel } from "./specimens.ts";
import { roundComponents, roundCss } from "./toulouse-parts.ts";
import { toggle, toggleCss } from "./toulouse-toggle.ts";
import type { Hex } from "../color.ts";
import { hues, type Slot, type Theme } from "../theme.ts";

/** Shapes from the two photos: the bridge arch frames the hero and the palette, and the dome holds the copper surfaces. */
const shared = `
@font-face{font-family:Display;font-weight:200 800;src:url(${asset("BricolageGrotesque.woff2")})}
.hero{aspect-ratio:1800/1060;border-radius:50% 50% 0 0/58% 58% 0 0;background:url(${asset("toulouse-pont-neuf.jpeg")}) 50% 60%/cover}`;
const css = `${shared}
main{max-width:60rem;margin:0 auto;padding:3rem 1.8rem 5rem}
section{margin-top:7rem}
h1,h2{font-family:Display,sans-serif;font-weight:700;color:var(--t-strong);letter-spacing:-.035em}
h1{font-size:8rem;line-height:.86}
h2{font-size:3.2rem;line-height:1;margin-bottom:.8rem}
h2+p{max-width:44ch;color:var(--t-muted);margin-bottom:2.2rem}
h3{font:600 1.35rem/1.2 Display,sans-serif;color:var(--t-strong);letter-spacing:-.015em}
.tagline{font-size:1.35rem;line-height:1.4;margin-top:1.4rem;max-width:26ch;text-wrap:balance}
.arcade{display:grid;grid-template-columns:repeat(8,1fr);gap:0 .6rem}
.arcade>div{text-align:center}
.arch,.water{display:flex;flex-direction:column;align-items:center;font:500 .78rem/1.45 Mono,monospace}
.arch{height:15rem;border-radius:99rem 99rem 0 0;justify-content:space-between;padding:2.4rem 0 .9rem}
.water{height:7.4rem;border-radius:0 0 99rem 99rem;margin-top:.35rem;padding:.8rem 0 0}
.arch b,.water b{font:700 2.4rem/1 Display,sans-serif}.water b{font-size:1.5rem;margin-top:.5rem}
.arcade p{margin-top:.9rem;font-size:.95rem;line-height:1.3;color:var(--t-strong);font-weight:500}.arcade p>span:last-child{display:block;font-weight:400;font-size:.85rem;color:var(--t-muted)}
.shot{margin-top:3rem}.shot p{color:var(--t-muted);max-width:52ch;margin:.3rem 0 1rem}
.shot .screen{border:1px solid var(--s-line);border-radius:var(--r)}.graph i{border-radius:var(--r-in) var(--r-in) 0 0}
.dome{display:grid;grid-template-columns:1fr 1.12fr;gap:2.4rem;align-items:end}.dome img{display:block;width:100%;border-radius:99rem 99rem 0 0}.dome svg{display:block;width:100%}
.copper{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:1.2rem 1rem;margin-top:1.8rem;font-size:.9rem;line-height:1.35;color:var(--t-muted)}.copper i{display:block;height:2.1rem;border-radius:var(--r);box-shadow:inset 0 0 0 1px var(--s-edge);margin-bottom:.5rem}.copper b{color:var(--t-strong);font-weight:500}
.caption{font-size:.9rem;line-height:1.5;color:var(--t-muted);max-width:60ch;margin-top:1rem}
.named{display:grid;grid-template-columns:1fr 1fr;gap:2.2rem 2.6rem}.named dt{font:700 1.7rem/1.1 Display,sans-serif;letter-spacing:-.02em;margin-bottom:.5rem}.named dd{line-height:1.5}
.parts{display:grid;grid-template-columns:1fr 1fr;gap:3.4rem 2.6rem}.parts .demo{min-height:9.4rem;margin:.9rem 0}.parts>div{display:flex;flex-direction:column;min-width:0}.parts .demo{flex:1}.parts>div>p{font-size:.92rem;line-height:1.5;color:var(--t-muted)}
${roundCss}
a{color:var(--accent);text-underline-offset:.2em}.credits{font-size:.9rem;color:var(--t-muted)}
@media(max-width:820px){main{padding-inline:1.2rem}h1{font-size:3.6rem}.dome,.parts,.named{grid-template-columns:1fr}.arcade{grid-template-columns:repeat(4,1fr);row-gap:2.4rem}.copper{grid-template-columns:1fr 1fr}}
@media(max-width:380px){h2{font-size:2.8rem}.arcade{grid-template-columns:1fr 1fr}}`;

const bridge = `<div class="hero" role="img" aria-label="Brick quays and the Garonne, seen from under the Pont Neuf at low sun"></div>`;
const credits = `Photos, cropped and resized, from Wikimedia Commons: <a href="https://commons.wikimedia.org/wiki/File:Pont-Neuf_de_Toulouse_7.jpg">Pont Neuf</a> by kallerna and <a href="https://commons.wikimedia.org/wiki/File:Toulouse_-_H%C3%B4pital_de_la_Grave_-_2023-09-07.jpg">dome of La Grave</a> by FrDr, both <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.`;

const caption = `<p class="caption">Under the Pont Neuf. Its seven arches opened to traffic in 1632, after almost a century of work, and for nearly two hundred years it was the only permanent bridge on the Garonne.</p>`;

function dome(rings: readonly string[]): string {
  const step = 250 / rings.length;
  return `<svg viewBox="0 0 520 262" role="img" aria-label="Copper surfaces as nested domes">${each(rings, (variable, i) => {
    const r = 258 - i * step;
    return `<path d="M${260 - r} 260A${r} ${r} 0 0 1 ${260 + r} 260Z" style="fill:var(${variable});stroke:var(--s-edge)"/>`;
  })}</svg>`;
}

const copper: readonly (readonly [name: string, variable: string, hex: (t: Theme) => Hex, use: string])[] = [
  ["sunken", "--s-sunken", (t) => t.surface.sunken, "sidebars"], ["raised", "--s-raised", (t) => t.surface.raised, "inputs, status bar"],
  ["overlay", "--s-overlay", (t) => t.surface.overlay, "menus, dialogs"], ["selection", "--s-selection", (t) => t.surface.selection, "current row"],
  ["line", "--s-line", (t) => t.surface.line, "borders at rest"], ["edge", "--s-edge", (t) => t.surface.edge, "dialog borders"],
  ["faint", "--t-faint", (t) => t.text.faint, "comments, hints"], ["soft", "--t-soft", (t) => t.text.soft, "labels, headers"],
];
const copperUse = (t: Theme): string => t.appearance === "light"
  ? "Borders, comments and labels use that copper, from its sunlit side to its shaded one. Panels are lighter than the page, like the edge of a cloud."
  : "The background is its shaded side. Panels, borders, comments and labels are mixed from there toward the side in the sun.";

function main(v: readonly Theme[], header: string): string {
  const slot = (kind: "arch" | "water", name: Slot, inside: string): string => `<div class="${kind}" style="background:var(--a-${name});color:var(--on-${name})">${inside}</div>`;
  const hex = (name: Slot): string => per(v, (t) => t.ansi[name]);
  return `<main>
${header}
<section><h2>Sixteen colors</h2><p>Each arch is a normal color, and the reflection under it is the bright one. ${copy.palette}</p>
<div class="arcade">${each(pairs, ([normal, bright], n) => `<div>${slot("arch", normal, `<b>${n}</b><span>${hex(normal)}<br>${per(v, (t) => ratio(t.ansi[normal], t.surface.base))}</span>`)}${slot("water", bright, `<span>${hex(bright)}</span><b>${n + 8}</b>`)}<p>${per(v, (t) => slotName(t, normal))}<span>${normal}</span></p></div>`)}</div></section>
<section><h2>In the terminal</h2>${each(screens(v, pastel), (s) => `<div class="shot"><h3>${s.title}</h3><p>${s.note}</p>${s.html}</div>`)}</section>
<section><h2>Weathered copper</h2><p>The dome of La Grave is a wooden frame covered in copper, and the metal has turned grey-green. ${per(v, copperUse)}</p>
<div class="dome"><img src="${asset("toulouse-dome.jpeg")}" alt="The dome of La Grave">${dome(copper.map(([, variable]) => variable))}</div>
<ul class="copper">${each(copper, ([name, variable, value, use]) => `<li><i style="background:var(${variable})"></i><b>${name}</b> <span class="mono">${per(v, value)}</span><br>${use}</li>`)}</ul></section>
<section><h2>Brick, pastel and violets</h2><p>Six hues, each named after something in Toulouse.</p>
<dl class="named">${each(hues, (h) => `<div><dt class="${h}">${per(v, (t) => t.hues[h].name)}</dt><dd>${per(v, (t) => t.hues[h].note ?? "")}</dd></div>`)}</dl></section>
<section><h2>Text on surfaces</h2><p>${copy.matrix}</p>${matrix(v)}</section>
<section><h2>Examples</h2><p>Common interface parts, all with the same round corners.</p><div class="parts round">${each(roundComponents(pastel), (c) => `<div><h3>${c.name}</h3><div class="demo">${c.demo}</div><p>${c.spec}</p></div>`)}</div></section>
<section class="credits"><p>${credits}</p></section>
</main>`;
}

export const toulouse: Example = {
  css: css + toggleCss,
  picture: bridge,
  pictureCss: shared,
  pictureCredit: `Photo of the Pont Neuf by kallerna, cropped, from <a href="https://commons.wikimedia.org/wiki/File:Pont-Neuf_de_Toulouse_7.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.`,
  caption,
  toggle,
  main,
};
