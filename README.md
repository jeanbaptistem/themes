# Themes

Color themes built from photos. One file of [design tokens](https://www.designtokens.org/) per theme is turned into files for
VS Code, Claude Code, pi, Obsidian, Ghostty, Rex and btop.

## Install

**Download the file for your app**, then follow its line. The links always give the
[latest release](https://github.com/jeanbaptistem/themes/releases/latest).

| App | Download | Install |
|---|---|---|
| **VS Code** | [`themes.vsix`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes.vsix) | Extensions view, `...` menu, "Install from VSIX", then pick a color theme. |
| **Claude Code** | [`themes-claude-code.zip`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes-claude-code.zip) | Unzip, then run `claude plugin marketplace add ./themes-claude-code` and `claude plugin install themes@themes`. Pick the theme with `/theme`. |
| **pi** | [`themes-pi.zip`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes-pi.zip) | Unzip, then run `pi install ./themes-pi`. Pick the theme with `/settings`. |
| **Obsidian** with [Minimal](https://github.com/kepano/obsidian-minimal) | [`themes.css`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes.css) | Copy to `<vault>/.obsidian/snippets/` and turn it on in Settings, Appearance. It follows Obsidian's dark and light mode. [`minimal-layout.css`](https://github.com/jeanbaptistem/themes/releases/latest/download/minimal-layout.css) is optional and brings back Obsidian's default heading sizes and table borders. |
| **Ghostty** | [`themes-ghostty.zip`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes-ghostty.zip) | Unzip, copy the files inside to `~/.config/ghostty/themes/`, then set `theme = Toulouse`. |
| **Rex** on macOS | [`themes-ghostty.zip`](https://github.com/jeanbaptistem/themes/releases/latest/download/themes-ghostty.zip) | Unzip, then import a file in the app. |
| **Rex** on Windows | [`toulouse.ini`](https://github.com/jeanbaptistem/themes/releases/latest/download/toulouse.ini)<br>[`toulouse_light.ini`](https://github.com/jeanbaptistem/themes/releases/latest/download/toulouse_light.ini) | Copy to `AppData/Local/Superlogical/Rex/palettes/`, then set `dark_theme_color_palette` or `light_theme_color_palette` in `config.ini`. |
| **btop** | [`toulouse.theme`](https://github.com/jeanbaptistem/themes/releases/latest/download/toulouse.theme)<br>[`toulouse-light.theme`](https://github.com/jeanbaptistem/themes/releases/latest/download/toulouse-light.theme) | Copy to `~/.config/btop/themes/`. |

- Claude Code and pi read the themes from the unzipped folder, so put it somewhere you will keep it.
- Claude Code draws code blocks with the 16 colors of the terminal, so install the terminal theme too.

## Preview

The [Toulouse page](https://jeanbaptistem.github.io/themes/toulouse/) shows the theme in a terminal, in code and in common
interface parts, with a switch between dark and light.

| Toulouse | Toulouse Light |
|---|---|
| [![Toulouse](https://jeanbaptistem.github.io/themes/toulouse/preview.svg)](https://jeanbaptistem.github.io/themes/toulouse/#dark) | [![Toulouse Light](https://jeanbaptistem.github.io/themes/toulouse-light/preview.svg)](https://jeanbaptistem.github.io/themes/toulouse/#light) |

Function names, types and keywords are what you scan code for, so they get the most saturated colors, and
strings, constants and comments stay quieter. Every theme is tested for contrast, and for colors that color-blind readers
could confuse.

## Generate the files

Needs Node 24 or later.

```sh
npm install
npm run build                                     # every app and theme in dist/<app>/, the website in dist/site/
npm run build -- --app obsidian                   # one app
npm run build -- --app vscode --theme toulouse    # one app, one theme
npm run try -- toulouse                           # recolors the current terminal pane, Enter restores it
```

## Change or add a theme

Each folder in `themes/` is a theme, with `dark.tokens.json`, `light.tokens.json` or both. The files use the
[Design Tokens format](https://www.designtokens.org/tr/2025.10/format/) of the W3C community group, version 2025.10:

- `color` names each color after what it is, in OKLCH: `brick`, `pastel`, `copper-in-shade`.
- `surface`, `text`, `ansi`, `role` and `syntax` say where a color is used, by reference: `{color.brick}`, `{ansi.blue}`.
- `load` holds the three fills of a graph.

They hold only what is chosen by hand. `src/theme.ts` mixes every other surface, text color and tint from those.
The website has the result in the same format, for any tool that reads design tokens:
[Toulouse](https://jeanbaptistem.github.io/themes/toulouse/theme.tokens.json), [Toulouse Light](https://jeanbaptistem.github.io/themes/toulouse-light/theme.tokens.json).

1. Copy a folder in `themes/` and edit the files. `uv run tools/measure.py photo.jpg` lists the hues of a photo.
2. Run `npm run check`. It fails when a color is too faint to read, or when two colors that sit next to each other look too
   similar.
3. Run `npm run build`. `dist/site/<theme>/` then has a preview, the computed tokens and a design guide.

A new app is one module in `src/apps/`, listed in `src/apps/index.ts`. The website is built by `src/site/`, with its photos and
fonts in `site/assets/`, and published on every push to `main`.

## Release

```sh
npm version minor            # checks, commits and tags
git push --follow-tags
```

The tag starts a workflow that runs the checks again and attaches the files above to a GitHub release. Apps that can hold
several themes get one file with all of them; Rex for Windows and btop read one theme per file, so they get one file each.

## License

The code and the themes are under the [MIT license](LICENSE). The two Toulouse photos (CC BY-SA 4.0) and the fonts (SIL
Open Font License) of the website keep their own licenses: see [CREDITS.md](CREDITS.md).
