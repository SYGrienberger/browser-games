// Het verhaal en de kaart: elk gebied is bereikbaar, elke regel heeft een opname.
import { REGELS } from "../../src/data/gevechten.js";
import { LATER } from "../../src/data/gebied/later.js";
import { PLEKKEN, route } from "../../src/data/kaart.js";
import { faal } from "./hulp.js";
import { WOUD, STAD, AANKOMST } from "../../src/data/verhaal.js";
import fs from "node:fs";

// elk gebied in data/gebieden.js heeft een plek op de kaart, en elke plek is bereikbaar vanaf het woud
const ids = Object.keys(REGELS), later = LATER.map((g) => g.id);
for (const id of [...ids, ...later]) if (!PLEKKEN[id]) faal(`gebied ${id} staat niet op de kaart (data/kaart.js)`);
for (const id of Object.keys(PLEKKEN)) if (id !== "woud" && !route("woud", id).length) faal(`${id} is niet bereikbaar vanaf het woud`);
for (const id of Object.keys(PLEKKEN)) if (![...ids, ...later].includes(id)) faal(`plek ${id} hoort bij geen gebied`);
// elk verhaal heeft vier mensen: drie uitdagers en (als laatste) een baas, elk met een stem
for (const [naam, lijst] of [["woud", WOUD], ["noviomagus", STAD]]) {
  if (lijst.length !== 4 || !lijst.at(-1).baas || lijst.slice(0, -1).some((t) => t?.baas)) faal(`het verhaal van ${naam} is geen 3 uitdagers + baas`);
  for (const t of lijst) if (t && !t.stem) faal(`${t.naam} heeft geen stem`);
}
// elke verhaalregel heeft een opname (public/audio/stem)
{
  const h = (t) => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
  const heb = new Set(JSON.parse(fs.readFileSync(new URL("../../src/data/stemmen.json", import.meta.url), "utf8")));
  for (const t of [...WOUD, ...STAD]) for (const r of [...(t?.intro ?? []), ...(t?.na ?? [])]) if (!heb.has(h(r))) faal(`geen opname voor "${r}"`);
  for (const r of Object.values(AANKOMST)) if (!heb.has(h(r)) || !fs.existsSync(new URL(`../../public/audio/stem/${h(r)}.mp3`, import.meta.url))) faal(`geen opname voor "${r}"`);
}
