// Je spullen laten verbeteren bij de smid (wapens, schilden, pantser) en de kleermaakster (kleren, sieraden): de
// handeling "verbeter", en wat het scherm erover wil weten. Wat een stap doet en kost: niveau.js.
import { ITEM } from "../data/items.js";
import { Nee } from "./nee.js";
import { MAX_NIVEAU, stapPrijs } from "./niveau.js";
import { isLeeg } from "./inventaris.js";

const nee = (tekst) => { throw new Nee(tekst); };
const BIJ = { kleermaker: ["boven", "onder", "schoenen", "mantel", "sieraad"] };
// welke winkel dit ding verbetert
export const winkelVoor = (x) => (BIJ.kleermaker.includes(ITEM[x.basis]?.slot) ? "kleermaker" : "smid");
export const teVerbeteren = (x) => !!ITEM[x?.basis] && !isLeeg(x.basis);
// wat de volgende stap kost (null: beter kan niet)
export const prijsVoor = (x) => stapPrijs(ITEM[x.basis], x.niveau ?? 0);
export const eenBeter = (x) => ({ ...x, niveau: Math.min(MAX_NIVEAU, (x.niveau ?? 0) + 1) });

// isOpen(save, gebied): mag je in dat gebied komen (handelingen.js)
export const smeedHandelingen = (isOpen) => ({
  // { uid, gebied }: één stap beter
  verbeter(save, { uid, gebied }) {
    if (!isOpen(save, gebied)) nee("Daar kun je nog niet komen.");
    const x = save.inventaris.find((i) => i.uid === uid); if (!x) nee("Dat heb je niet.");
    if (!teVerbeteren(x)) nee("Daar valt niets aan te verbeteren.");
    const prijs = prijsVoor(x);
    if (prijs == null) nee("Beter dan dit wordt het niet.");
    if (save.goud < prijs) nee("Te duur.");
    save.goud -= prijs; x.niveau = (x.niveau ?? 0) + 1;
    return { prijs, niveau: x.niveau };
  },
});
