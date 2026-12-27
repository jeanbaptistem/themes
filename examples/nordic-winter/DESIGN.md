# Nordic Winter: design system

Mist over a frozen fjord, seen through a cabin window.

The theme is cold. Backgrounds move from the dark window frame toward spruce green, and text moves toward
snow light. Fjord blue marks where you are. Function names are Low sun, the one warm color in healthy code.

The page is `index.html`, and the values for programs are in `tokens.json`. All three files are generated from
`themes/nordic-winter/dark.toml`.

## Foundations

### Swatches

The colors taken from the photos, unchanged. Each one is a token.

| Swatch | Hex | Token | Job |
| --- | --- | --- | --- |
| Window dark | `#0D171C` | `surface.base` | Terminal background |
| Spruce | `#335B5E` | `surface.edge` | Dialog borders, scrollbar thumb |
| Fjord ice | `#9CB8C6` | `text.soft` | Section labels, table headers |
| Snow light | `#EFF4F6` | `text.strong` | Titles, current item, ANSI 15 |

### ANSI colors

Contrast is against `surface.base`.

| Slot | Name | Hex | Contrast | Use |
| --- | --- | --- | --- | --- |
| 0 | `black` | `#122024` | 1.1 | Status bar, text on a hue background |
| 1 | `red` | `#f06271` | 5.8 | Failure, deletion, destructive action |
| 2 | `green` | `#52cd7d` | 9.0 | Success, addition, running |
| 3 | `yellow` | `#fdd467` | 12.8 | Warning, modification, search match |
| 4 | `blue` | `#52b8fb` | 8.3 | Path, link, information |
| 5 | `magenta` | `#b87bd6` | 5.9 | Branch, category, mode |
| 6 | `cyan` | `#6ff1ed` | 13.4 | Secondary information, hunk header |
| 7 | `white` | `#c1c7ca` | 10.6 | Plain program output |
| 8 | `brightBlack` | `#7e96a2` | 5.9 | Comments, hints |
| 9 | `brightRed` | `#f88d92` | 8.0 | Emphasis of red |
| 10 | `brightGreen` | `#8dedab` | 12.8 | Emphasis of green |
| 11 | `brightYellow` | `#feecb8` | 15.5 | Emphasis of yellow |
| 12 | `brightBlue` | `#90d2fd` | 11.1 | Emphasis of blue |
| 13 | `brightMagenta` | `#d2a1eb` | 8.7 | Emphasis of magenta |
| 14 | `brightCyan` | `#c5fbf8` | 16.0 | Emphasis of cyan |
| 15 | `brightWhite` | `#EFF4F6` | 16.4 | Titles, current item |

Bright slots are lighter versions of the same hue. Use them for emphasis inside a line that already uses the normal
color, or for bold text. They never carry a different meaning.

### Surfaces

Each surface is a mix in OKLab. Depth comes from these steps; there are no shadows.

| Token | Hex | Recipe | Use |
| --- | --- | --- | --- |
| `sunken` | `#060d11` | base with 22% black | Sidebar, inactive tabs, page behind panes |
| `base` | `#0D171C` | swatch | Terminal background, active tab |
| `raised` | `#122024` | base with 14% edge | Input, status bar, card, progress track |
| `overlay` | `#17292d` | base with 28% edge | Dialog, menu, tooltip |
| `line` | `#1f373c` | base with 50% edge | Borders and rules at rest |
| `selection` | `#203f52` | base with 28% blue | Current row, selected text |
| `match` | `#2b2f29` | gold or yellow over the page | Search match |
| `edge` | `#335B5E` | swatch | Border of floating parts, scrollbar thumb |

A tint is base with 15% of a hue. It is the background of a notice, a diff row or a quiet badge.

| Tint | Hex | Its hue on it |
| --- | --- | --- |
| `tint.red` | `#2c2328` | 4.9 |
| `tint.green` | `#172e2a` | 7.1 |
| `tint.yellow` | `#2b2f29` | 9.6 |
| `tint.blue` | `#172c38` | 6.6 |
| `tint.magenta` | `#242534` | 4.9 |
| `tint.cyan` | `#1a3236` | 10.0 |

### Text

| Token | Hex | On base | On raised | Use |
| --- | --- | --- | --- | --- |
| `strong` | `#EFF4F6` | 16.4 | 15.1 | Titles, current item, typed input |
| `body` | `#d5dbdd` | 13.0 | 11.9 | Default foreground |
| `muted` | `#a8afb2` | 8.2 | 7.5 | Tool output, secondary columns, operators |
| `soft` | `#9CB8C6` | 8.7 | 8.0 | Section labels, table headers; colored, and about as bright as `muted` |
| `faint` | `#7e96a2` | 5.9 | 5.4 | Comments, placeholders, disabled items; on `overlay` use `muted` |

### Graph fills

Solid areas are heavier than text, so graphs do not use the text hues. Load goes from the first to the last.

| Load | Hex |
| --- | --- |
| low | `#52cd7d` |
| middle | `#fdd467` |
| high | `#f06271` |

## Color rules

1. **One accent.** Fjord (blue) marks the current item, the focused part and the cursor. If more than one place on
   screen competes for the eye, one of them should not be using the accent.
2. **Spruce glass (cyan) is second.** Use it for links and for what the program says about itself.
3. **Red means failure or removal.** It is not a syntax color, a brand color or a decoration.
4. **Success stays quiet.** Color the word or the sign green and leave the row neutral. Only a failure tints its row.
   The exceptions are diffs and one-time notices.
5. **Never color alone.** Pair each state with a sign or a word: `+` and `-`, `x` and `!`, `ok` and `FAILED`.
6. **Body text is not a hue.** Hues are for words and signs, up to about one line. Longer text is `body` or `muted`.
7. **Text on a hue is ANSI 0.** ANSI 15 on a hue fails contrast on all six.
8. **A selected row resets its text to `strong`.** Rowan, Heather, `faint` fall under 4.5:1 on `selection`.

## Syntax

| Role | Color | Hex |
| --- | --- | --- |
| keyword | Fjord (blue) | `#52b8fb` |
| function | Low sun (yellow) | `#fdd467` |
| type | Heather (magenta) | `#b87bd6` |
| string | Moss (green) | `#52cd7d` |
| constant | Spruce glass (cyan) | `#6ff1ed` |
| variable | body | `#d5dbdd` |
| operator, punctuation | muted | `#a8afb2` |
| comment | faint | `#7e96a2` |

"Constant" covers numbers, booleans and named constants. Red has no role here, because rule 3 reserves it.

## Type and spacing

- **Font.** Geist Mono at weight 400, with 700 for emphasis. Any monospaced font works, since no rule depends on it.
- **Italic.** Do not rely on it: some terminals draw it as reverse video or ignore it.
- **Bold.** Titles, the current branch or path, and the mode name in a status bar.
- **Grid.** The unit is one cell. Pad 1 cell left and right inside a filled part, and 2 inside a dialog.
- **Gaps.** One blank line separates groups. Two items in a row are 2 cells apart.
- **Borders.** Single light lines (`─ │ ┌ ┐ └ ┘`). A part with a fill needs no border, except inputs and dialogs.
- **Numbers.** Align right and keep the unit in the cell.

## Components

| Part | Rest | Current or focused | Error |
| --- | --- | --- | --- |
| Prompt input | `raised` fill, `line` border, `faint` placeholder | accent border and cursor, `strong` text | `red` border, message at the right in `red` |
| List row | `body` on `base`, details in `faint` | `selection` fill, `strong` text, accent bar in the first cell | `red` sign before the name |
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
| Pressed | ANSI 0 on `brightBlue` |
| Disabled | all text `faint`, no fill |
| Busy | a one-cell spinner in blue, alternating with `brightBlue` |

`edge` is 2.4:1 on `base`, under the 3:1 a focus mark needs, so focus uses the accent.

## Accessibility

The tests in `test/theme.test.ts` check these limits, and the build values are below.

| Check | Limit | Lowest value |
| --- | --- | --- |
| Body text on every surface and tint | 7:1 | 7.9:1 |
| Normal hues on base, raised, overlay and their own tint | 4.5:1 | 4.8:1 |
| Comments on base and raised | 4.5:1 | 5.4:1 |
| ANSI 0 on every hue | 4.5:1 | 5.3:1 |

Hues also have to stay apart for color-blind readers. Distances are OKLab times 100, and the limit is 8 for full color
vision and 6 for the two simulations.

| Vision | Closest pair | Distance |
| --- | --- | --- |
| Full color vision | green and cyan | 16.2 |
| Deuteranopia | blue and magenta | 7.0 |
| Protanopia | green and yellow | 8.0 |

## Limits

- An app that only knows the 16 slots gets the hues but not the surfaces, tints or `muted`.
- Claude Code picks its own slots for code blocks and draws strings in red. A theme file cannot change that (measured on
  2.1.346), so rule 3 does not hold there.
- The Claude Code theme has orange roles and ANSI has no orange, so they use `brightRed`.
