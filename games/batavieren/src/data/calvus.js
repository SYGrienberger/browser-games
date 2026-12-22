// Het rivaalsysteem van Colonia: Aemilius Calvus leest zijn vechters voor wat jij ooit deed, en daar worden ze sterker
// van. Elke buff heeft een naam en een reden, en staat bij de ontmoeting in beeld (schermen/ontmoeting.js). Puur.
import { meter } from "../spel/keuzes.js";

const koos = (id, optie) => (save) => save.keuzes?.[id] === optie;
// tegen: welke vechter (1 tot 3 uitdagers, 4 de baas); geeft: { kracht, beh, pantser } erbij, hp: maal leven
const BUFFS = [
  { naam: "Hij weet wie je bent", door: "Saturninus schreef op dat Brinno je naam riep.", tegen: [1, 2, 3, 4], als: () => true, geeft: { hp: 1.03 } },
  { naam: "Vriend van de vijand", door: "Je liet Brinno gaan in de Venen.", tegen: [1], als: koos("brinno", "laten"), geeft: { kracht: 2 } },
  { naam: "Dorpsverrader", door: "Je voerde het bevel uit, en Calvus vertelt het aan elke Bataaf in de stad.", tegen: [1], als: koos("bevel", "uitvoeren"), geeft: { beh: 1 } },
  { naam: "Drieënveertig gevechten", door: "Jij gaf Lucius aan.", tegen: [2], als: koos("lucius", "aangeven"), geeft: { beh: 1, kracht: 1 } },
  { naam: "Vier zwaarden", door: "Je dekte de dief in Castellum.", tegen: [3], als: koos("dief", "dekken"), geeft: { pantser: 1, kracht: 1 } },
  { naam: "Gat in het hek", door: "Je liet de dorpelingen ontsnappen.", tegen: [3], als: koos("bevel", "ontsnappen"), geeft: { beh: 1 } },
  { naam: "Meer Germaan dan Romein", door: "De senaat fluistert over je, en Calvus fluistert mee.", tegen: [1, 2, 3], als: (save) => meter(save) <= -20, geeft: { hp: 1.05 } },
  { naam: "Lieveling van Rome", door: "Zoveel eer maakt een kampioen jaloers.", tegen: [4], als: (save) => meter(save) >= 20, geeft: { hp: 1.06, kracht: 1 } },
];
export const buffsVoor = (save, wie) => BUFFS.filter((b) => b.tegen.includes(wie) && b.als(save));
const WAT = { kracht: "kracht", beh: "behendigheid", pantser: "pantser" };
export const buffTekst = (b) => Object.entries(b.geeft).map(([k, v]) => (k === "hp" ? `+${Math.round((v - 1) * 100)}% leven` : `+${v} ${WAT[k]}`)).join(", ");
// pas van een tegenstander (data/gebied/sjabloon.regels.js)
export const metBuffs = (wie) => (save, T) => {
  const buffs = buffsVoor(save, wie), stats = { ...T.stats };
  for (const { geeft } of buffs) for (const [k, v] of Object.entries(geeft)) stats[k] = k === "hp" ? Math.round(stats.hp * v) : (stats[k] ?? 0) + v;
  return { stats, buffs };
};
