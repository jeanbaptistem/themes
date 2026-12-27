import type { Theme } from "../theme.ts";
import { baseCss, each, github, githubCss, palette, paletteCss, per, scope, type Example } from "./parts.ts";

const css = `
.top{position:sticky;top:0;z-index:1;background:var(--s-base);border-bottom:1px solid var(--s-line)}
.top{display:flex;align-items:center;gap:.9rem;padding:.3rem .9rem}
.top a:first-child{margin-right:auto;font:700 1.15rem/1 Display,sans-serif;color:var(--t-strong);letter-spacing:-.02em;text-decoration:none}.top a:first-child:hover{text-decoration:underline}
.github{color:var(--t-strong)}.github:hover{color:var(--accent)}
main{padding-top:2.6rem}
.opening{display:grid;grid-template-columns:1.2fr 1fr;gap:2.4rem;align-items:center}.opening>*{min-width:0}.opening h1{font-size:6rem}
.opening .tagline{margin:1.2rem 0 1.6rem}.opening .apps{margin-top:1.4rem;font-size:.9rem;line-height:1.45;color:var(--t-muted)}
:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
[data-theme=dark] .per>.light,[data-theme=light] .per>.dark{visibility:hidden}
::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none;mix-blend-mode:normal}::view-transition-old(toggle){display:none}
@media(max-width:1020px){.opening{grid-template-columns:minmax(0,1fr)}}
@media(max-width:820px){.opening h1{font-size:3.6rem}}`;

const script = `
const root = document.documentElement, toggle = document.querySelector(".toggle");
let turns = 0;
function set(mode) {
  root.dataset.theme = mode;
  toggle.setAttribute("aria-checked", mode === "dark");
}
/** A closed curve around x, y whose waves move along it as it grows; t goes from 0 to 1. */
function shore(x, y, reach, t) {
  const eased = t * t * (3 - 2 * t), count = 40;
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 2 * Math.PI;
    const r = reach * eased * (1 + 0.09 * Math.sin(3 * a + 5 * t) + 0.06 * Math.sin(5 * a - 7 * t) + 0.03 * Math.sin(8 * a + 9 * t));
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
  const middle = ([a, b], [c, d]) => Math.round((a + c) / 2) + " " + Math.round((b + d) / 2);
  return "path('M" + middle(points.at(-1), points[0]) + points.map((p, i) => "Q" + p.map(Math.round).join(" ") + " " + middle(p, points[(i + 1) % count])).join("") + "Z')";
}
toggle.addEventListener("click", async () => {
  const mode = root.dataset.theme === "dark" ? "light" : "dark";
  const swap = () => { set(mode); history.replaceState(null, "", "#" + mode); };
  toggle.style.setProperty("--turn", ++turns * 180 + "deg");
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
  const box = toggle.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
  // The deepest wave is 18% inside the average radius.
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 0.8;
  // A second click before the first wave starts cancels it.
  if (!(await document.startViewTransition(swap).ready.then(() => true, () => false))) return;
  const clipPath = Array.from({ length: 31 }, (_, i) => shore(x, y, reach, i / 30));
  root.animate({ clipPath }, { duration: 1200, pseudoElement: "::view-transition-new(root)" });
});
const wanted = location.hash.slice(1);
set(["dark", "light"].includes(wanted) ? wanted : matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
if (root.dataset.theme === "dark") toggle.style.setProperty("--turn", ++turns * 180 + "deg");`;

/** One page for a dark and a light variant: the layout is drawn once, and the switch only changes the colors and a few words. */
export function page(variants: readonly Theme[], { css: ownCss, picture, caption, toggle, main }: Example): string {
  const dark = variants.find((t) => t.appearance === "dark")!;
  const header = `<header class="opening"><div>${picture}${caption}</div>
<div><h1>${dark.name}</h1><p class="tagline">${per(variants, (t) => t.tagline)}</p>${palette(variants)}
<p class="apps">Built from photos, for VS Code, Claude Code, pi, Obsidian, Ghostty and more.</p></div></header>`;
  return `<style>${baseCss(dark)}${githubCss}${ownCss}${paletteCss}${css}\n${each(variants, scope)}</style>
<div class="top"><a href="../">Themes</a>${toggle(dark)}${github}</div>
<script>${script}</script>
${main(variants, header)}`;
}
