// Nieuw spel+: na Vetera begin je het verhaal opnieuw, met alles wat je hebt. Iedereen uit het verhaal is dan zo sterk als in
// het laatste gebied, en elke ronde nog iets sterker. Puur: het spel en de server rekenen hetzelfde.
//   save.ronde   hoe vaak je opnieuw begon (0: je eerste keer)
// Raids, tweegevechten, overleven, de clanoorlog en de stropop veranderen niet: die hangen niet aan het verhaal.
import { REGELS } from "./gevechten.js";
import { verdienKist, kistVan } from "../spel/buit.js";

export const ERBIJ = { hp: 0.15, kracht: 4, beh: 2 };        // per ronde na de eerste: × leven, + kracht, + behendigheid
const LAATSTE = "vetera", SCHAALT = ["missie", "makker", "hinderlaag"];
export const rondeVan = (save) => save?.ronde ?? 0;
export const inRonde = (save, n) => rondeVan(save) > 0 && (n === "vrij" || Number.isInteger(n) || SCHAALT.includes(n?.modus));

// Een strijder uit een gebied, zoals hij in deze ronde is (ook je bondgenoten: die houden je anders niet bij).
export function voorRonde(save, gebied, n, T) {
  if (!T?.stats || !inRonde(save, n)) return T;
  const van = REGELS[gebied].vrij.niveau, naar = REGELS[LAATSTE].vrij.niveau, r = rondeVan(save) - 1, erbij = (k) => naar[k] - van[k];
  const S = T.stats;
  return { ...T, stats: { ...S, hp: Math.round((S.hp * naar.hp * (1 + ERBIJ.hp * r)) / van.hp), sta: S.sta + erbij("sta"), kracht: S.kracht + erbij("kracht") + ERBIJ.kracht * r,
    beh: S.beh + erbij("beh") + ERBIJ.beh * r, pantser: S.pantser + erbij("pantser") } };
}
export const voorRondePloeg = (save, gebied, n, P) => (P && inRonde(save, n) ? Object.fromEntries(Object.entries(P).map(([k, l]) => [k, Array.isArray(l) ? l.map((T) => voorRonde(save, gebied, n, T)) : l])) : P);

// Wat je er in een latere ronde bij krijgt als je wint: het verschil met het laatste gebied, en van een baas ook een kist daarvandaan.
export function rondeGoud(save, gebied, n) { return inRonde(save, n) ? Math.max(0, REGELS[LAATSTE].vrij.beloning - REGELS[gebied].vrij.beloning) : 0; }
const isBaas = (save, gebied, n) => gebied !== LAATSTE && n === REGELS[gebied].stand(save) && !!REGELS[gebied].tegen(save, n).baas;
export const rondeKist = (save, gebied, n) => inRonde(save, n) && isBaas(save, gebied, n);
// Na een gevecht, vóór verwerk (spel/tellers.js). Geeft { goud, kist } of null.
export function rondeLoon(save, gebied, n, uit) {
  if (!uit.gewonnen || !inRonde(save, n)) return null;
  const goud = rondeGoud(save, gebied, n), kist = rondeKist(save, gebied, n) ? verdienKist(save, kistVan(LAATSTE)) : null;
  save.goud += goud;
  return { goud, kist };
}
