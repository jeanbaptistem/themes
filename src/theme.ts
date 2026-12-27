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

const description = z.string().optional();
const color = z.strictObject({
  $value: z.strictObject({
    colorSpace: z.literal("oklch"),
    components: z.tuple([z.number().min(0).max(1), z.number().min(0).max(0.5), z.number().min(0).lt(360)]),
  }),
  $description: description,
});
/** A reference such as "{color.brick}", read as the name after the dot. */
const reference = (group: "color" | "ansi") =>
  z.strictObject({ $value: z.string().regex(new RegExp(`^\\{${group}\\.[^.{}]+\\}$`), `expected "{${group}.<name>}"`), $description: description })
    .transform(({ $value }) => $value.slice(group.length + 2, -1));
const toColor = reference("color");
const toHue = reference("ansi").pipe(z.enum(hues));

/**
 * A file in themes/, in the Design Tokens format (https://www.designtokens.org/tr/2025.10/format/). It holds everything
 * chosen by hand: colors under their own names, then the roles that point to them. `derive` computes the rest.
 */
export const tokensSchema = z.strictObject({
  $schema: z.string().optional(),
  /** The tagline. */
  $description: z.string(),
  /** Its description opens the design guide. */
  color: z.object({ $type: z.literal("color"), $description: z.string() }).catchall(color),
  surface: z.strictObject({ $description: description, base: toColor, edge: toColor, overlay: toColor.optional() }),
  text: z.strictObject({ $description: description, strong: toColor, soft: toColor }),
  ansi: z.strictObject({
    $description: description,
    red: toColor, green: toColor, yellow: toColor, blue: toColor, magenta: toColor, cyan: toColor,
    brightRed: toColor, brightGreen: toColor, brightYellow: toColor, brightBlue: toColor, brightMagenta: toColor, brightCyan: toColor,
  }),
  role: z.strictObject({ $description: description, accent: toHue, second: toHue }),
  syntax: z.strictObject({ $description: description, keyword: toHue, function: toHue, type: toHue, string: toHue, constant: toHue })
    .transform(({ $description: _, ...roles }) => roles),
  load: z.strictObject({ $type: z.literal("color"), $description: description, low: color, mid: color, high: color }),
});
export type Tokens = z.infer<typeof tokensSchema>;

export type Appearance = "dark" | "light";
export interface Swatch { readonly name: string; readonly hex: Hex }

export interface Theme {
  /** "toulouse" for the dark variant, "toulouse-light" for the light one. */
  readonly id: string;
  /** The folder in themes/: variants of one family can switch with the system. */
  readonly family: string;
  readonly name: string;
  readonly appearance: Appearance;
  readonly tagline: string;
  readonly about: string;
  readonly accent: Hue;
  readonly second: Hue;
  readonly syntax: Readonly<Record<"keyword" | "function" | "type" | "string" | "constant", Hue>>;
  /** `top` is the nearest surface of a light theme. */
  readonly swatches: Readonly<Record<"strong" | "soft" | "edge" | "base", Swatch>> & { readonly top?: Swatch };
  readonly hues: Readonly<Record<Hue, { readonly name: string; readonly note: string | undefined }>>;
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
export const recipes: Readonly<Record<Appearance, Recipe>> = {
  dark: {
    sunken: ["black", 22], raised: ["edge", 14], overlay: ["edge", 28], line: ["edge", 50], selection: ["accent", 28],
    body: ["strong", 90], white: ["strong", 82], muted: ["strong", 72], faint: ["soft", 81], tint: ["hue", 15],
  },
  light: {
    sunken: ["edge", 18], raised: ["top", 50], overlay: ["top", 100], line: ["edge", 55], selection: ["accent", 18],
    body: ["strong", 94], white: ["strong", 86], muted: ["strong", 76], faint: ["soft", 86], tint: ["hue", 12],
  },
};

/** "copper-in-shade" is shown as "Copper in shade". */
const label = (slug: string): string => slug[0]!.toUpperCase() + slug.slice(1).replaceAll("-", " ");
const hexOf = ({ $value: { components: [l, c, h] } }: z.infer<typeof color>): Hex => fromLch({ l, c, h });

export function derive(family: string, appearance: Appearance, tokens: Tokens): Theme {
  const named = (name: string): Swatch & { readonly note: string | undefined } => {
    const token = tokens.color[name];
    if (!token) throw new Error(`no color is named "${name}"`);
    return { name: label(name), hex: hexOf(token), note: token.$description };
  };
  const { accent, second } = tokens.role;
  const [strong, soft] = [named(tokens.text.strong), named(tokens.text.soft)];
  const [edge, base] = [named(tokens.surface.edge), named(tokens.surface.base)];
  const top = tokens.surface.overlay ? named(tokens.surface.overlay) : undefined;
  const recipe = recipes[appearance];
  const slot = (s: Exclude<keyof Tokens["ansi"], "$description">): Hex => named(tokens.ansi[s]).hex;
  const step = (name: Derived, hue: Hue = accent, ground: Hex = base.hex): Hex => {
    const [toward, percent] = recipe[name];
    const target = { edge: edge.hex, soft: soft.hex, strong: strong.hex, black: "#000000", top: top?.hex ?? "#ffffff", accent: slot(hue), hue: slot(hue) } as const;
    return mix(ground, target[toward], percent / 100);
  };
  const surface = {
    sunken: step("sunken"), base: base.hex, raised: step("raised"), overlay: step("overlay"),
    line: step("line"), selection: step("selection"), edge: edge.hex,
  };
  const load: Theme["load"] = [hexOf(tokens.load.low), hexOf(tokens.load.mid), hexOf(tokens.load.high)];
  // On light, a tint over the page would be darker than the page and cost contrast, so it starts from the top surface.
  const tintGround = appearance === "light" ? surface.overlay : base.hex;
  const tint = Object.fromEntries(hues.map((h) => [h, step("tint", h, tintGround)])) as Record<Hue, Hex>;
  // The "yellow" of a light theme is dark enough to be brown, and its tint looks like the red one. Gold does not.
  if (appearance === "light") tint.yellow = mix(tintGround, load[1], 0.3);
  const match = appearance === "light" ? mix(tintGround, load[1], 0.6) : tint.yellow;
  const text = { strong: strong.hex, body: step("body"), muted: step("muted"), faint: step("faint"), soft: soft.hex };
  return {
    id: appearance === "dark" ? family : `${family}-light`,
    family,
    name: appearance === "dark" ? label(family) : `${label(family)} Light`,
    appearance,
    tagline: tokens.$description,
    about: tokens.color.$description,
    accent,
    second,
    syntax: tokens.syntax,
    swatches: { strong, soft, edge, base, ...(top && { top }) },
    hues: Object.fromEntries(hues.map((h) => [h, named(tokens.ansi[h])])) as unknown as Theme["hues"],
    surface: { ...surface, match },
    text,
    load,
    // 0 is always next to the background and 15 always the strongest text, so apps that print "white" stay readable on light.
    ansi: {
      black: surface.raised, red: slot("red"), green: slot("green"), yellow: slot("yellow"),
      blue: slot("blue"), magenta: slot("magenta"), cyan: slot("cyan"), white: step("white"),
      brightBlack: text.faint, brightRed: slot("brightRed"), brightGreen: slot("brightGreen"), brightYellow: slot("brightYellow"),
      brightBlue: slot("brightBlue"), brightMagenta: slot("brightMagenta"), brightCyan: slot("brightCyan"), brightWhite: text.strong,
    },
    tint,
  };
}

/** Sidebars of desktop apps. They are far larger than a terminal panel, and the full tint of `sunken` is heavy on a light page. */
export const chrome = (t: Theme): Hex => (t.appearance === "dark" ? t.surface.sunken : mix(t.surface.base, t.surface.sunken, 0.5));
