import { themes } from "./themes.ts";
import { hues, slots, type Hue, type Theme } from "./theme.ts";

const ESC = "\x1b";
const ST = `${ESC}\\`;
const RESET = `${ESC}[0m`;
const restore = `${ESC}]104${ST}${ESC}]110${ST}${ESC}]111${ST}${ESC}]112${ST}`;

const sgr = (...codes: number[]): string => `${ESC}[${codes.join(";")}m`;
/** SGR code for ANSI slot 0-15, foreground or background. */
const slotCode = (n: number, ground: "fg" | "bg"): number => (n < 8 ? (ground === "fg" ? 30 : 40) + n : (ground === "fg" ? 90 : 100) + n - 8);
const fg = (n: number, text: string): string => `${sgr(slotCode(n, "fg"))}${text}${RESET}`;
const bg = (n: number, text: string): string => `${sgr(slotCode(n, "bg"))}${text}${RESET}`;
const hueSlot = (h: Hue): number => slots.indexOf(h);

function apply(t: Theme): string {
  const osc = (code: string, color: string): string => `${ESC}]${code};${color}${ST}`;
  return [
    ...Object.values(t.ansi).map((c, i) => osc(`4;${i}`, c)),
    osc("10", t.text.body),
    osc("11", t.surface.base),
    osc("12", t.ansi[t.accent]),
  ].join("");
}

function specimen(t: Theme): string {
  const kw = (word: string, role: keyof Theme["syntax"]): string => fg(hueSlot(t.syntax[role]), word);
  const [red, green, yellow, blue, magenta, cyan] = [1, 2, 3, 4, 5, 6] as const;
  const line = (n: number): string => fg(8, String(n).padStart(2) + " ");
  return [
    "",
    ` ${t.name}`,
    "",
    " " + Array.from({ length: 16 }, (_, i) => bg(i, String(i).padStart(2).padEnd(3))).join(""),
    "",
    ` ${fg(green, "ines@atelier")} ${fg(blue, "~/atelier/pastel")} ${fg(magenta, "(main)")} ${fg(yellow, "✱")}`,
    ` ${fg(green, "❯")} git status -sb`,
    ` ## main...origin/main [ahead 1]`,
    ` ${fg(green, "M  src/vat.rs")}`,
    ` ${fg(red, "?? wool.rs")}`,
    "",
    ` ${line(1)}${kw("export", "keyword")} ${kw("function", "keyword")} ${kw("greet", "function")}(name: ${kw("string", "type")}) {`,
    ` ${line(2)}  ${kw("const", "keyword")} limit = ${kw("3", "constant")};`,
    ` ${line(3)}  ${kw("return", "keyword")} ${kw("`hello ${name}`", "string")};`,
    ` ${line(4)}${fg(8, "}  // comment")}`,
    "",
    ` ${fg(cyan, "@@ -1,3 +1,3 @@")}`,
    `  context line`,
    ` ${fg(red, "-const mood = 'grey';")}`,
    ` ${fg(green, "+const mood = 'dawn';")}`,
    "",
    ` ${fg(green, "✔ pass")} parses palettes    ${fg(red, "✘ fail")} contrast on raised    ${fg(yellow, "⚠ warn")} slow test`,
    "",
    " " + hues.map((h) => `${sgr(30, slotCode(hueSlot(h), "bg"))} ${h} ${RESET}`).join(" "),
    " " + hues.map((h) => `${sgr(30, slotCode(hueSlot(h) + 8, "bg"))} ${h} ${RESET}`).join(" "),
    "",
    ` ${sgr(7)} ❯ reverse video             ${" ".repeat(20)}${RESET}`,
    "",
  ].join("\n");
}

const args = process.argv.slice(2);
const keep = args.includes("--keep");
const id = args.find((a) => !a.startsWith("--"));
const theme = themes.find((t) => t.id === id);

if (args.includes("--reset")) {
  process.stdout.write(restore);
} else if (!theme) {
  console.error(`usage: node src/try.ts <${themes.map((t) => t.id).join("|")}> [--keep] | --reset`);
  process.exit(1);
} else {
  process.stdout.write(apply(theme) + specimen(theme) + "\n");
  if (!keep) {
    const undo = (): void => void process.stdout.write(restore);
    if (process.stdin.isTTY) {
      process.stdout.write(fg(8, " Enter to restore the terminal colors\n"));
      process.once("SIGINT", () => { undo(); process.exit(130); });
      await new Promise((resolve) => process.stdin.once("data", resolve));
      process.stdin.pause();
    }
    undo();
  }
}
