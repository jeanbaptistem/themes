import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hues, type Theme } from "../theme.ts";
import { asset, each, github, githubCss, lines, scope, type Example } from "./parts.ts";

export interface Family { readonly family: string; readonly variants: readonly Theme[]; readonly example: Example }

const sample = `«faint|// Foraine bricks, in cm.»
«syn-keyword|const» «syn-constant|LENGTH» = «syn-constant|42»;

«syn-keyword|function» «syn-function|lay»(arch: «syn-type|Arch») {
  «syn-function|log»(«syn-string|"rive gauche"»);
  «syn-keyword|return» arch.span / «syn-constant|LENGTH»;
}`;

const css = `
@font-face{font-family:Sans;font-weight:100 900;src:url(${asset("Geist.woff2")})}
@font-face{font-family:Mono;font-weight:100 900;src:url(${asset("GeistMono.woff2")})}
:root{color-scheme:light dark;font-size:125%}
*{box-sizing:border-box;margin:0;padding:0}
body{background:light-dark(#fff,#111);color:light-dark(#1b1b1b,#ededed);font:1rem/1.55 Sans,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
${githubCss}
.github{position:absolute;top:.6rem;right:.9rem}.github:hover{opacity:.75}.github:focus-visible{outline:2px solid currentColor;outline-offset:4px}
main{max-width:64rem;margin:0 auto;padding:4.5rem 1.8rem 3rem}
h1{font-size:4.6rem;font-weight:600;line-height:1;letter-spacing:-.05em}
h1+p{font-size:1.25rem;line-height:1.45;max-width:36ch;margin:1.1rem 0 3rem;color:light-dark(#565656,#a6a6a6)}
a{color:inherit;text-decoration:none}
.card{position:relative;display:grid;overflow:hidden;border-radius:.6rem;touch-action:pan-y}
.card a{position:absolute;inset:0 50% 0 0}.card a+a{inset:0 0 0 50%}.card a.held{inset:0;z-index:1}.card a:focus-visible{outline:3px solid #1b1b1b;outline-offset:-9px;box-shadow:inset 0 0 0 6px #fff;border-radius:.6rem}
.side{grid-area:1/1;display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:1.6rem 2rem;align-items:end;padding:2.6rem 2.2rem 2.2rem;background:var(--s-base);color:var(--t-body)}
.side[data-theme=light]{clip-path:inset(0 0 0 50%)}
h2{grid-column:1/-1;font:700 7.5rem/.9 Display,sans-serif;letter-spacing:-.035em;text-align:center;color:var(--t-strong)}
.code{font:.8rem/1.65 Mono,ui-monospace,monospace;white-space:pre}
.chips{display:grid;grid-template-columns:repeat(6,1fr);gap:.35rem;margin:1.1rem 0 .7rem}.chips i{height:1.7rem;border-radius:.35rem}
.name{font-size:.9rem;color:var(--t-muted)}
@media(max-width:1020px){.side{grid-template-columns:1fr 1fr;padding:2rem 1.6rem 1.6rem}.side .hero{grid-column:1/-1;max-width:32rem;width:100%;margin:0 auto}.side .hero+div{order:1}.side h2+div{order:1}}
@media(max-width:820px){main{padding-inline:1.2rem}h1{font-size:3.6rem}h2{font-size:3.6rem}}
@media(max-width:700px){.side{grid-template-columns:minmax(0,1fr)}.side .hero+div{display:none}.side h2+div{justify-self:center}.name{display:none}}
@media(max-width:380px){.side{padding-inline:1.2rem}h2{font-size:2.9rem}.code{font-size:.62rem}}`;

/** Runs in the page. */
const droplet = readFileSync(join(import.meta.dirname, "droplet.js"), "utf8");

/** Both variants on top of each other, in one layout. `droplet` decides which one shows where. A link covers each half. */
function card({ family, variants, example }: Family): string {
  const { name } = variants[0]!;
  const column = (t: Theme): string => `<div><div class="code">${lines(sample)}</div><div class="chips">${each(hues, (h) => `<i class="on-${h}"></i>`)}</div><p class="name">${t.appearance === "dark" ? "Dark" : "Light"}</p></div>`;
  const side = (t: Theme): string => `<div class="side" data-theme="${t.appearance}" aria-hidden="true"><h2>${name}</h2>${column(t)}${example.picture}${column(t)}</div>`;
  const link = (t: Theme): string => `<a href="${family}/#${t.appearance}" aria-label="${name}, ${t.appearance}" draggable="false"></a>`;
  return `<div class="card">${each(variants, side)}${each(variants, link)}</div>`;
}

/** The welcome page. Its own colors are neutral, so that the themes are what stands out. */
export function home(families: readonly Family[]): string {
  return `<style>${each(families, ({ example }) => example.pictureCss)}${css}\n${each(families, ({ variants }) => each(variants, scope))}</style>
${github}
<main><h1>Themes</h1><p>Color themes built from photos, for VS Code, Claude Code, pi, Obsidian, Ghostty and more.</p>
${each(families, card)}</main>
<script type="module">${droplet}</script>`.replaceAll("../assets/", "assets/");
}
