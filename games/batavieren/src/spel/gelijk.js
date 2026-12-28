// Samen op één niveau: in een raid of tweegevecht vecht iedereen alsof hij zo ver is als de sterkste, alleen voor dat
// gevecht. Wie lager zit, krijgt er punten bij (verdeeld zoals hij zelf verdeelt) en zijn wapen, pantser en schild tellen
// alsof ze uit een later gebied komen. Wat je zelf deed, blijft tellen: hoe goed je spul is, hoe ver verbeterd, hoe het
// betoverd is en welke moves je hebt. De save zelf verandert niet. Puur: de server rekent het uit (modi/raid.regels.js).
import { levelNu, XP_VOOR, STAT_IDS, MAX_PUNTEN, puntenIn } from "./level.js";
import { itemVan, exemplaar, waarden } from "./inventaris.js";
import { nrVan, veroudert } from "./achterstand.js";
import { vechtwaarden, heelAan } from "./winkel.js";

export const hoogsteLevel = (saves) => Math.max(...saves.map(levelNu));

// n punten erbij: steeds bij de stat die het verst achterloopt op je eigen verdeling (nog niets verdeeld: overal even veel).
export function puntenErbij(save, n) {
  const p = Object.fromEntries(STAT_IDS.map((id) => [id, puntenIn(save, id)])), eigen = { ...p };
  for (; n > 0; n--) {
    const kan = STAT_IDS.filter((id) => p[id] < MAX_PUNTEN); if (!kan.length) break;
    const maat = (id) => (eigen[id] || 0.01) / (p[id] + 1);
    p[kan.reduce((a, b) => (maat(b) > maat(a) ? b : a))]++;
  }
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v));
}
// Uit welk gebied je wapen, pantser en schild gemiddeld komen (1 tot 10).
export function spulNr(save) {
  const nrs = Object.values(save.aan).map((ref) => exemplaar(save, ref)).filter((x) => veroudert(waarden(x))).map((x) => nrVan(itemVan(x)) ?? 1);
  return nrs.length ? nrs.reduce((a, b) => a + b, 0) / nrs.length : 1;
}
// Iedereen op het niveau van de sterkste: per speler { save, waarden } (waarden: zoals vechtwaarden).
export function gelijkgetrokken(saves) {
  const L = hoogsteLevel(saves), nr = Math.max(...saves.map(spulNr));
  return saves.map((s) => {
    const tekort = L - levelNu(s), save = tekort ? { ...s, ervaring: XP_VOOR[L], punten: puntenErbij(s, tekort) } : s;
    return { save, waarden: vechtwaarden(save, heelAan(save), null, nr - spulNr(s)) };
  });
}
