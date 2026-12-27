import { contrast, distance, simulate, type Hex } from "../color.ts";
import { hues, recipes, slots, type Hue, type Slot, type Theme } from "../theme.ts";

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
/** Only characters that Geist Mono has: it lacks half circles and quarter circles, which would fall back to another font. */
const shapes = `## Shapes

Every part is a rectangle with round corners, and there is one radius: 0.6 rem for a part that stands on the page, 0.35 rem
for what sits inside it (a tab in its row, a button in a dialog, a badge). Full circles mark state. In a terminal:

| Shape | Use |
| --- | --- |
| \`╭ ╮ ╰ ╯\` | corners of inputs, menus, dialogs and panes |
| \`●\` and \`○\` | the current row and the others; the state of a row in a table |
| \`◌ ○ ●\` | a spinner, one frame after the other |

`;

const code = (s: string): string => `\`${s}\``;

const meaning: Record<Hue, string> = {
  red: "Failure, deletion, destructive action",
  green: "Success, addition, running",
  yellow: "Warning, modification, search match",
  blue: "Path, link, information",
  magenta: "Branch, category, mode",
  cyan: "Secondary information, hunk header",
};

function closest(t: Theme): string {
  const seen = (["normal", "deutan", "protan"] as const).map((kind) => {
    const view = (h: Hue): Hex => (kind === "normal" ? t.ansi[h] : simulate(t.ansi[h], kind));
    const pairs = hues.flatMap((a, i) => hues.slice(i + 1).map((b) => ({ pair: `${a} and ${b}`, d: distance(view(a), view(b)) })));
    const worst = pairs.reduce((x, y) => (y.d < x.d ? y : x));
    return [{ normal: "Full color vision", deutan: "Deuteranopia", protan: "Protanopia" }[kind], worst.pair, worst.d.toFixed(1)];
  });
  return table(["Vision", "Closest pair", "Distance"], seen);
}

export function design(t: Theme): string {
  const on = (hex: Hex, ground: Hex = t.surface.base): string => contrast(hex, ground).toFixed(1);
  const hueName = (h: Hue): string => `${t.hues[h].name} (${h})`;
  const recipe = recipes[t.appearance];
  const round = t.shape === "round";
  const mixed = (name: keyof typeof recipe): string => {
    const [toward, percent] = recipe[name];
    return percent === 100 ? "swatch" : `base with ${percent}% ${toward === "accent" ? t.accent : toward}`;
  };
  const slotUse = (s: Slot): string => {
    if (s in meaning) return meaning[s as Hue];
    return {
      black: "Status bar, text on a hue background", white: "Plain program output",
      brightBlack: "Comments, hints", brightWhite: "Titles, current item",
    }[s as string] ?? `Emphasis of ${s.slice(6).toLowerCase()}`;
  };
  return `# ${t.name}: design system

${t.tagline}

${t.about}

The page is \`index.html\`, and the values for programs are in \`tokens.json\`. All three files are generated from
\`themes/${t.family}/${t.appearance}.toml\`.

## Foundations

### Swatches

The colors taken from the photos, unchanged. Each one is a token.

${table(["Swatch", "Hex", "Token", "Job"], [
  [t.swatches.base.name, code(t.swatches.base.hex), code("surface.base"), "Terminal background"],
  ...(t.swatches.top ? [[t.swatches.top.name, code(t.swatches.top.hex), code("surface.overlay"), "Menus, dialogs"]] : []),
  [t.swatches.edge.name, code(t.swatches.edge.hex), code("surface.edge"), "Dialog borders, scrollbar thumb"],
  [t.swatches.soft.name, code(t.swatches.soft.hex), code("text.soft"), "Section labels, table headers"],
  [t.swatches.strong.name, code(t.swatches.strong.hex), code("text.strong"), "Titles, current item, ANSI 15"],
])}

### ANSI colors

Contrast is against \`surface.base\`.

${table(["Slot", "Name", "Hex", "Contrast", "Use"], slots.map((s, i) => [String(i), code(s), code(t.ansi[s]), on(t.ansi[s]), slotUse(s)]))}

Bright slots are ${t.appearance === "dark" ? "lighter" : "deeper"} versions of the same hue. Use them for emphasis inside a line that already uses the normal
color, or for bold text. They never carry a different meaning.

### Surfaces

Each surface is a mix in OKLab. Depth comes from these steps; there are no shadows.

${table(["Token", "Hex", "Recipe", "Use"], [
  [code("sunken"), code(t.surface.sunken), mixed("sunken"), "Sidebar, inactive tabs, page behind panes"],
  [code("base"), code(t.surface.base), "swatch", "Terminal background, active tab"],
  [code("raised"), code(t.surface.raised), mixed("raised"), "Input, status bar, card, progress track"],
  [code("overlay"), code(t.surface.overlay), mixed("overlay"), "Dialog, menu, tooltip"],
  [code("line"), code(t.surface.line), mixed("line"), "Borders and rules at rest"],
  [code("selection"), code(t.surface.selection), mixed("selection"), "Current row, selected text"],
  [code("match"), code(t.surface.match), "gold or yellow over the page", "Search match"],
  [code("edge"), code(t.surface.edge), "swatch", "Border of floating parts, scrollbar thumb"],
])}

A tint is ${t.appearance === "dark" ? "base" : "overlay"} with ${recipe.tint[1]}% of a hue. It is the background of a notice, a diff row or a quiet badge.

${table(["Tint", "Hex", "Its hue on it"], hues.map((h) => [code(`tint.${h}`), code(t.tint[h]), on(t.ansi[h], t.tint[h])]))}

### Text

${table(["Token", "Hex", "On base", "On raised", "Use"], [
  [code("strong"), code(t.text.strong), on(t.text.strong), on(t.text.strong, t.surface.raised), "Titles, current item, typed input"],
  [code("body"), code(t.text.body), on(t.text.body), on(t.text.body, t.surface.raised), "Default foreground"],
  [code("muted"), code(t.text.muted), on(t.text.muted), on(t.text.muted, t.surface.raised), "Tool output, secondary columns, operators"],
  [code("soft"), code(t.text.soft), on(t.text.soft), on(t.text.soft, t.surface.raised), "Section labels, table headers; colored, and about as bright as `muted`"],
  [code("faint"), code(t.text.faint), on(t.text.faint), on(t.text.faint, t.surface.raised), "Comments, placeholders, disabled items; on `overlay` use `muted`"],
])}

### Graph fills

Solid areas are heavier than text, so graphs do not use the text hues. Load goes from the first to the last.

${table(["Load", "Hex"], [["low", code(t.load[0])], ["middle", code(t.load[1])], ["high", code(t.load[2])]])}

## Color rules

1. **One accent.** ${hueName(t.accent)} marks the current item, the focused part and the cursor. If more than one place on
   screen competes for the eye, one of them should not be using the accent.
2. **${hueName(t.second)} is second.** Use it for links and for what the program says about itself.
3. **Red means failure or removal.** It is not a syntax color, a brand color or a decoration.
4. **Success stays quiet.** Color the word or the sign green and leave the row neutral. Only a failure tints its row.
   The exceptions are diffs and one-time notices.
5. **Never color alone.** Pair each state with a sign or a word: \`+\` and \`-\`, \`x\` and \`!\`, \`ok\` and \`FAILED\`.
6. **Body text is not a hue.** Hues are for words and signs, up to about one line. Longer text is \`body\` or \`muted\`.
7. **Text on a hue is ANSI 0.** ANSI 15 on a hue fails contrast on all six.
8. **A selected row resets its text to \`strong\`.** ${[...hues.filter((h) => contrast(t.ansi[h], t.surface.selection) < 4.5).map((h) => t.hues[h].name), "\`faint\`"].join(", ")} fall under 4.5:1 on \`selection\`.

## Syntax

${table(["Role", "Color", "Hex"], [
  ...Object.entries(t.syntax).map(([role, h]) => [role, hueName(h), code(t.ansi[h])]),
  ["variable", "body", code(t.text.body)],
  ["operator, punctuation", "muted", code(t.text.muted)],
  ["comment", "faint", code(t.text.faint)],
])}

"Constant" covers numbers, booleans and named constants. Red has no role here, because rule 3 reserves it.

## Type and spacing

- **Font.** Geist Mono at weight 400, with 700 for emphasis. Any monospaced font works, since no rule depends on it.
- **Italic.** Do not rely on it: some terminals draw it as reverse video or ignore it.
- **Bold.** Titles, the current branch or path, and the mode name in a status bar.
- **Grid.** The unit is one cell. Pad 1 cell left and right inside a filled part, and 2 inside a dialog.
- **Gaps.** One blank line separates groups. Two items in a row are 2 cells apart.
- **Borders.** Single light lines (\`${round ? "─ │ ╭ ╮ ╰ ╯" : "─ │ ┌ ┐ └ ┘"}\`). A part with a fill needs no border, except inputs and dialogs.
- **Numbers.** Align right and keep the unit in the cell.

${round ? shapes : ""}## Components

${table(["Part", "Rest", "Current or focused", "Error"], [
  ["Prompt input", "`raised` fill, `line` border, `faint` placeholder", "accent border and cursor, `strong` text", "`red` border, message at the right in `red`"],
  ["List row", "`body` on `base`, details in `faint`", round ? "`selection` fill, `strong` text, `●` in the accent; other rows get `○`" : "`selection` fill, `strong` text, accent bar in the first cell", "`red` sign before the name"],
  ["Tab", "`muted` on `sunken`", "`strong` on `base`, accent rule above", "`yellow` `~` when modified"],
  ["Status bar", "`muted` on ANSI 0", "mode name in ANSI 0 on the accent", "mode block turns `red`"],
  ["Badge", "hue on its own tint", "ANSI 0 on the hue", "red badge"],
  ["Progress", "`raised` track, accent fill, percentage at the right; `green` when done", "n/a", "fill turns `red` and stops"],
  ["Dialog", "`overlay` fill, `edge` border", "default button filled with the accent", "destructive button is `red` text, never the default"],
  ["Notice", "`body` on a tint, sign in the hue", "n/a", "`tint.red` with `x`"],
  ["Table", "`soft` header, `line` rule under each row", "same as a list row", "only the failing cell is `red`"],
  ["Search match", "`strong` on `match`", "ANSI 0 on `yellow`", "`faint` \"no match\" in the input"],
  ["Diff row", "`green` or `red` text on its tint", "same tint, `strong` text", "n/a"],
])}

### States

${table(["State", "Change"], [
  ["Hover", "fill goes one surface up: `base` to `raised`, `raised` to `overlay`"],
  ["Focus", "border goes from `line` to the accent"],
  ["Selected, pane not focused", "`overlay` fill, `strong` text, no accent bar"],
  ["Pressed", `ANSI 0 on \`bright${t.accent[0]!.toUpperCase()}${t.accent.slice(1)}\``],
  ["Disabled", "all text `faint`, no fill"],
  ["Busy", `a one-cell spinner in ${t.accent}, alternating with \`bright${t.accent[0]!.toUpperCase()}${t.accent.slice(1)}\``],
])}

\`edge\` is ${on(t.surface.edge)}:1 on \`base\`${contrast(t.surface.edge, t.surface.base) < 3 ? ", under the 3:1 a focus mark needs, so focus uses the accent" : ""}.

## Accessibility

The tests in \`test/theme.test.ts\` check these limits, and the build values are below.

${table(["Check", "Limit", "Lowest value"], [
  ["Body text on every surface and tint", "7:1", `${Math.min(...[t.surface.sunken, t.surface.base, t.surface.raised, t.surface.overlay, t.surface.selection, ...Object.values(t.tint)].map((g) => contrast(t.text.body, g))).toFixed(1)}:1`],
  ["Normal hues on base, raised, overlay and their own tint", "4.5:1", `${Math.min(...hues.flatMap((h) => [t.surface.overlay, t.tint[h]].map((g) => contrast(t.ansi[h], g)))).toFixed(1)}:1`],
  ["Comments on base and raised", "4.5:1", `${on(t.text.faint, t.surface.raised)}:1`],
  ["ANSI 0 on every hue", "4.5:1", `${Math.min(...hues.map((h) => contrast(t.ansi.black, t.ansi[h]))).toFixed(1)}:1`],
])}

Hues also have to stay apart for color-blind readers. Distances are OKLab times 100, and the limit is 8 for full color
vision and 6 for the two simulations.

${closest(t)}

## Limits

- An app that only knows the 16 slots gets the hues but not the surfaces, tints or \`muted\`.
- Claude Code picks its own slots for code blocks and draws strings in red. A theme file cannot change that (measured on
  2.1.346), so rule 3 does not hold there.
- The Claude Code theme has orange roles and ANSI has no orange, so they use \`brightRed\`.
`;
}
