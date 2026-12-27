import { json, type OutputFile } from "../apps/app.ts";
import type { Theme } from "../theme.ts";
import { design } from "./design.ts";
import { nordicLayout } from "./nordic-winter.ts";
import { preview } from "./preview.ts";
import { toulouseLayout } from "./toulouse.ts";

/** A family without a page of its own still gets its values, guide and preview. */
const layouts: Readonly<Record<string, (t: Theme) => string>> = { "nordic-winter": nordicLayout, toulouse: toulouseLayout };

const document = (title: string, body: string): string =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>\n${body}</html>\n`;

const tokens = (t: Theme): string => json({
  id: t.id, name: t.name, appearance: t.appearance, accent: t.accent, second: t.second,
  surface: t.surface, text: t.text, ansi: t.ansi, tint: t.tint, load: t.load,
  syntax: Object.fromEntries(Object.entries(t.syntax).map(([role, hue]) => [role, t.ansi[hue]])),
});

const home = (themes: readonly Theme[]): string => document("Scene Themes", `<style>
@font-face{font-family:Geist;font-weight:100 900;src:url(assets/Geist.woff2)}
*{box-sizing:border-box;margin:0}body{background:#161616;color:#e8e8e8;font:1.1rem/1.5 Geist,system-ui,sans-serif}main{max-width:52rem;margin:0 auto;padding:4rem 1.6rem}
h1{font-size:2.6rem;font-weight:600;letter-spacing:-.03em;margin-bottom:2rem}a{display:block;color:inherit;text-decoration:none;margin-bottom:2.4rem}img{display:block;width:100%;margin-top:.8rem}a:hover b,a:focus-visible b{text-decoration:underline}span{color:#a8a8a8}
</style><main><h1>Scene Themes</h1>${themes.filter((t) => layouts[t.family]).map((t) => `<a href="${t.id}/"><b>${t.name}</b> <span>${t.tagline}</span><img src="${t.id}/preview.svg" alt=""></a>`).join("")}</main>`);

export const examples = (themes: readonly Theme[]): readonly OutputFile[] => [
  { path: "index.html", content: home(themes) },
  ...themes.flatMap((t) => [
    ...(layouts[t.family] ? [{ path: `${t.id}/index.html`, content: document(t.name, layouts[t.family]!(t)) }] : []),
    { path: `${t.id}/DESIGN.md`, content: design(t) },
    { path: `${t.id}/tokens.json`, content: tokens(t) },
    { path: `${t.id}/preview.svg`, content: preview(t) },
  ]),
];
