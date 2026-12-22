// Een strijder van het balansmodel: zijn getallen, trefkans en verwachte schade.
import { wapenVan, pantserVan, schildVan, tegen } from "./spullen.js";
import { AANVAL, AFSTAND, RITME, ZONE, KRIT } from "./getallen.js";

// Een strijder. pantser: { helm: "A", borst: "B", … } (weglaten = niks op die plek), schild: "A"/"B"/"C"/null.
// level: alle skills op dat level, tenzij skills { kracht, gezondheid, uithouding, aanval, behendigheid, dracht } iets anders zeggen.
// tactiek: zie TACTIEKEN.
export function strijder({ naam = "", level = 1, T = 1, wapen = ["zwaard", "A"], pantser = {}, schild = null, skills = {}, tactiek = "slim", staMaal = 1 } = {}) {
  const sk = { kracht: level, gezondheid: level, uithouding: level, aanval: level, behendigheid: level, dracht: level, ...skills };
  const W = wapenVan(wapen[0], wapen[1], wapen[2] ?? T);
  const stukken = Object.fromEntries(Object.entries(pantser).filter(([, v]) => v).map(([plek, v]) => [plek, pantserVan(plek, v, T, { dracht: sk.dracht })]));
  const sch = schild && !W.tweehandig ? schildVan(schild, T, { dracht: sk.dracht }) : null;
  const gewicht = W.gewicht + Object.values(stukken).reduce((t, p) => t + p.gewicht, 0) + (sch?.gewicht ?? 0);
  const kans = W.kans + Object.values(stukken).reduce((t, p) => t + p.kans, 0) + (sch?.kans ?? 0);
  const hp = 60 * (1 + 0.04 * (sk.gezondheid - 1));
  const sta = 60 * (1 + 0.01 * (sk.uithouding - 1)) * staMaal;
  return { naam: naam || `${W.naam} ${wapen[1]}`, level, T, sk, W, stukken, schild: sch, gewicht, kans, hp, maxHp: hp, sta, maxSta: sta,
    krachtMaal: 1 + 0.008 * (sk.kracht - 1), kostMaal: 1 + 0.01 * (level - 1), tactiek };
}
// Kosten groeien mee met je level (zoals je uithouding bij een gemiddelde speler): wie Uithouding hoger
// traint dan de rest, houdt het langer vol.
export const kost = (ik, soort) => AANVAL[soort].kost * (1 + ik.gewicht) * (ik.kostMaal ?? 1);
export const renKost = (ik) => AFSTAND.renKost * (ik.kostMaal ?? 1);

// Dezelfde aanval voor de derde keer achter elkaar: de ander ziet hem aankomen (−8% per keer, max −24%).
export const voorspelbaar = (ik, soort) => (ik.vorige === soort && ik.zelfde >= 2 ? Math.min(RITME.maxVoorspelbaar, RITME.voorspelbaar * (ik.zelfde - 1)) : 0);
// trefkans van ik op hij met deze aanval (zone null = niet gemikt)
export function trefkans(ik, hij, soort, zone, d = 1) {
  let k = AANVAL[soort].kans + 0.0025 * (ik.sk.aanval - hij.sk.behendigheid) + ik.kans + (zone ? ZONE[zone].mik : 0)
    + RITME.woede * ik.woede + (ik.vorige && ik.vorige !== soort ? RITME.wissel : 0) - voorspelbaar(ik, soort) + (hij.open ? RITME.open : 0) - (hij.verdedigt ? RITME.verdedigt : 0);
  if (ik.W.afstand && !hij.W.afstand && d <= hij.W.bereik) k += AFSTAND.dichtbij;   // de ander staat er bovenop
  return Math.min(0.95, Math.max(0.1, k));
}
// verwachte schade van één klap (zonder toeval), om tactieken te laten kiezen en tabellen te maken
export function verwacht(ik, hij, soort, zone, d = 1, combo = false) {
  const k = trefkans(ik, hij, soort, zone, d);
  const A = AANVAL[soort], maal = combo ? Math.max(A.maal, AANVAL.zwaar.maal) : A.maal;
  const zones = zone ? [[zone, 1]] : Object.entries(ZONE).map(([z, Z]) => [z, Z.kans]);
  let s = 0;
  for (const [z, p] of zones) {
    const st = hij.stukken[ZONE[z].stuk];
    const ruw = ik.W.schade * ik.krachtMaal * maal * ZONE[z].maal * (hij.open ? RITME.openMaal : 1) * (1 + (KRIT - 1) * (ik.W.krit + RITME.woedeKrit * ik.woede));
    s += p * ruw * (1 - tegen(st && st.over > 0 ? st : null, ik.W)) * (1 - 0.25 * 0.5 + 0.2 * 0.3); // gemiddelde graad
  }
  const blok = hij.verdedigt && hij.schild?.over > 0 ? hij.schild.blok : 0;
  return k * s * (1 - blok);
}
