# Toulouse Light: design system

Foraine brick and weathered copper under an evening sky.

The page is the evening sky seen from under the Pont Neuf, and the text is the shade beneath its arch. Keywords are the orange-red of foraine brick, function names the blue of pastel and types the purple of the Toulouse violet. Those three are the most saturated colors, because they are what you scan code for. Borders, comments and labels use the grey-green copper that covers the dome of La Grave. ANSI 0 is a pale panel and 15 the darkest text, so an app that prints "white" text stays readable, and one that prints "black" text on the page does not.

The page is `examples/toulouse/index.html`, and the values for programs are in `theme.tokens.json`. All of it is
generated from `themes/toulouse/light.tokens.json`.

## Foundations

### Swatches

The colors taken from the photos, unchanged. Each one is a token.

| Swatch | Hex | Token | Job |
| --- | --- | --- | --- |
| Evening light | `#f7f0db` | `surface.base` | Terminal background |
| Cloud edge | `#fffff3` | `surface.overlay` | Menus, dialogs |
| Weathered copper | `#778378` | `surface.edge` | Dialog borders, scrollbar thumb |
| Copper in shade | `#49534f` | `text.soft` | Section labels, table headers |
| Vault shade | `#1b110a` | `text.strong` | Titles, current item, ANSI 15 |

### ANSI colors

Contrast is against `surface.base`.

| Slot | Name | Hex | Contrast | Use |
| --- | --- | --- | --- | --- |
| 0 | `black` | `#fbf7e7` | 1.1 | Status bar, text on a hue background |
| 1 | `red` | `#8f0017` | 8.5 | Failure, deletion, destructive action |
| 2 | `green` | `#257129` | 5.3 | Success, addition, running |
| 3 | `yellow` | `#ab4300` | 5.2 | Warning, modification, search match |
| 4 | `blue` | `#044be9` | 5.8 | Path, link, information |
| 5 | `magenta` | `#9c0eb9` | 5.8 | Branch, category, mode |
| 6 | `cyan` | `#055a68` | 6.9 | Secondary information, hunk header |
| 7 | `white` | `#352b22` | 12.1 | Plain program output |
| 8 | `brightBlack` | `#5f6761` | 5.1 | Comments, hints |
| 9 | `brightRed` | `#6f0512` | 10.8 | Emphasis of red |
| 10 | `brightGreen` | `#135217` | 8.2 | Emphasis of green |
| 11 | `brightYellow` | `#7c2f02` | 8.1 | Emphasis of yellow |
| 12 | `brightBlue` | `#0037b8` | 8.2 | Emphasis of blue |
| 13 | `brightMagenta` | `#78048f` | 8.3 | Emphasis of magenta |
| 14 | `brightCyan` | `#0c4853` | 8.9 | Emphasis of cyan |
| 15 | `brightWhite` | `#1b110a` | 16.3 | Titles, current item |

Bright slots are deeper versions of the same hue. Use them for emphasis inside a line that already uses the normal
color, or for bold text. They never carry a different meaning.

### Surfaces

Each surface is a mix in OKLab. Depth comes from these steps; there are no shadows.

| Token | Hex | Recipe | Use |
| --- | --- | --- | --- |
| `sunken` | `#dfdcc8` | base with 18% edge | Sidebar, inactive tabs, page behind panes |
| `base` | `#f7f0db` | swatch | Terminal background, active tab |
| `raised` | `#fbf7e7` | base with 50% top | Input, status bar, card, progress track |
| `overlay` | `#fffff3` | swatch | Dialog, menu, tooltip |
| `line` | `#afb3a3` | base with 55% edge | Borders and rules at rest |
| `selection` | `#ced4c6` | base with 18% cyan | Current row, selected text |
| `match` | `#e6c697` | gold or yellow over the page | Search match |
| `edge` | `#778378` | swatch | Border of floating parts, scrollbar thumb |

A tint is overlay with 12% of a hue. It is the background of a notice, a diff row or a quiet badge.

| Tint | Hex | Its hue on it |
| --- | --- | --- |
| `tint.red` | `#f5e3d7` | 7.7 |
| `tint.green` | `#e5edda` | 5.0 |
| `tint.yellow` | `#f3e2c5` | 4.7 |
| `tint.blue` | `#e1ecf5` | 5.5 |
| `tint.magenta` | `#f4e6ee` | 5.5 |
| `tint.cyan` | `#e2eae2` | 6.4 |

### Text

| Token | Hex | On base | On raised | Use |
| --- | --- | --- | --- | --- |
| `strong` | `#1b110a` | 16.3 | 17.3 | Titles, current item, typed input |
| `body` | `#261c14` | 14.7 | 15.5 | Default foreground |
| `muted` | `#493e34` | 9.1 | 9.7 | Tool output, secondary columns, operators |
| `soft` | `#49534f` | 7.0 | 7.4 | Section labels, table headers; colored, and about as bright as `muted` |
| `faint` | `#5f6761` | 5.1 | 5.4 | Comments, placeholders, disabled items; on `overlay` use `muted` |

### Graph fills

Solid areas are heavier than text, so graphs do not use the text hues. Load goes from the first to the last.

| Load | Hex |
| --- | --- |
| low | `#7c8f7c` |
| middle | `#d4a057` |
| high | `#af5234` |

## Color rules

1. **One accent.** Verdigris (cyan) marks the current item, the focused part and the cursor. If more than one place on
   screen competes for the eye, one of them should not be using the accent.
2. **Pastel (blue) is second.** Use it for links and for what the program says about itself.
3. **Red means failure or removal.** It is not a syntax color, a brand color or a decoration.
4. **Success stays quiet.** Color the word or the sign green and leave the row neutral. Only a failure tints its row.
   The exceptions are diffs and one-time notices.
5. **Never color alone.** Pair each state with a sign or a word: `+` and `-`, `x` and `!`, `ok` and `FAILED`.
6. **Body text is not a hue.** Hues are for words and signs, up to about one line. Longer text is `body` or `muted`.
7. **Text on a hue is ANSI 0.** ANSI 15 on a hue fails contrast on all six.
8. **A selected row resets its text to `strong`.** Plane tree, Brick, Pastel, Violet, `faint` fall under 4.5:1 on `selection`.

## Syntax

| Role | Color | Hex |
| --- | --- | --- |
| keyword | Brick (yellow) | `#ab4300` |
| function | Pastel (blue) | `#044be9` |
| type | Violet (magenta) | `#9c0eb9` |
| string | Plane tree (green) | `#257129` |
| constant | Verdigris (cyan) | `#055a68` |
| variable | body | `#261c14` |
| operator, punctuation | muted | `#493e34` |
| comment | faint | `#5f6761` |

"Constant" covers numbers, booleans and named constants. Red has no role here, because rule 3 reserves it.

## Type and spacing

- **Font.** Geist Mono at weight 400, with 700 for emphasis. Any monospaced font works, since no rule depends on it.
- **Italic.** Do not rely on it: some terminals draw it as reverse video or ignore it.
- **Bold.** Titles, the current branch or path, and the mode name in a status bar.
- **Grid.** The unit is one cell. Pad 1 cell left and right inside a filled part, and 2 inside a dialog.
- **Gaps.** One blank line separates groups. Two items in a row are 2 cells apart.
- **Borders.** Single light lines (`─ │ ╭ ╮ ╰ ╯`). A part with a fill needs no border, except inputs and dialogs.
- **Numbers.** Align right and keep the unit in the cell.

## Shapes

Every part is a rectangle with round corners, and there is one radius: 0.6 rem for a part that stands on the page, 0.35 rem
for what sits inside it (a tab in its row, a button in a dialog, a badge). Full circles mark state. In a terminal:

| Shape | Use |
| --- | --- |
| `╭ ╮ ╰ ╯` | corners of inputs, menus, dialogs and panes |
| `●` and `○` | the current row and the others; the state of a row in a table |
| `◌ ○ ●` | a spinner, one frame after the other |

## Components

| Part | Rest | Current or focused | Error |
| --- | --- | --- | --- |
| Prompt input | `raised` fill, `line` border, `faint` placeholder | accent border and cursor, `strong` text | `red` border, message at the right in `red` |
| List row | `body` on `base`, details in `faint` | `selection` fill, `strong` text, `●` in the accent; other rows get `○` | `red` sign before the name |
| Tab | `muted` on `sunken` | `strong` on `base`, accent rule above | `yellow` `~` when modified |
| Status bar | `muted` on ANSI 0 | mode name in ANSI 0 on the accent | mode block turns `red` |
| Badge | hue on its own tint | ANSI 0 on the hue | red badge |
| Progress | `raised` track, accent fill, percentage at the right; `green` when done | n/a | fill turns `red` and stops |
| Dialog | `overlay` fill, `edge` border | default button filled with the accent | destructive button is `red` text, never the default |
| Notice | `body` on a tint, sign in the hue | n/a | `tint.red` with `x` |
| Table | `soft` header, `line` rule under each row | same as a list row | only the failing cell is `red` |
| Search match | `strong` on `match` | ANSI 0 on `yellow` | `faint` "no match" in the input |
| Diff row | `green` or `red` text on its tint | same tint, `strong` text | n/a |

### States

| State | Change |
| --- | --- |
| Hover | fill goes one surface up: `base` to `raised`, `raised` to `overlay` |
| Focus | border goes from `line` to the accent |
| Selected, pane not focused | `overlay` fill, `strong` text, no accent bar |
| Pressed | ANSI 0 on `brightCyan` |
| Disabled | all text `faint`, no fill |
| Busy | a one-cell spinner in cyan, alternating with `brightCyan` |

`edge` is 3.5:1 on `base`.

## Accessibility

The tests in `test/theme.test.ts` check these limits, and the build values are below.

| Check | Limit | Lowest value |
| --- | --- | --- |
| Body text on every surface and tint | 7:1 | 11.0:1 |
| Normal hues on base, raised, overlay and their own tint | 4.5:1 | 4.7:1 |
| Comments on base and raised | 4.5:1 | 5.4:1 |
| ANSI 0 on every hue | 4.5:1 | 5.5:1 |

Hues also have to stay apart for color-blind readers. Distances are OKLab times 100, and the limit is 8 for full color
vision and 6 for the two simulations.

| Vision | Closest pair | Distance |
| --- | --- | --- |
| Full color vision | red and yellow | 12.2 |
| Deuteranopia | green and yellow | 6.1 |
| Protanopia | green and yellow | 6.0 |

## Limits

- An app that only knows the 16 slots gets the hues but not the surfaces, tints or `muted`.
- Claude Code picks its own slots for code blocks and draws strings in red. A theme file cannot change that (measured on
  2.1.346), so rule 3 does not hold there.
- The Claude Code theme has orange roles and ANSI has no orange, so they use `brightRed`.
