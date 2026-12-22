// Wat je makkers van je vinden, van -3 tot +3. Volgt uit save.keuzes (VERHAAL.md, hoofdstuk 5); nergens los bewaard.
// De Romein kijkt naar Romeinse keuzes, de Germaan naar Germaanse, en Decimus of je eerlijk bent en niemand voor
// jou laat opdraaien. Wie 0 of hoger heeft, vecht in Vetera met je mee tegen Calvus. Puur: ook voor de server.
import { KEUZES } from "./keuzes.js";
import { MAKKERS, romein, germaan } from "./makkers.js";
import { MENSEN } from "./mensen.js";
import { makkerIn } from "./gebied/niveau.js";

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
// Je makkers in gebied nr, zo sterk als het gebied vraagt; wie je op handen draagt (+3), vecht net wat beter.
export function makkers(save, nr, wie = ["romein", "decimus", "germaan"], maal) {
  const m = meningen(save);
  return wie.map((id) => {
    const M = makkerIn(MAKKERS[{ romein: romein(save), germaan: germaan(save) }[id] ?? id], nr, maal);
    return m[id] >= 3 ? { ...M, stats: { ...M.stats, kracht: M.stats.kracht + 2 } } : M;
  });
}
// De laatste avond: Titus altijd, de rest als hij iets in je ziet, en Brinno als je hem ooit liet gaan. Komt er niemand, dan
// springen twee van je ruiters bij: zwakker, zodat je het mist.
export function bijVetera(save) {
  const m = meningen(save), T = romein(save) === "titus";
  const wie = ["romein", "decimus", "germaan"].filter((id) => (id === "romein" && T) || m[id] >= 0), uit = makkers(save, 10, wie, 0.45);
  if (save.keuzes?.brinno !== "roepen") uit.unshift(makkerIn({ ...MENSEN.brinno, titel: "Je oude strijdmakker", stats: MAKKERS.decimus.stats }, 10, 0.5));
  const ruiter = (naam) => makkerIn({ ...MENSEN.ruiter, naam, stats: MAKKERS.decimus.stats }, 10, 0.4);
  return uit.length ? uit.slice(0, 3) : [ruiter("Baudio"), ruiter("Viromar")];
}
