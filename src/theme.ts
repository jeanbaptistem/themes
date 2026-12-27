import { z } from "zod";
import { fromLch, mix, type Hex } from "./color.ts";

export const hues = ["red", "green", "yellow", "blue", "magenta", "cyan"] as const;
export type Hue = (typeof hues)[number];
/** ANSI slots 0 to 15, in order. */
export const slots = [
  "black", ...hues, "white",
  "brightBlack", "brightRed", "brightGreen", "brightYellow", "brightBlue", "brightMagenta", "brightCyan", "brightWhite",
] as const;
export type Slot = (typeof slots)[number];

const hue = z.enum(hues);
const lch = z.strictObject({ l: z.number().min(0).max(1), c: z.number().min(0).max(0.4), h: z.number().min(0).max(360) });
const swatch = z.strictObject({ hex: z.string().regex(/^#[0-9a-f]{6}$/i, "expected #rrggbb").transform((s) => s as Hex), name: z.string() });
const hueSpec = z.strictObject({
  name: z.string(),
  /** One line about the color, for the example page. */
  note: z.string().optional(),
  normal: lch,
  bright: lch,
  /** Where the photos show this hue, with the hue measured there. */
  source: z.strictObject({ what: z.string(), hue: z.number() }).optional(),
});

/** What a config file in themes/ holds: everything chosen by hand. The rest of a theme is computed by `derive`. */
export const configSchema = z.strictObject({
  name: z.string(),
  appearance: z.enum(["dark", "light"]),
  tagline: z.string(),
  /** What the theme is like and where its colors sit; opens the design guide. */
  about: z.string().trim(),
  accent: hue,
  second: hue,
  shape: z.enum(["straight", "round"]),
  /** Graph fills from idle to full. Defaults to green, yellow, red. */
  load: z.tuple([lch, lch, lch]).optional(),
  syntax: z.strictObject({ keyword: hue, function: hue, type: hue, string: hue, constant: hue }),
  /** `top` is the nearest surface of a light theme. */
  swatches: z.strictObject({ strong: swatch, soft: swatch, edge: swatch, base: swatch, top: swatch.optional() }),
  hues: z.strictObject(Object.fromEntries(hues.map((h) => [h, hueSpec])) as Record<Hue, typeof hueSpec>),
});
export type Config = z.infer<typeof configSchema>;

export interface Theme extends Omit<Config, "load"> {
  /** "toulouse" for the dark variant, "toulouse-light" for the light one. */
  readonly id: string;
  /** The folder in themes/: variants of one family can switch with the system. */
  readonly family: string;
  readonly load: readonly [low: Hex, mid: Hex, high: Hex];
  readonly surface: {
    readonly sunken: Hex; // sidebars, inactive panes
    readonly base: Hex; // terminal background
    readonly raised: Hex; // cards, input, status bar; ANSI 0
    readonly overlay: Hex; // menus, dialogs, tooltips
    readonly line: Hex; // borders at rest
    readonly selection: Hex; // current row, selected text
    readonly match: Hex; // search match
    readonly edge: Hex; // dialog borders, scrollbar thumb; under 3:1 on base, too dim to mark focus
  };
  readonly text: {
    readonly strong: Hex;
    readonly body: Hex;
    readonly muted: Hex;
    readonly faint: Hex; // comments, hints
    readonly soft: Hex; // labels, section titles
  };
  readonly ansi: Readonly<Record<Slot, Hex>>;
  /** Row and card backgrounds behind body text. */
  readonly tint: Readonly<Record<Hue, Hex>>;
}

type Toward = "edge" | "soft" | "strong" | "black" | "top" | "accent" | "hue";
type Derived = "sunken" | "raised" | "overlay" | "line" | "selection" | "body" | "muted" | "white" | "faint" | "tint";

type Recipe = Readonly<Record<Derived, readonly [toward: Toward, percent: number]>>;

/** Each derived color is this percent of another color mixed over base, in OKLab. In both, a nearer surface is lighter. */
export const recipes: Readonly<Record<Config["appearance"], Recipe>> = {
  dark: {
    sunken: ["black", 22], raised: ["edge", 14], overlay: ["edge", 28], line: ["edge", 50], selection: ["accent", 28],
    body: ["strong", 90], white: ["strong", 82], muted: ["strong", 72], faint: ["soft", 81], tint: ["hue", 15],
  },
  light: {
    sunken: ["edge", 18], raised: ["top", 50], overlay: ["top", 100], line: ["edge", 55], selection: ["accent", 18],
    body: ["strong", 94], white: ["strong", 86], muted: ["strong", 76], faint: ["soft", 86], tint: ["hue", 12],
  },
};

export function derive(family: string, config: Config): Theme {
  const { strong, soft, edge, base, top = { hex: "#ffffff" } } = config.swatches;
  const recipe = recipes[config.appearance];
  const normal = (h: Hue): Hex => fromLch(config.hues[h].normal);
  const bright = (h: Hue): Hex => fromLch(config.hues[h].bright);
  const step = (name: Derived, hue: Hue = config.accent, ground: Hex = base.hex): Hex => {
    const [toward, percent] = recipe[name];
    const target = { edge: edge.hex, soft: soft.hex, strong: strong.hex, black: "#000000", top: top.hex, accent: normal(hue), hue: normal(hue) } as const;
    return mix(ground, target[toward], percent / 100);
  };
  const surface = {
    sunken: step("sunken"), base: base.hex, raised: step("raised"), overlay: step("overlay"),
    line: step("line"), selection: step("selection"), edge: edge.hex,
  };
  const load: Theme["load"] = config.load
    ? [fromLch(config.load[0]), fromLch(config.load[1]), fromLch(config.load[2])]
    : [normal("green"), normal("yellow"), normal("red")];
  // On light, a tint over the page would be darker than the page and cost contrast, so it starts from the top surface.
  const tintGround = config.appearance === "light" ? surface.overlay : base.hex;
  const tint = Object.fromEntries(hues.map((h) => [h, step("tint", h, tintGround)])) as Record<Hue, Hex>;
  // The "yellow" of a light theme is dark enough to be brown, and its tint looks like the red one. Gold does not.
  if (config.appearance === "light") tint.yellow = mix(tintGround, load[1], 0.3);
  const match = config.appearance === "light" ? mix(tintGround, load[1], 0.6) : tint.yellow;
  const text = { strong: strong.hex, body: step("body"), muted: step("muted"), faint: step("faint"), soft: soft.hex };
  return {
    ...config,
    family,
    id: config.appearance === "dark" ? family : `${family}-light`,
    surface: { ...surface, match },
    text,
    load,
    // 0 is always next to the background and 15 always the strongest text, so apps that print "white" stay readable on light.
    ansi: {
      black: surface.raised, red: normal("red"), green: normal("green"), yellow: normal("yellow"),
      blue: normal("blue"), magenta: normal("magenta"), cyan: normal("cyan"), white: step("white"),
      brightBlack: text.faint, brightRed: bright("red"), brightGreen: bright("green"), brightYellow: bright("yellow"),
      brightBlue: bright("blue"), brightMagenta: bright("magenta"), brightCyan: bright("cyan"), brightWhite: text.strong,
    },
    tint,
  };
}

/** Sidebars of desktop apps. They are far larger than a terminal panel, and the full tint of `sunken` is heavy on a light page. */
export const chrome = (t: Theme): Hex => (t.appearance === "dark" ? t.surface.sunken : mix(t.surface.base, t.surface.sunken, 0.5));
