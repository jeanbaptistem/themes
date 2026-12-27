import { json, type OutputFile } from "../apps/app.ts";
import type { Theme } from "../theme.ts";
import { design } from "./design.ts";
import { home } from "./home.ts";
import { page } from "./page.ts";
import type { Example } from "./parts.ts";
import { preview } from "./preview.ts";
import { resolvedTokens } from "./tokens.ts";
import { toulouse } from "./toulouse.ts";

/** By family, with a dark and a light variant each. One without an example still gets its tokens, guide and preview. */
const families: Readonly<Record<string, Example>> = { toulouse };

const document = (title: string, body: string): string =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>\n${body}</html>\n`;

export function examples(themes: readonly Theme[]): readonly OutputFile[] {
  const shown = Object.entries(families).map(([family, example]) => ({ family, example, variants: themes.filter((t) => t.family === family) }));
  return [
    { path: "index.html", content: document("Themes", home(shown)) },
    ...shown.map(({ family, example, variants }) => ({ path: `${family}/index.html`, content: document(variants[0]!.name, page(variants, example)) })),
    ...themes.flatMap((t) => [
      { path: `${t.id}/DESIGN.md`, content: design(t) },
      { path: `${t.id}/theme.tokens.json`, content: json(resolvedTokens(t)) },
      { path: `${t.id}/preview.svg`, content: preview(t) },
    ]),
  ];
}
