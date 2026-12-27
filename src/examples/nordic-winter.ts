import { baseCss, chromaRange, components, copy, each, hueChart, hueTable, inkOn, matrix, pairs, photoShare, ratio, screens, swatches } from "./parts.ts";
import { fjord } from "./fjord.ts";
import { ice } from "./specimens.ts";
import type { Theme } from "../theme.ts";

/**
 * The page is a cabin window: a wide pane and a narrow one with the mullion between them. The drawing puts the mullion at
 * 68.5% to 75.8% of the width, and the columns below use the same two numbers.
 */
const css = `
.row,.band{display:grid;grid-template-columns:68.5% 7.3% 24.2%}
.row>:nth-child(2),.band>:nth-child(2){grid-column:3}
main{background:linear-gradient(var(--s-line),var(--s-line)) 68.5% 0/1px 100% no-repeat,linear-gradient(var(--s-line),var(--s-line)) 75.8% 0/1px 100% no-repeat}
.photo{display:block;width:100%;height:auto}
.wide{padding:0 2.2rem;min-width:0}.narrow{padding:0 1.6rem 0 1.2rem;min-width:0;font-size:.9rem;line-height:1.5;color:var(--t-muted)}
section{padding:5rem 0 0}
h1,h2{font-weight:300;color:var(--t-strong);letter-spacing:-.035em}
h1{font-size:clamp(4rem,11.5vw,9rem);line-height:.9;margin-left:-.05em}
h2{font-size:3.1rem;line-height:1.02;margin-bottom:2rem;text-wrap:balance}
h3{font-weight:500;font-size:1.1rem;color:var(--t-strong);margin-bottom:.4rem}
.title{padding:3.2rem 0 1rem}
.tagline{font-size:1.35rem;line-height:1.4;margin-top:1.8rem;max-width:24ch}
.swatches{list-style:none;display:grid;gap:1.1rem}
.swatches li{display:grid;grid-template-columns:2.4rem 1fr;gap:.8rem;align-items:center;line-height:1.3}
.swatches i{width:2.4rem;height:2.4rem;outline:1px solid var(--s-edge)}
.swatches b{display:block;font:500 .95rem Mono,monospace;color:var(--t-strong)}
.strata>.row{padding-bottom:2.4rem}.strata h2,.stack h2{margin:0}
.band{height:5.4rem}
.band>div{display:flex;align-items:center;font:500 1.05rem Mono,monospace}
.band .wide{display:grid;grid-template-columns:2.5ch 1fr 9ch 5ch;gap:1rem}
.band .wide strong{font:500 1.5rem Sans,sans-serif;letter-spacing:-.01em}
.band .wide span:last-child{text-align:right}
.band .narrow{justify-content:space-between;color:inherit}
.stack>.row{padding-top:3rem}
.stack .screen{border:1px solid var(--s-line)}
.hues+.origin{margin-top:2rem}
.matrix{font-size:.82rem}.matrix :is(td,thead th){padding-inline:.4rem}
footer{height:6rem}
@media(max-width:820px){main{background:none}.row{grid-template-columns:1fr}.row>:nth-child(2){grid-column:1;padding:1.2rem 2.2rem 0}.band{grid-template-columns:68.5% 2% 29.5%}.band .wide{grid-template-columns:2.5ch 1fr 9ch}.band .wide span:last-child{display:none}}`;

export function nordicLayout(t: Theme): string {
  const range = chromaRange(t);
  const missing = (hue: number): string => {
    const share = photoShare(hue);
    return share < 0.05 ? "not in the photo" : `${share.toFixed(1)}% of the photo`;
  };
  const row = (wide: string, narrow: string, cls = ""): string => `<div class="row ${cls}"><div class="wide">${wide}</div><div class="narrow">${narrow}</div></div>`;
  const band = ({ n, name, normal, bright }: ReturnType<typeof pairs>[number]): string => `<div class="band">
    <div class="wide" style="background:${normal};color:${inkOn(t, normal)}"><span>${n}</span><strong>${name}</strong><span>${normal}</span><span>${ratio(normal, t.surface.base)}</span></div>
    <div class="narrow" style="background:${bright};color:${inkOn(t, bright)}"><span>${n + 8}</span><span>${bright}</span></div></div>`;
  return `<style>${baseCss(t)}${css}</style>
${fjord(t)}
<main>
<header class="title">${row(
    `<h1>${t.name.replaceAll(" ", "<br>")}</h1><p class="tagline">${t.tagline}</p>`,
    `<ul class="swatches">${each(swatches(t), ([token, s]) => `<li><i style="background:${s.hex}"></i><span><b>${s.hex}</b>${s.name}, <code>${token}</code></span></li>`)}</ul>`)}</header>
<section class="strata">${row("<h2>Sixteen colors</h2>", `<p>Normal in the wide pane, bright in the narrow one. ${copy.palette}</p>`)}
${each([...pairs(t)].reverse(), band)}</section>
<section>${row(`<h2>Where the hues come from</h2>${hueChart(t)}${hueTable(t, missing)}`, `<p>The theme started from a photo of a frozen fjord. Bars are the photo, dots are the theme. The photo reaches ${range.photo} chroma; the theme uses ${range.low} to ${range.high}. A hollow dot is a hue the photo has none of, or almost none.</p>`)}</section>
<section class="stack">${row("<h2>In the terminal</h2>", "")}${each(screens(t, ice), (s) => row(s.html, `<h3>${s.title}</h3><p>${s.note}</p>`))}</section>
<section>${row(`<h2>Text on surfaces</h2>${matrix(t)}`, `<p>${copy.matrix}</p>`)}</section>
<section class="stack">${row("<h2>Examples</h2>", "<p>The colors in common interface parts.</p>")}${each(components(ice), (c) => row(`<div class="demo">${c.demo}</div>`, `<h3>${c.name}</h3><p>${c.spec}</p>`))}</section>
<footer></footer>
</main>`;
}
