// Aanvalsanimaties: elke aanval heeft een beweging die bij het wapen past.
import { WAPENS, WAPENSOORTEN, AANVALLEN, ZONES } from "../../src/spel/regels.js";
import { aanvalVan, houdingOp } from "../../src/spel/aanvallen.js";
import { faal } from "./hulp.js";

// aanvalsanimaties: elk wapen heeft voor elke aanval, zone en vaardigheid een beweging; speren steken
// alleen, knotsen en bijlen slaan alleen, zwaarden allebei, en geen twee aanvallen zien er hetzelfde uit
{
  const MAG = { speer: ["steek"], zwaard: ["steek", "slag"], bijl: ["slag"], knots: ["slag"], vuist: ["stoot"] };
  for (const [id, W] of Object.entries(WAPENS)) {
    const gezien = new Map(), soorten = new Set(), eigen = WAPENSOORTEN[W.cat];
    for (const a of [...Object.keys(AANVALLEN), ...eigen]) {
      const serie = Object.keys(ZONES).map((zone) => [0, 1, 2].map((keer) => {
        const s = aanvalVan({ cat: W.cat, wapen: id, soort: AANVALLEN[a] ? a : "zwaar", vaardigheid: AANVALLEN[a] ? null : a, zone, keer });
        if (!MAG[W.cat].includes(s.soort)) faal(`${id}: ${a} (${zone}) is een ${s.soort}, dat past niet bij een ${W.cat}`);
        if (!s.k.some(([t]) => t === s.raak)) faal(`beweging ${s.id} heeft geen houding op het moment van de klap`);
        if (Object.values(houdingOp(s, s.duur / 2, s.k[0][1])).flat().some((v) => !Number.isFinite(v))) faal(`beweging ${s.id} geeft een kapotte houding`);
        soorten.add(s.soort); return s.id;
      }).join()).join();
      if (gezien.has(serie)) faal(`${id}: ${a} en ${gezien.get(serie)} zien er hetzelfde uit`);
      gezien.set(serie, a);
    }
    if (W.cat === "zwaard" && id !== "pugio" && soorten.size < 2) faal(`${id} moet kunnen steken en slaan`);
  }
}
