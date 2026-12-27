import { apps } from "../apps/index.ts";
import { hues, type Theme } from "../theme.ts";
import { baseCss, classes, each, lines, variables, type Example } from "./parts.ts";
import { pastel } from "./specimens.ts";

const REPO = "https://github.com/jeanbaptistem/themes";

const css = `
.theme{background:var(--s-base);color:var(--t-body)}
.in{max-width:64rem;margin:0 auto;padding:3rem 1.8rem 5.5rem}
.top{display:flex;flex-wrap:wrap;align-items:baseline;gap:.5rem 2rem;margin-bottom:3.6rem}
h1{font:700 1.7rem/1.1 Display,sans-serif;color:var(--t-strong);letter-spacing:-.02em}
.top p{flex:1 1 22rem;color:var(--t-muted)}a{color:var(--second);text-underline-offset:.2em}nav{display:flex;gap:1.4rem}
.glimpse{display:grid;grid-template-columns:1.2fr 1fr;gap:2.4rem;align-items:end}.glimpse>*{min-width:0}
h2{font:700 6rem/.86 Display,sans-serif;color:var(--t-strong);letter-spacing:-.035em}
.tagline{font-size:1.35rem;line-height:1.4;margin:1.3rem 0 1.8rem;max-width:26ch;text-wrap:balance}
.palette{list-style:none;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.4rem;font-size:.75rem;line-height:1.25;color:var(--t-muted)}
.palette i{display:block;height:3.2rem;border-radius:.6rem}.palette i+i{height:1.3rem;margin:.3rem 0 .45rem}
.more{display:inline-block;margin-top:1.8rem;padding:.45rem 1.1rem;border-radius:.6rem;background:var(--accent);color:var(--a-black);font-weight:600;text-decoration:none}
.more:hover{text-decoration:underline}:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.glimpse .screen{align-self:stretch;font-size:.82rem;border:1px solid var(--s-line);border-radius:.6rem}
footer{margin-top:4rem;font-size:.9rem;color:var(--t-muted)}
@media(max-width:1020px){.glimpse{grid-template-columns:1fr}}
@media(max-width:820px){.in{padding-inline:1.2rem}h2{font-size:3.6rem}}
@media(max-width:480px){.palette{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:.9rem}}`;

const glimpse = (t: Theme, { picture }: Example): string => `<div class="glimpse">
${picture(t)}
<div><h2>${t.name.replace(" ", "<br>")}</h2><p class="tagline">${t.tagline}</p>
<ul class="palette">${each(hues, (h) => `<li><i class="on-${h}"></i><i style="background:var(--a-bright${h[0]!.toUpperCase()}${h.slice(1)})"></i>${t.hues[h].name}</li>`)}</ul>
<a class="more" href="${t.id}/">See ${t.name}</a></div>
<div class="screen">${lines(pastel.code[0]!.text.split("\n\n").at(-1)!)}</div>
<div class="screen">${lines(pastel.diff.split("\n").slice(4, 9).join("\n"))}</div>
</div>`;

/** The welcome page: a band per theme, each in its own colors, fonts and pictures. */
export function home(shown: readonly (readonly [Theme, Example])[]): string {
  const families = [...new Set(shown.map(([, example]) => example))];
  const appNames = new Intl.ListFormat("en").format(Object.values(apps).map((app) => app.name));
  const top = `<header class="top"><h1>Themes</h1><p>Color themes built from photos, for ${appNames}.</p><nav><a href="${REPO}/releases/latest">Download</a><a href="${REPO}">GitHub</a></nav></header>`;
  const bands = each(shown, ([t, example], i) => `<section class="theme" id="${t.id}"><div class="in">${i === 0 ? top : ""}${glimpse(t, example)}${i === shown.length - 1 ? `<footer><p>${each(families, (f) => f.credits)}</p></footer>` : ""}</div></section>`);
  const scopes = each(shown, ([t]) => `#${t.id}{${variables(t)};color-scheme:${t.appearance};${classes(t)}}\n`);
  return `<style>${baseCss(shown[0]![0])}${each(families, (f) => f.css)}${css}\n${scopes}</style>\n<main>${bands}</main>`.replaceAll("../assets/", "assets/");
}
