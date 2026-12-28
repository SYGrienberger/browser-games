// De makker die met je meeloopt: hij helpt één keer per gevecht, en dat is een beurt waard (de rest: makkers.js).
import { HULP } from "../../src/spel/strijd/hulp.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { bouwOpzet } from "../../src/data/gevechten.js";
import { handel } from "../../src/spel/handelingen.js";
import { kansVan } from "./hulp/ver.js";
import { met, vrienden } from "./hulp/makker.js";
import { faal } from "./hulp.js";

// ---- hulp: één keer, en hij doet iets
for (const id of Object.keys(HULP)) {
  const s = vrienden(met(id)); handel(s, "mee", { wie: id }); s.tocht.wond = 40;
  const g = maakGevecht(bouwOpzet(s, "dorp", "vrij", 7).opzet), voor = JSON.stringify([g.s.a, g.s.b]); if (g.s.a.hulp?.id !== id) { faal(`${id} loopt niet mee`); continue; }
  g.s.a.sta -= 20; const ev = doe(g, "hulp"); if (ev[0]?.type !== "hulp" && !ev.some((e) => e.type === "hulp") || voor === JSON.stringify([g.s.a, g.s.b])) faal(`de hulp van ${id} doet niets`);
  if (opties(g, "a").hulp.mag) faal(`${id} helpt twee keer`);
  if (bouwOpzet(s, "dorp", { modus: "stropop" }, 1).opzet.strijders[0].hulp) faal("je makker helpt tegen de stropop");
}
{ // wat een makker die meeloopt waard is
  const uit = Object.keys(HULP).map((id) => { const s = vrienden(met(id, 6)), z = kansVan(s, "kust", 3, 1500); handel(s, "mee", { wie: id }); return [id, kansVan(s, "kust", 3, 1500) - z]; });    // 700 was te weinig: dan schommelt het verschil met 3 punten
  for (const [k, v] of uit) if (v < 1) faal(`de hulp van ${k} is de beurt niet waard die hij kost (${v} punten winkans)`);
  console.log(`  hulp van een makker: ${uit.map(([k, v]) => `${k} ${v >= 0 ? "+" : ""}${v}`).join(", ")} punten winkans`);
  for (const [k, v] of uit) if (v < -3 || v > 22) faal(`de hulp van ${k} is ${v} punten waard`);
}
