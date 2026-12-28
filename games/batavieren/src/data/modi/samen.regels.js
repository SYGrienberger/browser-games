// Samen overleven zonder beeld: golf na golf met twee tot vier spelers, elk met een eigen kracht na elke golf. Iedereen
// vecht op het level van de sterkste (spel/gelijk.js), en de golven komen uit het verste gebied waar iemand is. Het
// loopt over een raidtafel (spel/raidtafel.js, spel/golftafel.js); elke gewonnen golf is meteen verdiend.
// Je record staat in save.overleven.samen.
import { REGELS, versteGebied } from "../gevechten.js";
import { GOLVEN } from "../raids.js";
import { maakTegen } from "../vrijspel.js";
import { metSpreuk } from "../vijandmoves.js";
import { maakStrijder, tegenStrijder } from "../../spel/regels.js";
import { gelijkgetrokken } from "../../spel/gelijk.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan, KIST_PER } from "../../spel/buit.js";
import { geefKrachten } from "./krachten.js";
import { GOLF_BELONING } from "./golven.js";
import { overleefStand } from "./overleven.regels.js";
import { spelerBron, SPELER_IDS } from "./raid.regels.js";

export const GOLVEN_ID = "golven";
export const samenRecord = (save) => save.overleven?.samen ?? 0;

// Hoe zwaar golf k is, keer een tegenstander uit het vrije spel: [begin, maal per golf]. Hun leven
// groeit met het aantal spelers, en per speler boven de twee nog een stuk harder (groep): samen sta je sterker. Elke vierde
// golf komt er een bij (vast: zoveel kracht per golf, want in de eerste gebieden is die nog klein; erbij: zoveel meer leven bij elkaar).
const ZWAAR = { leven: [0.75, 1.1], kracht: [0.8, 1.09], vast: 0.6, groep: 0.17, erbij: 1.25 };
const SPREUK_VANAF = 3;
const maat = ([begin, maal], k) => begin * maal ** (k - 1);
// de golven komen uit het verste gebied waar iemand van jullie is
const gebiedVan = (saves) => saves.map(versteGebied).reduce((a, b) => (b.nr > a.nr ? b : a));

export function samenVijanden(G, k, n) {
  const extra = k % 4 === 0, m = Math.ceil(n / 2) + (extra ? 1 : 0), deel = (n * (1 + ZWAAR.groep * Math.max(0, n - 2)) * (extra ? ZWAAR.erbij : 1)) / m;
  return Array.from({ length: m }, (_, i) => {
    const p = 9500 + k * 10 + i, t = maakTegen(G, (k - 1) * 2, p, `Golf ${k}`);
    t.stats = { ...t.stats, hp: Math.round(t.stats.hp * maat(ZWAAR.leven, k) * deel), kracht: Math.max(1, Math.round(t.stats.kracht * maat(ZWAAR.kracht, k) + ZWAAR.vast * (k - 1))) };
    return k >= SPREUK_VANAF ? metSpreuk(G, t, p) : t;
  });
}

// De opzet van golf k. per: van elke speler (zelfde volgorde als saves) { krachten, hp } (hp: welk deel van zijn leven hij nog heeft).
export function golvenOpzet(saves, seed, { golf, per }) {
  const G = gebiedVan(saves), n = saves.length, baan = GOLVEN.baan, strijders = [], bron = {};
  gelijkgetrokken(saves).forEach(({ waarden }, i) => {
    const id = SPELER_IDS[i], ik = { ...maakStrijder({ id, team: "a", naam: saves[i].ch.naam, besturing: "speler", ...waarden, x: n - i }), ploeg: true };
    geefKrachten(ik, per[i].krachten);
    ik.hp = Math.max(1, Math.round(ik.maxHp * per[i].hp));
    bron[id] = spelerBron(saves[i]); strijders.push(ik);
  });
  samenVijanden(G, golf, n).forEach((V, i) => { const id = i ? `b${i + 1}` : "b"; bron[id] = V; strijders.push(tegenStrijder(V, { id, x: baan - 3 + i })); });
  return { opzet: { baan, strijders, seed }, bron, gebied: G.id };
}

// uit.golf: welke golf dit was. Om de KIST_PER golven een kist uit het verste gebied waar jij zelf bent.
export function golvenRegels() {
  return {
    R: GOLVEN,
    tegen: () => null, ploeg: () => ({ vijanden: [] }), baan: () => GOLVEN.baan,
    mag: () => false,
    magMee: (save) => GOLVEN.open(save),
    verwerk: (save, uit) => metClan(save, () => {
      const S = overleefStand(save), golf = uit.golf ?? 1;
      if (!uit.gewonnen) { save.verlies++; return { golf, goud: 0 }; }
      const goud = GOLF_BELONING * golf;
      save.winst++; save.goud += goud; S.samen = Math.max(S.samen ?? 0, golf);
      return { golf, goud, kist: golf % KIST_PER === 0 ? verdienKist(save, kistVan(versteGebied(save).id)) : null };
    }),
  };
}
