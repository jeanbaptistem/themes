import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { obsidianSnippet } from "../src/apps/obsidian.ts";
import { apps } from "../src/apps/index.ts";
import { contrast, distance, type Hex } from "../src/color.ts";
import { themes } from "../src/themes.ts";

const output = (app: string): ReadonlyMap<string, string> => new Map(apps[app]!.files(themes, "1.2.3").map((f) => [f.path, f.content]));
const parsed = (app: string, path: string): Record<string, any> => JSON.parse(output(app).get(path)!);

describe("every app", () => {
  for (const app of Object.keys(apps)) {
    test(`${app} output holds only valid colors`, () => {
      const files = output(app);
      assert.ok(files.size > 0);
      for (const [path, content] of files) {
        assert.doesNotMatch(content, /undefined|NaN|\[object/, path);
        for (const [hex] of content.matchAll(/#[0-9a-f]+\b/gi)) assert.match(hex, /^#([0-9a-f]{6}|[0-9a-f]{8})$/i, path);
      }
    });
  }

  test("a release has no two files with the same name", () => {
    const names = Object.keys(apps).filter((id) => apps[id]!.release === "files").flatMap((id) => [...output(id).keys()]);
    assert.equal(new Set(names).size, names.length);
  });
});

test("the README and the release notes link to every file of a release, and to nothing else", () => {
  const released = Object.entries(apps).flatMap(([id, app]) =>
    app.release === "files" ? [...output(id).keys()] : [app.release === "vsix" ? "themes.vsix" : `themes-${id}.zip`]);
  for (const page of ["README.md", ".github/release-notes.md"]) {
    const linked = [...readFileSync(join(import.meta.dirname, "..", page), "utf8").matchAll(/\/releases\/(?:latest\/download|download\/TAG)\/([\w.-]+)/g)];
    assert.deepEqual([...new Set(linked.map((m) => m[1]))].sort(), released.toSorted(), page);
  }
});

test("VS Code manifest lists every theme under a distinct label", () => {
  const { version, contributes } = parsed("vscode", "package.json");
  assert.equal(version, "1.2.3");
  const labels: string[] = contributes.themes.map((t: { label: string }) => t.label);
  for (const a of labels) for (const b of labels) assert.ok(a === b || !b.startsWith(a), `"${a}" is a prefix of "${b}"`);
  for (const { path } of contributes.themes) assert.ok(output("vscode").has(path.slice(2)), path);
});

test("VS Code sidebar and button text read", () => {
  for (const t of themes) {
    const { colors } = parsed("vscode", `themes/${t.id}.json`);
    for (const part of ["sideBar", "button"]) {
      const ratio = contrast(colors[`${part}.foreground`] as Hex, colors[`${part}.background`] as Hex);
      assert.ok(ratio >= 4.5, `${t.name} ${part}: ${ratio.toFixed(2)}`);
    }
  }
});

/** What shows when a color with alpha is painted over an opaque one. */
function over(front: string, back: Hex): Hex {
  const channels = (hex: string): number[] => hex.slice(1).match(/../g)!.map((pair) => parseInt(pair, 16));
  const [alpha, ground] = [(channels(front)[3] ?? 255) / 255, channels(back)];
  return `#${channels(front).slice(0, 3).map((v, i) => Math.round(v * alpha + ground[i]! * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
}

test("VS Code code reads on diffs, search matches and selections, which still show", () => {
  for (const t of themes) {
    const { colors } = parsed("vscode", `themes/${t.id}.json`);
    const page = colors["editor.background"] as Hex;
    const paint = (...keys: string[]): Hex => keys.reduce<Hex>((ground, key) => over(colors[key], ground), page);
    const shows = (name: string, ground: Hex, from: Hex, min: number): void => {
      const gap = distance(ground, from);
      assert.ok(gap >= min, `${t.name} ${name} shows: ${gap.toFixed(2)} < ${min}`);
    };
    const [match, others] = [paint("editor.findMatchBackground"), paint("editor.findMatchHighlightBackground")];
    const [selection, inactive] = [paint("editor.selectionBackground"), paint("editor.inactiveSelectionBackground")];
    // VS Code paints changed words over their changed line.
    const diff = ["inserted", "removed"].map((kind) => [`${kind} words`, paint(`diffEditor.${kind}LineBackground`, `diffEditor.${kind}TextBackground`)] as const);
    const grounds = [["match", match], ["other matches", others], ["selection", selection], ["inactive selection", inactive], ...diff] as const;
    for (const [name, ground] of grounds) {
      shows(name, ground, page, 4);
      for (const [role, hex] of [["comment", t.text.faint], ...Object.entries(t.syntax).map(([r, hue]) => [r, t.ansi[hue]] as const)] as const) {
        const ratio = contrast(hex, ground);
        assert.ok(ratio >= 4, `${t.name} ${role} on ${name}: ${ratio.toFixed(2)} < 4`);
      }
    }
    assert.ok(distance(match, page) > distance(others, page), `${t.name}: the current match is fainter than the others`);
    assert.ok(distance(selection, page) > distance(inactive, page), `${t.name}: the active selection is fainter than an inactive one`);
  }
});

test("VS Code keeps the color of constants once the language server answers", () => {
  for (const t of themes) {
    const { tokenColors, semanticTokenColors } = parsed("vscode", `themes/${t.id}.json`);
    const rule = tokenColors.find((r: { scope: string[] }) => r.scope.includes("variable.other.constant"));
    assert.equal(semanticTokenColors["variable.readonly"], rule.settings.foreground, t.name);
  }
});

test("btop text, graphs, borders and highlighted rows read", () => {
  for (const t of themes) {
    const entries = [...output("btop").get(`${t.id}.theme`)!.matchAll(/theme\[(\w+)\]="(#\w+)"/g)];
    const colors = Object.fromEntries(entries.map((m) => [m[1]!, m[2] as Hex]));
    const reads = (front: string, back: string, min: number): void => {
      const ratio = contrast(colors[front]!, colors[back]!);
      assert.ok(ratio >= min, `${t.name} ${front} on ${back}: ${ratio.toFixed(2)} < ${min}`);
    };
    const text = Object.keys(colors).filter((k) => /_(start|mid|end)$/.test(k));
    for (const key of ["main_fg", "title", "hi_fg", "inactive_fg", "graph_text", "proc_misc", ...text]) reads(key, "main_bg", 4.5);
    for (const key of ["cpu_box", "mem_box", "net_box", "proc_box", "div_line"]) reads(key, "main_bg", 3);
    reads("selected_fg", "selected_bg", 7);
    reads("followed_fg", "followed_bg", 4.5);
    for (const key of ["proc_follow_bg", "proc_pause_bg", "proc_banner_bg"]) reads("proc_banner_fg", key, 4.5);
  }
});

test("pi colors all refer to a declared variable", () => {
  for (const t of themes) {
    const { name, vars, colors } = parsed("pi", `themes/${t.id}.json`);
    assert.equal(name, t.id);
    for (const [role, variable] of Object.entries(colors)) assert.ok(String(variable) in vars, `${t.name} ${role}: ${variable}`);
  }
});

test("Claude Code plugin carries every theme", () => {
  assert.equal(parsed("claude-code", ".claude-plugin/marketplace.json").plugins[0].source, "./plugin");
  for (const t of themes) assert.equal(parsed("claude-code", `plugin/themes/${t.id}.json`).name, t.name);
});

test("Obsidian snippet defines each variable in each palette, and has no menu without a choice", () => {
  const css = obsidianSnippet(themes);
  const used = new Set([...css.matchAll(/var\((--(?:st|color)-[\w-]+)\)/g)].map((m) => m[1]!));
  const palettes = css.split("\n}").filter((block) => block.includes("--st-base:"));
  assert.equal(palettes.length, themes.length);
  for (const block of palettes) for (const name of used) assert.ok(block.includes(`${name}:`), name);
  assert.doesNotMatch(css, /@settings/);
});

test("Obsidian snippet offers a menu once a mode has two themes", () => {
  const first = themes.find((t) => t.appearance === "dark")!;
  const css = obsidianSnippet([...themes, { ...first, id: "other", family: "other", name: "Other" }]);
  assert.match(css, /id: themes-dark[\s\S]*default: themes-dark-toulouse[\s\S]*value: themes-dark-other/);
  assert.doesNotMatch(css, /id: themes-light/);
  assert.match(css, /body\.theme-dark\.theme-dark\.themes-dark-other \{/);
});

test("Obsidian unresolved links read and differ from links, and icons do not fade on hover", () => {
  const css = obsidianSnippet(themes);
  const role = (name: string): string => css.match(new RegExp(`  ${name}: var\\(--st-([\\w-]+)\\);`))![1]!;
  for (const t of themes) {
    const block = css.split("\n}").find((b) => b.includes(`--st-base: ${t.surface.base};`))!;
    const color = (name: string): Hex => block.match(new RegExp(`--st-${name}: (#\\w+);`))![1] as Hex;
    const unresolved = color(role("--link-unresolved-color"));
    for (const ground of ["base", "raised", "chrome"]) {
      const ratio = contrast(unresolved, color(ground));
      assert.ok(ratio >= 4.5, `${t.name} unresolved link on ${ground}: ${ratio.toFixed(2)}`);
    }
    assert.ok(distance(unresolved, color(role("--link-color"))) >= 8, `${t.name} unresolved/link`);
    const icon = (name: string): number => contrast(color(role(name)), t.surface.base);
    assert.ok(icon("--icon-color-hover") > icon("--icon-color"), `${t.name} icon hover`);
  }
});
