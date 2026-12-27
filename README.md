# Scene Themes

Color themes that each start from a photo. One config file per theme is turned into files for VS Code, Obsidian,
Claude Code, pi, Ghostty, Rex and btop.

[Example pages](https://jeanbaptistem.github.io/themes/) show each theme in a terminal, in code and in common
interface parts.

| Toulouse | Toulouse Light | Nordic Winter |
|---|---|---|
| [![Toulouse](examples/toulouse/preview.svg)](https://jeanbaptistem.github.io/themes/toulouse/) | [![Toulouse Light](examples/toulouse-light/preview.svg)](https://jeanbaptistem.github.io/themes/toulouse-light/) | [![Nordic Winter](examples/nordic-winter/preview.svg)](https://jeanbaptistem.github.io/themes/nordic-winter/) |

Function names, types and keywords are what you scan code for, so Toulouse gives them its most saturated colors, and
strings, constants and comments stay quieter. Every theme is tested for contrast, and for colors that color-blind readers
could confuse.

## Install

Download the file for your app from the [latest release](https://github.com/jeanbaptistem/themes/releases/latest).

| App | File | How |
|---|---|---|
| VS Code | `scene-themes.vsix` | Extensions view, `...` menu, "Install from VSIX", then pick a color theme. |
| Obsidian with [Minimal](https://github.com/kepano/obsidian-minimal) | `scene-themes.css` | Copy to `<vault>/.obsidian/snippets/` and turn it on in Settings, Appearance. You get Toulouse in dark and light mode; the [Style Settings](https://github.com/mgmeyers/obsidian-style-settings) plugin adds a menu to pick another theme. `minimal-layout.css` is optional and brings back Obsidian's default heading sizes and table borders. |
| Claude Code | `scene-themes-claude-code.zip` | Unzip, then `claude plugin marketplace add ./scene-themes-claude-code` and `claude plugin install scene-themes@scene-themes`. Pick the theme with `/theme`. |
| pi | `scene-themes-pi.zip` | Unzip, then `pi install ./scene-themes-pi`. Pick the theme with `/settings`. |
| Ghostty | `scene-themes-ghostty.zip` | Unzip, copy the files inside to `~/.config/ghostty/themes/`, then set `theme = Toulouse`. |
| Rex on macOS | `scene-themes-ghostty.zip` | Unzip, then import a file in the app. |
| Rex on Windows | `toulouse.ini`, `toulouse_light.ini`, `nordic_winter.ini` | Copy to `AppData/Local/Superlogical/Rex/palettes/`, then set `dark_theme_color_palette` or `light_theme_color_palette` in `config.ini`. |
| btop | `toulouse.theme`, `toulouse-light.theme`, `nordic-winter.theme` | Copy to `~/.config/btop/themes/`. |

Claude Code and pi read the themes from the unzipped folder, so put it somewhere you will keep it.

Claude Code draws code blocks with the 16 colors of the terminal, so install the terminal theme too.

## Generate the files

Needs Node 24 or later.

```sh
npm install
npm run build                                     # every app and theme, in dist/<app>/
npm run build -- --app obsidian                   # one app
npm run build -- --app btop --theme toulouse      # one app, one theme
npm run try -- toulouse                           # recolors the current terminal pane, Enter restores it
```

## Change or add a theme

Each folder in `themes/` is a theme, with `dark.toml`, `light.toml` or both. A file holds what is chosen by hand: four or
five swatches, six hues, and which hue each kind of code takes. Every surface, text color and tint is mixed from those in
`src/theme.ts`.

1. Copy a folder in `themes/` and edit the files. `uv run tools/measure.py photo.jpg` lists the hues of a photo.
2. Run `npm run check`. It fails when a color is too faint to read, or when two colors that sit next to each other look too
   similar.
3. Run `npm run build`. It also writes `examples/<theme>/`, with a preview, a table of values and a design guide.

A new app is one module in `src/apps/`, listed in `src/apps/index.ts`.

## Release

```sh
npm version minor            # checks, rebuilds the examples, commits and tags
git push --follow-tags
```

The tag starts a workflow that runs the checks again and attaches the files above to a GitHub release. Apps that can hold
several themes get one file with all of them; Rex for Windows and btop read one theme per file, so they get one file each.

## License

The code and the themes are under the [MIT license](LICENSE). The two Toulouse photos (CC BY-SA 4.0) and the fonts (SIL
Open Font License) of the example pages keep their own licenses: see [CREDITS.md](CREDITS.md).
