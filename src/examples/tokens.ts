import type { Hex } from "../color.ts";
import type { Hue, Theme } from "../theme.ts";

const color = (hex: Hex) => ({
  $value: { colorSpace: "srgb", components: [1, 3, 5].map((i) => Number((parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4))), hex },
});
const group = (colors: Readonly<Record<string, Hex>>) => ({ $type: "color", ...Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name, color(hex)])) });
const slot = (hue: Hue) => ({ $value: `{ansi.${hue}}` });

/** Every color of a theme, computed ones included, in the same Design Tokens format as the files in themes/. */
export const resolvedTokens = (t: Theme) => ({
  $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
  $description: `${t.name}. ${t.tagline}`,
  surface: group(t.surface),
  text: group(t.text),
  ansi: group(t.ansi),
  tint: group(t.tint),
  load: group({ low: t.load[0], mid: t.load[1], high: t.load[2] }),
  role: { accent: slot(t.accent), second: slot(t.second) },
  syntax: Object.fromEntries(Object.entries(t.syntax).map(([role, hue]) => [role, slot(hue)])),
});
