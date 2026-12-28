// Spelmodus raid zonder beeld: hoe een raid begint (met de saves van alle spelers) en wat hij
// oplevert. De server (worker/raid.js) bouwt het gevecht en elke speler rekent zelf zijn beloning
// uit met verwerk(); de server doet hetzelfde in het grootboek.
import { RAIDS, TAFELS, DUEL } from "../raids.js";
import { heeftVlag, zetVlag } from "../../spel/vlaggen.js";
import { maakStrijder, tegenStrijder } from "../../spel/regels.js";
import { heelAan, lookUitrusting } from "../../spel/winkel.js";
import { HAIRCOLORS } from "../../spel/kleuren.js";
import { hoogsteLevel, gelijkgetrokken } from "../../spel/gelijk.js";
import { sterker } from "../missies.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist } from "../../spel/buit.js";
import { telWeekbaas } from "../../spel/prikbord.js";
import { geef } from "../../spel/inventaris.js";
import { KISTEN } from "../kisten.js";
import { GOLVEN_ID, golvenOpzet, golvenRegels } from "./samen.regels.js";

export const raidVlag = (id) => `raid:${id}`;
// De legende van een raidbaas: { basis, kans, mods }. Hij zit soms in de kist; bij de ZEKER-ste overwinning krijg je hem zo mee.
export const ZEKER = 5;
export const legendeVan = (id) => KISTEN[RAIDS[id].beloning.kist].vast[0];
export const raidZeges = (save, id) => save.raids?.[id] ?? (heeftVlag(save, raidVlag(id)) ? 1 : 0);   // won je hem voordat we telden: 1
export const SPELER_IDS = ["a", "a2", "a3", "a4"];

// Een andere speler zoals hij eruitziet (in de vorm van een tegenstander: zie lookTegen).
export const spelerBron = (save) => ({
  naam: save.ch.naam, titel: "Batavier", ch: save.ch, speler: true,
  haar: { id: save.ch.kapsel, kleur: HAIRCOLORS[save.ch.haarkleur] }, baard: { id: save.ch.baard },
  uitrusting: lookUitrusting(save, heelAan(save)),
});

// Iedereen vecht op het level van de sterkste (spel/gelijk.js). Per level dat dat boven het level van de raid zit:
// zoveel meer leven en kracht voor de vijanden. Minder dan een groep er per level bij krijgt: sterker worden loont dus altijd.
export const MEEGROEI = { hp: 0.025, kracht: 0.1 };
export function meegegroeid(R, saves) {
  const extra = Math.max(0, hoogsteLevel(saves) - R.level);
  return R.vijanden(saves.length).map((V) => sterker(V, 1 + MEEGROEI.hp * extra, Math.round(MEEGROEI.kracht * extra)));
}

// De opzet van raid id met de saves van de spelers (in volgorde van binnenkomst): de spelers naast
// elkaar links ("a", "a2" …), de vijanden rechts. Een tweegevecht: de eerste links ("a"), de
// tweede rechts ("b"), allebei bestuurd door een speler.
// run: alleen bij samen overleven (samen.regels.js: golvenOpzet).
export function raidOpzet(id, saves, seed, run = null) {
  if (id === "duel") return duelOpzet(saves, seed);
  if (id === GOLVEN_ID) return golvenOpzet(saves, seed, run);
  const R = RAIDS[id], n = saves.length, baan = R.baan;
  const strijders = [], bron = {}, gelijk = gelijkgetrokken(saves);
  saves.forEach((save, i) => {
    const sid = SPELER_IDS[i];
    bron[sid] = spelerBron(save);
    // ploeg: samen vechten (SAMEN in spel/strijd.js); een vlag, want de besturing is bij elke speler anders
    strijders.push({ ...maakStrijder({ id: sid, team: "a", naam: save.ch.naam, besturing: "speler", ...gelijk[i].waarden, x: n - 1 - i + 1 }), ploeg: true });
  });
  meegegroeid(R, saves).forEach((V, i) => {
    const bid = i ? `b${i + 1}` : "b", grootte = V.grootte ?? 1;
    bron[bid] = i === 0 ? { ...V, intro: R.intro } : V;
    strijders.push(tegenStrijder(V, { id: bid, x: Math.min(baan - 3 + i, baan - grootte - (grootte > 1 ? 1 : 0)) }));
  });
  return { opzet: { baan, strijders, seed }, bron };
}

function duelOpzet([s1, s2], seed) {
  const baan = DUEL.baan, [g1, g2] = gelijkgetrokken([s1, s2]);
  const strijder = ({ save, waarden }, id, team, x) => maakStrijder({ id, team, naam: save.ch.naam, besturing: "speler", ...waarden, x });
  return {
    opzet: { baan, seed, strijders: [strijder(g1, "a", "a", 1), strijder(g2, "b", "b", baan - 2)] },
    bron: { a: spelerBron(s1), b: { ...spelerBron(s2), intro: DUEL.intro } },
  };
}
export const DUEL_IDS = ["a", "b"];

// Het tweegevecht: winnen of verliezen telt apart (save.duel), niet voor je overwinningen in het
// verhaal (anders kun je met twee codes de ranglijst opklimmen).
export function duelRegels(G) {
  return {
    R: DUEL,
    tegen: () => null, ploeg: () => ({ vijanden: [] }), baan: () => DUEL.baan,
    mag: () => false,
    magMee: (save) => DUEL.open(save),
    verwerk(save, uit) {
      save.duel ??= { w: 0, v: 0 };
      if (uit.gewonnen) { save.duel.w++; save.goud += DUEL.beloning.goud; return { goud: DUEL.beloning.goud }; }
      save.duel.v++;
      return { goud: 0 };
    },
  };
}

// De regels van iets op een raidtafel (een raid, samen overleven of het tweegevecht).
export const tafelRegels = (id) => (id === "duel" ? duelRegels({ id: DUEL.gebied }) : id === GOLVEN_ID ? golvenRegels() : raidRegels({ id: TAFELS[id].gebied }, { id }));

export function raidRegels(G, { id }) {
  const R = RAIDS[id];
  if (!R) throw new Error(`onbekende raid ${id}`);
  return {
    R,
    ...(R.bg ? { bg: () => R.bg } : {}),
    tegen: () => R.vijanden(2)[0],
    ploeg: () => ({ vijanden: R.vijanden(2) }),
    baan: () => R.baan,
    // een raid begin je niet alleen: alleen via de raid-server (worker/raid.js)
    mag: () => false,
    magMee: (save) => R.gebied === G.id && R.open(save),
    verwerk: (save, uit, nu = Date.now()) => metClan(save, () => {
      if (!uit.gewonnen) { save.verlies++; return { eerste: false, goud: 0 }; }
      const zeges = raidZeges(save, id) + 1, L = legendeVan(id);     // vóór de vlag: die telt anders mee
      const eerste = !heeftVlag(save, raidVlag(id)), goud = eerste ? R.beloning.goud : Math.round(R.beloning.goud / 2);
      if (eerste) zetVlag(save, raidVlag(id));
      save.goud += goud; save.winst++;
      save.raids = { ...save.raids, [id]: zeges };
      const item = zeges === ZEKER ? geef(save, L.basis, { zeldzaam: "legendarisch", mods: structuredClone(L.mods) }) : null;
      return { eerste, goud, zeges, item, kist: verdienKist(save, R.beloning.kist), week: telWeekbaas(save, id, R.beloning.kist, nu) };
    }),
  };
}
