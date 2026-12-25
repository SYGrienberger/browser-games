// Het draaiboek (data/draaiboek/): elk stukje zin staat nog ergens in het verhaal, en alles wat gebeurt, bestaat.
import fs from "node:fs";
import { DRAAIBOEK } from "../../src/data/draaiboek/index.js";
import { STUKKEN } from "../../src/kern/ruimte/stukken/index.js";
import { OPKOMST } from "../../src/kern/ruimte/opkomst.js";
import { WEER } from "../../src/data/draaiboek/weer.js";
import { faal } from "./hulp.js";

const lees = (map) => fs.readdirSync(map, { withFileTypes: true }).flatMap((f) => (f.name === "draaiboek" ? [] : f.isDirectory() ? lees(new URL(`${f.name}/`, map)) : f.name.endsWith(".js") ? [fs.readFileSync(new URL(f.name, map), "utf8")] : []));
const tekst = lees(new URL("../../src/data/", import.meta.url)).join("\n").replaceAll('\\"', '"');
const KENT = ["ding", "id", "o", "x", "z", "bij", "draai", "ms", "staat", "stil", "weg", "op", "wie", "licht", "tint", "nevel", "kleur", "weer", "duur", "schok", "kantel", "kijk", "geluid", "vol", "toon", "wacht"];
for (const [stuk, wat] of Object.entries(DRAAIBOEK)) {
  if (!tekst.includes(stuk)) faal(`draaiboek: "${stuk}" staat nergens in het verhaal`);
  for (const e of wat) {
    for (const k of Object.keys(e)) if (!KENT.includes(k)) faal(`draaiboek "${stuk}": onbekend ${k}`);
    if (e.ding && !STUKKEN[e.ding]) faal(`draaiboek "${stuk}": het ding ${e.ding} bestaat niet (kern/ruimte/stukken/)`);
    if (e.op && !OPKOMST[e.op]) faal(`draaiboek "${stuk}": opkomst ${e.op} bestaat niet (kern/ruimte/opkomst.js)`);
    if (e.weer && !WEER[e.weer]) faal(`draaiboek "${stuk}": weer ${e.weer} bestaat niet (data/draaiboek/weer.js)`);
    if (e.geluid && !fs.existsSync(new URL(`../../public/audio/${e.geluid}.mp3`, import.meta.url))) faal(`draaiboek "${stuk}": geen geluid ${e.geluid}`);
  }
}
// elk ding laat zich bouwen, met de opties uit het draaiboek, en beweegt zonder fouten
for (const [stuk, wat] of Object.entries(DRAAIBOEK)) for (const e of wat) if (e.ding && STUKKEN[e.ding]) {
  try { const S = STUKKEN[e.ding](e.o ?? {}); for (const a of [0, 0.3, 0.7, 1]) S.leef?.(1.7, a); S.g.traverse((m) => { if ([...m.position.toArray(), ...m.scale.toArray(), m.rotation.x, m.rotation.y, m.rotation.z].some(Number.isNaN)) throw new Error("NaN"); }); } catch (f) { faal(`draaiboek "${stuk}": ${e.ding} gaat stuk: ${f.message}`); }
}
console.log(`draaiboek: ${Object.keys(DRAAIBOEK).length} momenten, ${Object.keys(STUKKEN).length} dingen`);
