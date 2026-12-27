import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { derive, tokensSchema, type Appearance, type Theme } from "./theme.ts";

const ROOT = join(import.meta.dirname, "..");

function load(path: string): Theme {
  const [, family, variant] = /^themes[\\/]([\w-]+)[\\/](dark|light)\.tokens\.json$/.exec(path) ?? [];
  if (!family || !variant) throw new Error(`${path}: expected themes/<name>/dark.tokens.json or light.tokens.json`);
  try {
    return derive(family, variant as Appearance, tokensSchema.parse(JSON.parse(readFileSync(join(ROOT, path), "utf8"))));
  } catch (error) {
    throw new Error(`${path}: ${error instanceof z.ZodError ? z.prettifyError(error) : (error as Error).message}`);
  }
}

/** Every theme: one folder per family in themes/, with a dark file, a light one or both. */
export const themes: readonly Theme[] = globSync("themes/*/*.tokens.json", { cwd: ROOT }).sort().map(load);
