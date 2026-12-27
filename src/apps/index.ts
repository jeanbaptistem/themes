import { app as btop } from "./btop.ts";
import { app as claudeCode } from "./claude-code.ts";
import { app as ghostty } from "./ghostty.ts";
import { app as obsidian } from "./obsidian.ts";
import { app as pi } from "./pi.ts";
import { app as rex } from "./rex.ts";
import { app as vscode } from "./vscode.ts";
import type { App } from "./app.ts";

/** Every app a theme can be generated for, by the name of its folder in dist/. To add one, write its module and list it here. */
export const apps: Readonly<Record<string, App>> = { btop, "claude-code": claudeCode, ghostty, obsidian, pi, rex, vscode };
