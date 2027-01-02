// Je spullen laten verbeteren bij de smid (wapens, schilden, pantser) en de kleermaakster (kleren, sieraden): de
// handelingen "verbeter" en "extra", en wat het scherm erover wil weten. Wat een stap doet en kost: niveau.js.
import { ITEM } from "../data/items.js";
import { Nee } from "./nee.js";
import { MAX_NIVEAU, stapPrijs } from "./niveau.js";
import { isLeeg } from "./inventaris.js";
import { openKeuze } from "./extras.js";

const nee = (tekst) => { throw new Nee(tekst); };
const BIJ = { kleermaker: ["boven", "onder", "schoenen", "mantel", "sieraad"] };
// welke winkel dit ding verbetert
export const winkelVoor = (x) => (BIJ.kleermaker.includes(ITEM[x.basis]?.slot) ? "kleermaker" : "smid");
export const teVerbeteren = (x) => !!ITEM[x?.basis] && !isLeeg(x.basis);
// wat de volgende stap kost (null: beter kan niet)
export const prijsVoor = (x) => stapPrijs(ITEM[x.basis], x.niveau ?? 0);
// Hoe je die stap betaalt: tot de helft met schroot (slopen.js) als je dat hebt, de rest met goud.
const MET_SCHROOT = 0.5;
export function betaling(save, x) {
  const prijs = prijsVoor(x); if (prijs == null) return null;
  const schroot = Math.min(save.schroot ?? 0, Math.floor(prijs * MET_SCHROOT));
  return { prijs, schroot, goud: prijs - schroot };
}
export const eenBeter = (x) => ({ ...x, niveau: Math.min(MAX_NIVEAU, (x.niveau ?? 0) + 1) });

// isOpen(save, gebied): mag je in dat gebied komen (handelingen.js)
export const smeedHandelingen = (isOpen) => ({
  // { uid, gebied }: één stap beter
  verbeter(save, { uid, gebied }) {
    if (!isOpen(save, gebied)) nee("Daar kun je nog niet komen.");
    const x = save.inventaris.find((i) => i.uid === uid); if (!x) nee("Dat heb je niet.");
    if (!teVerbeteren(x)) nee("Daar valt niets aan te verbeteren.");
    const B = betaling(save, x);
    if (!B) nee("Beter dan dit wordt het niet.");
    if (save.goud < B.goud) nee("Te duur.");
    save.goud -= B.goud; save.schroot -= B.schroot; x.niveau = (x.niveau ?? 0) + 1;
    return { ...B, niveau: x.niveau };
  },
  // { uid, extra }: een extra kiezen, op Lv 4 en op Lv 6 (extras.js). Gratis, en voorgoed.
  extra(save, { uid, extra }) {
    const x = save.inventaris.find((i) => i.uid === uid); if (!x) nee("Dat heb je niet.");
    const keus = openKeuze(x); if (!keus) nee("Hier valt nu niets te kiezen.");
    if (!keus.includes(extra)) nee("Die extra past hier niet op.");
    x.extra = [...(x.extra ?? []), extra];
    return { extra };
  },
});
