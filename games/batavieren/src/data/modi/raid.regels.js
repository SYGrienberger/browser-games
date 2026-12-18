// Spelmodus raid zonder beeld: hoe een raid begint (met de saves van alle spelers) en wat hij
// oplevert. De server (worker/raid.js) bouwt het gevecht en elke speler rekent zelf zijn beloning
// uit met verwerk(); de server doet hetzelfde in het grootboek.
import { RAIDS } from "../raids.js";
import { heeftVlag, zetVlag } from "../../spel/vlaggen.js";
import { maakStrijder, tegenStrijder } from "../../spel/regels.js";
import { vechtwaarden, heelAan, lookUitrusting } from "../../spel/winkel.js";
import { HAIRCOLORS } from "../../spel/kleuren.js";

export const raidVlag = (id) => `raid:${id}`;
export const SPELER_IDS = ["a", "a2", "a3", "a4"];

// Een andere speler zoals hij eruitziet (in de vorm van een tegenstander: zie lookTegen).
export const spelerBron = (save) => ({
  naam: save.ch.naam, titel: "Batavier", ch: save.ch, speler: true,
  haar: { id: save.ch.kapsel, kleur: HAIRCOLORS[save.ch.haarkleur] }, baard: { id: save.ch.baard },
  uitrusting: lookUitrusting(save, heelAan(save)),
});

// De opzet van raid id met de saves van de spelers (in volgorde van binnenkomst): de spelers naast
// elkaar links ("a", "a2" …), de vijanden rechts.
export function raidOpzet(id, saves, seed) {
  const R = RAIDS[id], n = saves.length, baan = R.baan;
  const strijders = [], bron = {};
  saves.forEach((save, i) => {
    const sid = SPELER_IDS[i];
    bron[sid] = spelerBron(save);
    strijders.push(maakStrijder({ id: sid, team: "a", naam: save.ch.naam, besturing: "speler", ...vechtwaarden(save, heelAan(save)), x: n - 1 - i + 1 }));
  });
  R.vijanden(n).forEach((V, i) => {
    const bid = i ? `b${i + 1}` : "b", grootte = V.grootte ?? 1;
    bron[bid] = i === 0 ? { ...V, intro: R.intro } : V;
    strijders.push(tegenStrijder(V, { id: bid, x: Math.min(baan - 3 + i, baan - grootte - (grootte > 1 ? 1 : 0)) }));
  });
  return { opzet: { baan, strijders, seed }, bron };
}

export function raidRegels(G, { id }) {
  const R = RAIDS[id];
  if (!R) throw new Error(`onbekende raid ${id}`);
  return {
    R,
    tegen: () => R.vijanden(2)[0],
    ploeg: () => ({ vijanden: R.vijanden(2) }),
    baan: () => R.baan,
    // een raid begin je niet alleen: alleen via de raid-server (worker/raid.js)
    mag: () => false,
    magMee: (save) => R.gebied === G.id && R.open(save),
    verwerk(save, uit) {
      if (!uit.gewonnen) { save.verlies++; return { eerste: false, goud: 0 }; }
      const eerste = !heeftVlag(save, raidVlag(id)), goud = eerste ? R.beloning.goud : Math.round(R.beloning.goud / 2);
      if (eerste) zetVlag(save, raidVlag(id));
      save.goud += goud; save.winst++;
      return { eerste, goud };
    },
  };
}
