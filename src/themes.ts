import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { z } from "zod";
import { configSchema, derive, type Theme } from "./theme.ts";

const ROOT = join(import.meta.dirname, "../themes");

function load(family: string, file: string): Theme {
  const path = `themes/${family}/${file}`;
  const result = configSchema.safeParse(parse(readFileSync(join(ROOT, family, file), "utf8")));
  if (!result.success) throw new Error(`${path} is not a valid theme:\n${z.prettifyError(result.error)}`);
  if (`${result.data.appearance}.toml` !== file) throw new Error(`${path} says appearance = "${result.data.appearance}"`);
  try {
    return derive(family, result.data);
  } catch (error) {
    throw new Error(`${path}: ${(error as Error).message}`);
  }
}

/** Every theme: one folder per family in themes/, with dark.toml, light.toml or both. */
export const themes: readonly Theme[] = readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap(({ name }) => ["dark.toml", "light.toml"].filter((file) => readdirSync(join(ROOT, name)).includes(file)).map((file) => load(name, file)));

export const familyOf = (family: string): readonly Theme[] => themes.filter((t) => t.family === family);
