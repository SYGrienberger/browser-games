// Wat je makkers van je vinden, van -3 tot +3. Volgt uit save.keuzes (VERHAAL.md, hoofdstuk 5); nergens los bewaard.
// De Romein kijkt naar Romeinse keuzes, de Germaan naar Germaanse, en Decimus of je eerlijk bent en niemand voor
// jou laat opdraaien. Puur: ook voor de server.
// Jullie band is die mening, plus wat jullie samen meemaakten: je antwoorden bij het vuur (data/gesprekken.js), een gewonnen
// potje armpje drukken (hoogstens ARM_TELT keer) en zijn eigen missies (data/verhaallijnen.js). Is die 0 of hoger, dan loopt hij met je mee en vecht hij
// in Vetera met je mee tegen Calvus.
import { KEUZES } from "./keuzes.js";
import { MAKKERS, romein, germaan } from "./makkers.js";
import { MENSEN } from "./mensen.js";
import { makkerIn } from "./gebied/niveau.js";
import { vraagVan, ONDERLING } from "./gesprekken.js";
import { LIJNEN, gedaan } from "./verhaallijnen.js";

const klem = (x) => Math.max(-3, Math.min(3, Math.round(x)));
const EERLIJK = {
  gaius: { weiger: 1, zilver: -1 }, pullo: { dragen: 1, laten: -1 }, adalbert: { weigeren: 1, gehoorzamen: -2 },
  odo: { melden: -0.5, helpen: 0.5 }, buit: { afdragen: 0.5, delen: 0.5 }, stam: { vrede: 1, ontwapenen: 0 }, calvus: { eerlijk: 1, geheim: -1 },
};
// Romeinse min Germaanse keuzes
const kant = (save) => Object.entries(save.keuzes ?? {}).reduce((n, [id, o]) => n + Math.sign(KEUZES[id]?.opties[o]?.schuif ?? 0), 0);
export function meningen(save) {
  const k = kant(save), K = save.keuzes ?? {};
  let d = Object.entries(EERLIJK).reduce((n, [id, o]) => n + (o[K[id]] ?? 0), 0);
  if (K.bevel === "ontsnappen" && K.varro !== "respect") d -= 1.5;           // hij kreeg de zweep voor jou
  return { romein: klem(k / 2), decimus: klem(d), germaan: klem(-k / 2) };
}
// ---- de band
export const PLEKKEN = ["romein", "decimus", "germaan"];
// zo vaak telt winnen met armpje drukken voor de band met één makker, in hoeveel gebieden je hem ook verslaat: vrienden word
// je door te praten en door samen op pad te gaan
export const ARM_TELT = 2;
export const armTelt = (save, id) => Math.min(ARM_TELT, Object.entries(save.band?.arm ?? {}).filter(([s, P]) => P.won && s.split(":")[1] === id).length);
export const makkerOp = (save, plek) => (plek === "romein" ? romein(save) : plek === "germaan" ? germaan(save) : "decimus");
export const plekVan = (save, id) => PLEKKEN.find((p) => makkerOp(save, p) === id) ?? null;
// per plek, van -3 tot ver boven de 9 (STAPPEN)
export function banden(save) {
  const uit = meningen(save), B = save.band;
  if (!B) return uit;
  const erbij = (plek) => { if (plek) uit[plek]++; };
  for (const [sleutel, optie] of Object.entries(B.praat)) {
    const [gebied, id] = sleutel.split(":"), wie = vraagVan(id, gebied)?.opties[optie]?.wie;
    erbij(wie === "hij" ? plekVan(save, id) : wie);
  }
  for (const { id, optie } of Object.values(B.samen)) erbij(plekVan(save, ONDERLING[id]?.wie[optie === "a" ? 0 : 1]));
  for (const plek of PLEKKEN) uit[plek] += armTelt(save, makkerOp(save, plek)) + gedaan(save, makkerOp(save, plek));
  return uit;
}
export const bandMet = (save, id) => banden(save)[plekVan(save, id)] ?? -3;
// Wie er met je meeloopt: { id, naam }, of null (niemand, hij is boos, of hij vecht zelf al mee).
export function hulpVan(save, ploeg = {}) {
  const plek = save.band?.mee; if (!plek || banden(save)[plek] < 0) return null;
  const id = makkerOp(save, plek), { naam } = MAKKERS[id];
  return (ploeg.bondgenoten ?? []).some((b) => b.naam === naam) || (ploeg.vijanden ?? []).some((b) => b.naam === naam) ? null : { id, naam };
}
export const STAPPEN = [[-3, "Hij zegt niets meer"], [-2, "Hij twijfelt aan je"], [0, "Jullie kennen elkaar"], [3, "Hij vertrouwt je"], [6, "Een goede vriend"], [9, "Als een broer"]];
export const bandNaam = (n) => STAPPEN.findLast(([v]) => n >= v)?.[1] ?? STAPPEN[0][1];

// Je makkers in gebied nr, zo sterk als het gebied vraagt; wie je op handen draagt (+3), vecht net wat beter.
export function makkers(save, nr, wie = PLEKKEN, maal) {
  const m = banden(save);
  return wie.map((id) => {
    const M = makkerIn(MAKKERS[makkerOp(save, id)], nr, maal);
    return m[id] >= 3 ? { ...M, stats: { ...M.stats, kracht: M.stats.kracht + 2 } } : M;
  });
}
// De laatste avond: Titus altijd, de rest als hij iets in je ziet, en Brinno als je hem ooit liet gaan. Komt er niemand, dan
// springen twee van je ruiters bij: zwakker, zodat je het mist.
export function bijVetera(save) {
  const m = banden(save), T = romein(save) === "titus";
  const wie = PLEKKEN.filter((id) => (id === "romein" && T) || m[id] >= 0), uit = makkers(save, 10, wie, 0.45);
  if (save.keuzes?.brinno !== "roepen") uit.unshift(makkerIn({ ...MENSEN.brinno, titel: "Je oude strijdmakker", stats: MAKKERS.decimus.stats }, 10, 0.5));
  const ruiter = (naam) => makkerIn({ ...MENSEN.ruiter, naam, stats: MAKKERS.decimus.stats }, 10, 0.4);
  return uit.length ? uit.slice(0, 3) : [ruiter("Baudio"), ruiter("Viromar")];
}
