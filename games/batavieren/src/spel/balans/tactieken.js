// Hoe een strijder in het balansmodel kiest wat hij doet.
import { kost, verwacht } from "./strijder.js";
import { RITME } from "./getallen.js";

// ── tactieken: wat een strijder doet als hij aan de beurt is ────────────────────────────────
// geven { actie: "aanval"|"rust"|"verdedig"|"ren"|"herlaad", soort?, zone? }
const kanAanval = (ik, soort) => ik.sta >= kost(ik, soort);
function vast(soort) {
  return (ik) => (kanAanval(ik, soort) ? { actie: "aanval", soort } : kanAanval(ik, "snel") ? { actie: "aanval", soort: "snel" } : { actie: "rust" });
}
export const TACTIEKEN = {
  snel: vast("snel"),
  normaal: vast("normaal"),
  zwaar: vast("zwaar"),
  // netjes afwisselen: snel, normaal, zwaar, … (wisselbonus elke klap, nooit saai)
  afwisselen(ik) {
    const rij = ["snel", "normaal", "zwaar"], volgende = rij[(rij.indexOf(ik.vorige) + 1) % 3];
    for (const s of [volgende, ...rij]) if (kanAanval(ik, s)) return { actie: "aanval", soort: s };
    return { actie: "rust" };
  },
  // slim: kiest de klap met de meeste verwachte schade per uithouding, mikt op een blote zone,
  // gebruikt combo's, ontwijkt saai, verdedigt met een schild als de ander een zware klap aankondigt,
  // en rust op tijd.
  slim(ik, hij, d) {
    if (hij.plan === "zwaar" && ik.schild?.over > 0 && !ik.verdedigtVorige) return { actie: "verdedig" };
    const combo = ik.reeks >= RITME.combo;
    let best = null;
    for (const soort of ["snel", "normaal", "zwaar"]) {
      if (!kanAanval(ik, soort)) continue;
      if (ik.zelfde >= RITME.saai - 1 && ik.vorige === soort && !combo) continue;
      for (const zone of [null, "romp", "hoofd", "armen", "benen"]) {
        const e = verwacht(ik, hij, soort, zone, d, combo);
        const w = e / (kost(ik, soort) + 10);                  // + 10: een beurt kost ook iets
        if (!best || w > best.w) best = { w, soort, zone };
      }
    }
    // weinig uithouding over en de ander staat er niet slecht voor: eerst rusten
    if (!best || (ik.sta < kost(ik, "normaal") && hij.hp > ik.W.schade)) return { actie: "rust" };
    return { actie: "aanval", soort: best.soort, zone: best.zone };
  },
};
