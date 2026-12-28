// Stelt de moves en spreuken af: zoekt per move de kracht waarmee wie hem meeneemt DOEL van de gevechten wint tegen
// precies dezelfde strijder zonder (scripts/balans/moves.js), en schrijft src/spel/vaardigheden/spreuken/kracht.js.
//   node scripts/balans/stel.js                    alle moves (een paar minuten; alles tegelijk op 4 kernen)
//   node scripts/balans/stel.js roest,klok         alleen deze (na een nieuw of veranderd recept)
import fs from "node:fs";
import { isMainThread } from "node:worker_threads";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { ALLE_MOVES } from "../../src/spel/moves.js";
import { KRACHT } from "../../src/spel/vaardigheden/spreuken/kracht.js";
import { meetEen } from "./moves.js";
import { verdeel } from "./verdeel.js";
import { zonderGeheugen } from "../geheugen.js";

const DOEL = 0.66, GRENS = [0.25, 6], KLAP = 3.5;      // KLAP: hoogstens voor een spreuk die slaat, anders ligt iemand er in één keer
const IDS = ALLE_MOVES;
// Twee punten, en dan steeds langs de lijn ertussen naar het doel; elke stap met meer gevechten.
export function stelIn(i) {
  zonderGeheugen();      // hij draait aan de kracht van een move terwijl de motor al geladen is
  const id = IDS[i], V = VAARDIGHEDEN[id], meet = (k, n) => { V.kracht = k; return { k, w: meetEen(id, n) }; };
  let a = meet(0.5, 300), b = meet(1.1, 300), beste = b;
  for (const n of [400, 700, 1000]) {
    const helling = Math.max(0.04, (b.w - a.w) / (b.k - a.k || 1)), k = Math.min(V.recept && V.recept.treft !== "zelf" ? KLAP : GRENS[1], Math.max(GRENS[0], beste.k + (DOEL - beste.w) / helling));
    const nieuw = meet(k, n);
    if (Math.abs(nieuw.k - beste.k) > 0.12) [a, b] = [beste, nieuw].sort((x, y) => x.k - y.k);
    beste = nieuw;
  }
  return beste;
}
if (isMainThread && process.argv[1]?.endsWith("stel.js")) {
  const wil = process.argv[2]?.split(",") ?? IDS, nrs = wil.map((id) => IDS.indexOf(id));
  if (nrs.includes(-1)) throw new Error(`geen move: ${wil[nrs.indexOf(-1)]}`);
  const r = await verdeel(nrs, 0, "stel"), uit = { ...KRACHT };
  wil.forEach((id, i) => { uit[id] = Math.round(r[i].k * 100) / 100; const pc = (r[i].w * 100).toFixed(1); console.log(`${Math.abs(r[i].w - DOEL) > 0.03 ? "!" : " "} ${id.padEnd(16)} kracht ${String(uit[id]).padEnd(5)} wint ${pc}%`); });
  const pad = new URL("../../src/spel/vaardigheden/spreuken/kracht.js", import.meta.url), kop = fs.readFileSync(pad, "utf8").split("export const")[0];
  const per = IDS.filter((id) => uit[id] !== undefined).map((id) => `${id}: ${uit[id]}`), regels = [];
  for (let i = 0; i < per.length; i += 6) regels.push(`  ${per.slice(i, i + 6).join(", ")},`);
  fs.writeFileSync(pad, `${kop}export const KRACHT = {\n${regels.join("\n")}\n};\n`);
}
