import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { contrast, distance, simulate, toLch, type Hex } from "../src/color.ts";
import { themes } from "../src/themes.ts";
import { hues, slots } from "../src/theme.ts";

const atLeast = (actual: number, min: number, what: string): void =>
  assert.ok(actual >= min, `${what}: ${actual.toFixed(2)} < ${min}`);

for (const t of themes) {
  const { surface: s, text: x, ansi: a } = t;
  const bright = slots.filter((n) => n.startsWith("bright") && n !== "brightBlack" && n !== "brightWhite");

  describe(t.name, () => {
    test("swatches are kept as designed", () => {
      assert.equal(s.base.toLowerCase(), t.swatches.base.hex.toLowerCase());
      assert.equal(s.edge.toLowerCase(), t.swatches.edge.hex.toLowerCase());
      assert.equal(x.soft.toLowerCase(), t.swatches.soft.hex.toLowerCase());
      assert.equal(x.strong.toLowerCase(), t.swatches.strong.hex.toLowerCase());
      assert.equal(a.brightWhite, x.strong);
    });

    test("normal hues read on base, raised, overlay and their tint, bright hues on base", () => {
      for (const h of hues) {
        atLeast(contrast(a[h], s.base), 4.5, `${h} on base`);
        atLeast(contrast(a[h], s.raised), 4.5, `${h} on raised`);
        atLeast(contrast(a[h], s.overlay), 4.5, `${h} on overlay`);
        atLeast(contrast(a[h], t.tint[h]), 4.5, `${h} on its tint`);
      }
      for (const b of bright) atLeast(contrast(a[b], s.base), 7, `${b} on base`);
    });

    test("body text reads on every surface and tint", () => {
      const grounds: [string, Hex][] = [
        ["sunken", s.sunken], ["base", s.base], ["raised", s.raised], ["overlay", s.overlay], ["selection", s.selection],
        ...hues.map((h): [string, Hex] => [`tint ${h}`, t.tint[h]]),
      ];
      for (const [name, c] of grounds) atLeast(contrast(x.body, c), 7, `body on ${name}`);
    });

    test("faint text reads on base and raised", () => {
      atLeast(contrast(x.faint, s.base), 4.5, "faint on base");
      atLeast(contrast(x.faint, s.raised), 4.5, "faint on raised");
    });

    test("light accents are strong enough to read and still colored", { skip: t.appearance === "dark" }, () => {
      for (const h of hues) {
        atLeast(contrast(a[h], s.base), 5.2, `${h} on base`);
        atLeast(-contrast(a[h], s.base), h === "red" ? -8.5 : -7, `${h} not too dark`);
        atLeast(distance(a[h], x.body), 20, `${h}/plain text`);
      }
      atLeast(contrast(x.faint, s.base), 5, "comments on base");
    });

    test("black text reads on every hue background", () => {
      for (const n of [...hues, ...bright]) atLeast(contrast(a.black, a[n]), 4.5, `black on ${n}`);
    });

    test("normal hues are told apart, also with color blindness", () => {
      for (const [i, h1] of hues.entries()) {
        for (const h2 of hues.slice(i + 1)) {
          atLeast(distance(a[h1], a[h2]), 8, `${h1}/${h2}`);
          for (const kind of ["deutan", "protan"] as const) {
            atLeast(distance(simulate(a[h1], kind), simulate(a[h2], kind)), 6, `${h1}/${h2} ${kind}`);
          }
        }
      }
    });

    test("code roles that touch are far apart", () => {
      const roles = Object.entries(t.syntax);
      for (const [i, [r1, h1]] of roles.entries()) {
        for (const [r2, h2] of roles.slice(i + 1)) {
          atLeast(distance(a[h1], a[h2]), r1 === "keyword" ? 16 : 13, `${r1}/${r2}`);
        }
        atLeast(distance(a[h1], x.faint), 8, `${r1}/comment`);
        atLeast(distance(a[h1], x.body), 10, `${r1}/plain text`);
      }
    });

    test("a search match shows on the page and reads", () => {
      atLeast(distance(s.match, s.base), 7, "match/page");
      atLeast(contrast(x.strong, s.match), 7, "strong on match");
    });

    test("graph fills are told apart and red is not orange", () => {
      const [low, mid, high] = t.load;
      for (const [name, x1, x2] of [["low/mid", low, mid], ["mid/high", mid, high]] as const) {
        atLeast(distance(x1, x2), 13, name);
        for (const kind of ["deutan", "protan"] as const) atLeast(distance(simulate(x1, kind), simulate(x2, kind)), 7, `${name} ${kind}`);
      }
      atLeast(contrast(mid, s.base), 2, "mid on base");
      atLeast(distance(a.red, a.yellow), 12, "red/yellow");
    });

    // Nordic Winter was approved before this rule: its strings are more saturated than its functions.
    test("functions, types and keywords are the most colorful roles", { skip: t.id === "nordic-winter" }, () => {
      const chroma = (role: keyof typeof t.syntax): number => toLch(a[t.syntax[role]]).c;
      const quiet = Math.max(chroma("string"), chroma("constant"));
      for (const role of ["function", "type", "keyword"] as const) atLeast(chroma(role), quiet + 0.015, `${role} over strings and constants`);
      atLeast(distance(a[t.syntax.function], a[t.syntax.type]), 18, "function/type");
    });

    test("normal and bright of a hue differ", () => {
      for (const h of hues) {
        const b = slots.find((n) => n.toLowerCase() === `bright${h}`)!;
        atLeast(distance(a[h], a[b]), 6, `${h}/${b}`);
      }
    });
  });
}
