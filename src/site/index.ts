import { json, type OutputFile } from "../apps/app.ts";
import type { Theme } from "../theme.ts";
import { design } from "./design.ts";
import { home } from "./home.ts";
import { page } from "./page.ts";
import type { Look } from "./parts.ts";
import { preview } from "./preview.ts";
import { resolvedTokens } from "./tokens.ts";
import { toulouse } from "./toulouse.ts";

/** By family, with a dark and a light variant each. One without an look still gets its tokens, guide and preview. */
const families: Readonly<Record<string, Look>> = { toulouse };

/** `mode` is the variant that shows until a script picks another. */
const document = (title: string, body: string, mode = ""): string =>
  `<!doctype html><html lang="en"${mode && ` data-theme="${mode}"`}><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>\n${body}</html>\n`;

export function site(themes: readonly Theme[]): readonly OutputFile[] {
  const shown = Object.entries(families).map(([family, look]) => ({ family, look, variants: themes.filter((t) => t.family === family) }));
  return [
    { path: "index.html", content: document("Themes", home(shown)) },
    ...shown.map(({ family, look, variants }) => ({ path: `${family}/index.html`, content: document(variants[0]!.name, page(variants, look), "dark") })),
    ...themes.flatMap((t) => [
      { path: `${t.id}/DESIGN.md`, content: design(t) },
      { path: `${t.id}/theme.tokens.json`, content: json(resolvedTokens(t)) },
      { path: `${t.id}/preview.svg`, content: preview(t) },
    ]),
  ];
}
