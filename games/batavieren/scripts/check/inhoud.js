// Alle inhoud klopt met elkaar (scripts/inhoud.js), en elke verkoper heeft zijn regels met opname.
import { keurInhoud } from "../inhoud.js";
import { faal } from "./hulp.js";
import fs from "node:fs";

// alle inhoud (items, buit, monsters, gebieden, winkels …) klopt met elkaar, en 500 wapens en pantsers passen erin
for (const f of await keurInhoud()) faal(f);
// elke verkoper heeft 15 regels met een opname
{
  const { VERKOPERS, WINKELS } = await import("../../src/data/winkels.js");
  const h = (t) => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
  const heb = new Set(JSON.parse(fs.readFileSync(new URL("../../src/data/stemmen.json", import.meta.url), "utf8")));
  const alle = [];
  for (const [id, V] of Object.entries(VERKOPERS)) {
    const r = ["welkom", "niks", "gekocht", "duur", "dag"].flatMap((k) => V[k]);
    if (r.length !== 15) faal(`${V.naam} heeft ${r.length} regels in plaats van 15`);
    for (const t of r) if (!heb.has(h(t))) faal(`geen opname voor ${V.naam}: "${t}"`);
    alle.push(...r);
  }
  if (new Set(alle.map(h)).size !== alle.length) faal("twee verkopers delen een regel (en dus een opname)");
  for (const [g, W] of Object.entries(WINKELS)) for (const w of ["smid", "kleermaker"]) {
    if (!VERKOPERS[W[w]?.verkoper]) faal(`${g} heeft geen verkoper bij de ${w}`);
    if (!fs.existsSync(new URL(`../../public${W[w].bg}`, import.meta.url))) faal(`achtergrond ${W[w].bg} bestaat niet`);
  }
}
