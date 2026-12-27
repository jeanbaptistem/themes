import { hues, type Hue } from "../theme.ts";
import { each, paint } from "./parts.ts";
import { pastel } from "./specimens.ts";

/** One radius for everything that stands on the page, and a smaller one for what sits inside it. No other value. */
export const componentCss = `
:root{--r:.6rem;--r-in:.35rem}
.demo{display:flex;flex-direction:column;justify-content:center;gap:.6rem}
.right{margin-left:auto;text-align:right}
.dot{display:inline-block;width:.6em;height:.6em;border-radius:50%;flex:none;box-shadow:inset 0 0 0 2px var(--s-edge)}.dot.full{box-shadow:none;background:currentColor}
.input{display:flex;justify-content:space-between;background:var(--s-raised);border:1px solid var(--s-line);border-radius:var(--r);padding:.45rem .9rem;color:var(--t-faint)}
.input.focus{border-color:var(--accent);color:var(--t-strong);justify-content:flex-start}.input.focus i{width:1ch;margin-left:1px;background:var(--accent)}
.input.error{border-color:var(--a-red);color:var(--t-strong)}
.list,.menu{list-style:none}.menu{background:var(--s-overlay);border:1px solid var(--s-edge);border-radius:var(--r);padding:.25rem}
:is(.list,.menu) li{display:flex;align-items:center;gap:.8rem;padding:.3rem .7rem;border-radius:var(--r-in)}:is(.list,.menu) li span:last-child{margin-left:auto}
:is(.list,.menu) .on{background:var(--s-selection);color:var(--t-strong)}.list .on .dot{color:var(--accent)}.menu hr{border:0;border-top:1px solid var(--s-line);margin:.25rem .7rem}
.tabrow{display:flex;overflow-x:auto;gap:.25rem;background:var(--s-sunken);border-radius:var(--r);padding:.25rem}.tabrow span{flex:1;text-align:center;border-radius:var(--r-in);color:var(--t-muted);padding:.35rem .3rem;white-space:nowrap}.tabrow .on{background:var(--accent);color:var(--a-black);font-weight:600}
.status{display:flex;align-items:center;gap:2ch;overflow-x:auto;white-space:nowrap;background:var(--a-black);border-radius:var(--r);padding:.25rem .9rem .25rem .25rem}.status b{background:var(--accent);color:var(--a-black);border-radius:var(--r-in);padding:.1rem 1.2ch;font-weight:600}
.bar{display:grid;grid-template-columns:9ch 1fr 5ch;align-items:center;gap:1ch}.bar i{height:.8rem;border-radius:var(--r-in);background:var(--s-line);overflow:hidden}.bar b{display:block;height:100%}
.dialog{background:var(--s-overlay);border:1px solid var(--s-edge);border-radius:var(--r);padding:1rem 1.1rem}.dialog p+p+p{margin-top:.8rem}
.btn{display:inline-block;padding:.25rem 1.6ch;margin-right:.5rem;border-radius:var(--r-in);background:var(--accent);color:var(--a-black);font-weight:600}.btn.quiet{background:none;color:var(--a-red);font-weight:400;box-shadow:inset 0 0 0 1px var(--a-red)}
.badges{display:flex;flex-wrap:wrap;gap:.35rem}.badges span{border-radius:var(--r-in);padding:.1rem .7ch}
.notice{border-radius:var(--r);padding:.4rem .9rem}.notice b{margin-right:1ch}
.data{border-collapse:collapse;width:100%}.data th{font-weight:400;color:var(--t-soft)}.data :is(th,td){text-align:right;padding:.35rem 0;border-bottom:1px solid var(--s-line)}.data :is(th,td):first-child{text-align:left}
.data .dot{margin-right:.7rem}.data .hot{background:var(--tint-red);color:var(--a-red);border-radius:var(--r-in);padding:.1rem .7ch;margin-right:-.7ch}
mark{background:var(--s-match);color:var(--t-strong);border-radius:var(--r-in);padding:.05rem .4ch;margin:0 -.1ch}mark.on-yellow{background:var(--a-yellow);color:var(--a-black)}`;

interface Component { readonly name: string; readonly spec: string; readonly demo: string }

export function components(): readonly Component[] {
  const { files, hosts } = pastel;
  const part = (name: string, text: string, demo: string): Component => ({ name, spec: paint(text), demo });
  const host = (name: string, hue: Hue, cpu: string, mem: string): string => `<tr><td><span class="dot full ${hue}"></span>${name}</td><td>${cpu}</td><td>${mem}</td></tr>`;
  const bar = (name: string, value: number, color: string): string => `<div class="bar"><span>${name}</span><i><b style="width:${value}%;background:var(--${color})"></b></i><span class="right">${value}%</span></div>`;
  const item = (name: string, key: string, cls = ""): string => `<li class="${cls}">${name}<span class="${cls === "on" ? "" : "faint"}">${key}</span></li>`;
  return [
    part("Prompt input", "Fill «code|raised». The border goes «code|line», then the accent on focus, then «code|red» on error.",
      `<div class="input">Ask about this file</div><div class="input focus">Rename this file<i></i></div><div class="input error">/dipp<span class="red">unknown command</span></div>`),
    part("List", "A full circle marks the current row and an empty one the rest, so the row reads without color.",
      `<ul class="list"><li><span class="dot"></span>${files[0]}<span class="faint">212 lines</span></li><li class="on"><span class="dot full"></span>${files[1]}<span>88 lines</span></li><li><span class="dot"></span>${files[2]}<span class="faint">140 lines</span></li></ul>`),
    part("Tabs and status bar", "The tab row is «code|sunken» and the status bar «code|raised». The open tab and the mode take the accent.",
      `<div class="tabrow"><span>${files[0]}</span><span class="on">${files[1]}</span><span>${files[2]}</span></div><div class="status"><b>NORMAL</b><span class="soft">main</span><span class="green">+12</span><span class="red">-4</span><span class="right muted">88:14</span></div>`),
    part("Menu", "«code|overlay» fill and «code|edge» border. The current item is «code|selection», and shortcuts are «code|faint».",
      `<ul class="menu">${item("Open file", "ctrl p", "on")}${item("Search in project", "ctrl f")}${item("Go to line", "ctrl g")}<hr>${item("Close", "ctrl w")}</ul>`),
    part("Progress", "The track is «code|line». The fill is the accent while it runs, then «code|green» or «code|red» when it stops.",
      `${bar("drying", 62, "accent")}${bar("milling", 100, "a-green")}${bar("dyeing", 38, "a-red")}`),
    part("Dialog", "«code|overlay» fill and «code|edge» border. The safe choice is the filled button, the destructive one is an outline.",
      `<div class="dialog"><p class="strong">Empty the vat?</p><p class="muted">Three skeins are still inside.</p><p><span class="btn">Keep</span><span class="btn quiet red">Empty</span></p></div>`),
    part("Badges", "Filled badges put ANSI 0 on a hue. Quiet badges put the hue on its own tint.",
      `<div class="badges">${each(hues, (h) => `<span class="on-${h}">${h}</span>`)}</div><div class="badges">${each(hues, (h) => `<span class="${h}" style="background:var(--tint-${h})">${h}</span>`)}</div>`),
    part("Notices", "A tinted row, a sign and a message. The sign carries the meaning when color does not.",
      `<div class="notice" style="background:var(--tint-red)"><b class="red">×</b>1 skein came out grey</div><div class="notice" style="background:var(--tint-yellow)"><b class="yellow">!</b>The vat is cooling</div><div class="notice" style="background:var(--tint-green)"><b class="green">+</b>40 cocagnes are dry</div>`),
    part("Table", "A circle gives the state of each row. Only the cell that needs attention is tinted.",
      `<table class="data"><tr><th>host</th><th>cpu</th><th>mem</th></tr>${host(hosts[0], "green", "12%", "3.1G")}${host(hosts[1], "red", `<span class="hot">97%</span>`, "7.8G")}${host(hosts[2], "green", "4%", "1.2G")}</table>`),
    part("Search", "Matches sit on «code|match». The current one is ANSI 0 on «code|yellow».",
      `<div>let <mark>shade</mark> = wool.dry();</div><div>wool.<mark class="on-yellow">shade</mark> = Shade::Green;</div><div>print(<mark>shade</mark>)</div>`),
  ];
}
