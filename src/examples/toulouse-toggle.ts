import type { Theme } from "../theme.ts";

/** The Pont Neuf in 120 by 48: a humped deck, three arches, and the round openings in its piers. */
const bridge = "M0 33Q60 25 120 33V48H0ZM7 48V43A14 11 0 0 1 35 43V48ZM44 48V42A16 12 0 0 1 76 42V48ZM85 48V43A14 11 0 0 1 113 43V48ZM36.9 36.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0ZM77.9 36.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z";
const stars = [[14, 12, 1.1], [32, 8, .8], [47, 17, 1], [62, 9, 1.2], [73, 20, .8], [108, 13, 1]] as const;

/**
 * A switch between light and dark: the sun and the moon sit on opposite sides of a wheel behind the bridge, and `--turn`
 * rotates it.
 */
export const toggle = (dark: Theme): string => `<button class="toggle" role="switch" aria-label="Dark mode"><svg viewBox="0 0 120 48" aria-hidden="true">
<rect class="sky" width="120" height="48"/>
<g class="stars" fill="${dark.text.strong}">${stars.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
<g class="wheel"><circle cx="29" cy="23" r="9" fill="${dark.ansi.yellow}"/><g fill="${dark.text.strong}"><circle cx="29" cy="97" r="9"/><g fill="${dark.text.soft}"><circle cx="26" cy="100" r="2.2"/><circle cx="32.5" cy="96" r="1.6"/><circle cx="27" cy="93" r="1.2"/></g></g></g>
<rect class="river" y="43" width="120" height="5"/><path class="bridge" fill-rule="evenodd" d="${bridge}"/></svg></button>`;

export const toggleCss = `
.toggle{display:block;width:90px;height:36px;padding:0;border:0;border-radius:99rem;overflow:hidden;cursor:pointer;box-shadow:0 0 0 2px var(--s-edge);view-transition-name:toggle}
.toggle:hover{box-shadow:0 0 0 2px var(--accent)}.toggle svg{display:block;width:100%;height:100%}
.toggle .wheel{transform-origin:60px 60px;rotate:var(--turn,0deg)}.toggle:hover .wheel{rotate:calc(var(--turn,0deg) + 12deg)}
.sky{fill:#bfd6ee}.river{fill:#5f8fb0}.bridge{fill:#b9552c}.stars{opacity:0}
[data-theme=dark] :is(.sky){fill:#10182b}[data-theme=dark] .river{fill:#1d3350}[data-theme=dark] .bridge{fill:#5d3226}[data-theme=dark] .stars{opacity:1}
@media(prefers-reduced-motion:no-preference){.toggle .wheel{transition:rotate 1.1s cubic-bezier(.45,0,.2,1.15)}.toggle :is(.sky,.river,.bridge,.stars){transition:fill 1s,opacity 1s}}`;
