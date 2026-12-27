import { mix } from "../color.ts";
import type { Theme } from "../theme.ts";
import { each } from "./parts.ts";

/** Repeatable jitter, so the drawing is the same at every build. */
function randomizer(seed: number): (low: number, high: number) => number {
  let state = seed;
  return (low, high) => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return low + (state / 0x7fffffff) * (high - low);
  };
}

function spruce(x: number, foot: number, height: number, random: (low: number, high: number) => number): string {
  const levels = Math.round(height / 11);
  const side = (sign: 1 | -1): string[] => Array.from({ length: levels }, (_, i) => {
    const k = (i + 1) / levels;
    const reach = height * 0.21 * k * random(0.8, 1.15);
    const y = foot - height + height * 0.94 * k;
    return `${(x + sign * reach).toFixed(1)} ${(y + random(-1, 3)).toFixed(1)}L${(x + sign * reach * 0.42).toFixed(1)} ${(y - 2).toFixed(1)}`;
  });
  return `M${x} ${foot - height}L${side(1).join("L")}L${x + 2} ${foot}H${x - 2}L${side(-1).reverse().map((p) => p.split("L").reverse().join("L")).join("L")}Z`;
}

/** A frozen fjord through a cabin window, drawn from the four swatches. The mullion sits where the page has its divider. */
export function fjord(t: Theme): string {
  const [snow, ice, wood, dark] = [t.swatches.strong.hex, t.swatches.soft.hex, t.swatches.edge.hex, t.swatches.base.hex];
  const random = randomizer(11);
  const grove = (n: number, x0: number, x1: number, foot: readonly [number, number], height: readonly [number, number], shade: number): string =>
    `<path fill="${mix(wood, dark, shade)}" d="${each(Array.from({ length: n }), () => spruce(Math.round(random(x0, x1)), random(...foot), random(...height), random))}"/>`;
  const frame = mix(dark, wood, 0.08);
  return `<svg class="photo" viewBox="0 0 904 366" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A frozen fjord seen through a cabin window">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(snow, ice, 0.7)}"/><stop offset=".62" stop-color="${mix(snow, ice, 0.12)}"/><stop offset="1" stop-color="${mix(snow, ice, 0.35)}"/></linearGradient>
<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(snow, ice, 0.55)}"/><stop offset=".3" stop-color="${ice}"/><stop offset="1" stop-color="${mix(snow, ice, 0.3)}"/></linearGradient>
<filter id="mist" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="16 6"/></filter>
</defs>
<rect width="904" height="366" fill="url(#sky)"/>
<path fill="${mix(snow, ice, 0.5)}" d="M0 118L46 92L88 112L142 70L196 108L236 96L300 138L352 122L402 146L470 104L532 74L590 108L660 60L720 96L800 72L904 110V210H0Z"/>
<path fill="${mix(snow, ice, 0.16)}" d="M142 70L196 108L176 112L158 98L150 116L128 96L108 108ZM532 74L590 108L566 112L546 96L530 118L508 100L488 112ZM660 60L720 96L694 98L672 84L650 104L632 86Z"/>
<path fill="${mix(ice, wood, 0.35)}" d="M0 134L60 150L118 158L184 180L250 194L330 202H0Z"/>
<path fill="${mix(ice, wood, 0.28)}" d="M904 128L800 150L700 160L600 176L520 190L430 202H904Z"/>
<rect y="200" width="904" height="166" fill="url(#lake)"/>
<g fill="${snow}" opacity=".85"><path d="M0 262Q130 246 268 262T470 286Q360 304 210 296T0 312Z"/><path d="M120 224Q230 218 330 226T420 232Q320 238 220 234Z" opacity=".6"/></g>
<g fill="${snow}" filter="url(#mist)"><ellipse cx="300" cy="200" rx="330" ry="11"/><ellipse cx="520" cy="190" rx="200" ry="8" opacity=".7"/></g>
${grove(16, 0, 150, [196, 204], [16, 34], 0.05)}
${grove(26, 452, 640, [214, 244], [48, 104], 0.3)}
<path fill="${snow}" d="M400 318Q470 270 560 262T700 258V366H360Z"/>
${grove(7, 520, 612, [262, 300], [120, 215], 0.62)}
<path fill="${mix(snow, ice, 0.25)}" d="M660 300Q760 268 904 286V366H660Z"/>
${grove(24, 690, 904, [262, 330], [150, 300], 0.6)}
${grove(9, 700, 900, [320, 346], [90, 190], 0.82)}
<path fill="${frame}" d="M619 0H686V366H619ZM0 338H904V366H0ZM0 0H904V7H0Z"/>
<path stroke="${mix(dark, wood, 0.4)}" stroke-width="1.5" fill="none" d="M619 7V338M686 7V338M0 338H619M686 338H904M640 7V338M666 7V338"/>
</svg>`;
}
