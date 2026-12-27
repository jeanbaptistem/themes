export type Hex = `#${string}`;
/** OKLCH: perceptual lightness 0..1, chroma 0..~0.3, hue in degrees. */
export interface Lch { readonly l: number; readonly c: number; readonly h: number }
type Triple = readonly [number, number, number];

function toLinear(hex: Hex): Triple {
  const channel = (i: number): number => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return [channel(1), channel(3), channel(5)];
}

function toHex(linear: Triple): Hex {
  const channel = (v: number): string => {
    const clamped = Math.min(1, Math.max(0, v));
    const s = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(s * 255).toString(16).padStart(2, "0");
  };
  return `#${linear.map(channel).join("")}`;
}

function linearToLab([r, g, b]: Triple): Triple {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function labToLinear([L, a, b]: Triple): Triple {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function toLch(hex: Hex): Lch {
  const [l, a, b] = linearToLab(toLinear(hex));
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

export function fromLch({ l, c, h }: Lch): Hex {
  const rad = (h * Math.PI) / 180;
  const linear = labToLinear([l, c * Math.cos(rad), c * Math.sin(rad)]);
  if (linear.some((v) => v < -0.001 || v > 1.001)) throw new Error(`oklch(${l} ${c} ${h}) is outside sRGB`);
  return toHex(linear);
}

/** `amount` of `b` over `a`, mixed in OKLab. */
export function mix(a: Hex, b: Hex, amount: number): Hex {
  const [x, y] = [linearToLab(toLinear(a)), linearToLab(toLinear(b))];
  const at = (i: 0 | 1 | 2): number => x[i] + (y[i] - x[i]) * amount;
  return toHex(labToLinear([at(0), at(1), at(2)]));
}

/** Euclidean distance in OKLab, times 100. About 2 is just noticeable. */
export function distance(a: Hex, b: Hex): number {
  const [x, y] = [linearToLab(toLinear(a)), linearToLab(toLinear(b))];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** WCAG 2 contrast ratio. */
export function contrast(a: Hex, b: Hex): number {
  const luminance = (hex: Hex): number => {
    const [r, g, bl] = toLinear(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Color as seen with full deuteranopia or protanopia (Machado et al. 2009, severity 1). */
export function simulate(hex: Hex, kind: "deutan" | "protan"): Hex {
  const m = kind === "deutan"
    ? [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881] as const
    : [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998] as const;
  const [r, g, b] = toLinear(hex);
  return toHex([m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b]);
}
