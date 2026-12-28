// Buit loten: welk ding, hoe zeldzaam en welke betoveringen. Puur: rnd geeft 0 ≤ x < 1. De server geeft er
// echt toeval aan (nooit de seed van het gevecht: die kent de speler al, dan kiest hij zijn buit uit).
import { ITEMS, ITEM } from "../data/items.js";
import { KISTEN } from "../data/kisten.js";
import { MODS } from "./mods.js";
import { ZELDZAAM, geef, isLeeg } from "./inventaris.js";

export const MAX_KISTEN = 50;       // zoveel dichte kisten bewaar je; meer krijg je er niet bij

// Eén uit een lijst, naar gewicht.
export function kies(lijst, gewicht, rnd) {
  let r = rnd() * lijst.reduce((t, x) => t + gewicht(x), 0);
  for (const x of lijst) if ((r -= gewicht(x)) < 0) return x;
  return lijst.at(-1);
}
// n verschillende betoveringen die op dit slot passen (MODS: op, gewicht, rol).
export function lootMods(slot, n, rnd) {
  const uit = [];
  for (let i = 0; i < n; i++) {
    const kan = Object.entries(MODS).filter(([id, M]) => M.op?.includes(slot) && !uit.some((m) => m.id === id));
    if (!kan.length) break;
    const [id, M] = kies(kan, ([, M]) => M.gewicht ?? 1, rnd);
    uit.push({ id, ...M.rol?.(rnd) });
  }
  return uit;
}
// Waar een kist uit put. Unieke items horen er niet in: daarvan is er één in de wereld (worker: claim).
export const inKist = (K) => ITEMS.filter((it) => !isLeeg(it.id) && !it.uniek && it.prijs > 0 && K.uit(it));

// De epische stukken die in een kist kunnen zitten: die van zijn gebied.
export const epischIn = (K) => ITEMS.filter((it) => it.zeldzaam === "episch" && it.vondst === K.streek);

// Wat er in een kist zit: { basis, zeldzaam, mods }. heb(basis): heb je dat al? Dan geen tweede, zolang er nog iets
// nieuws is. pech: hoeveel van deze kisten je al opende zonder iets episch; na K.zeker keer is het raak.
export function loot(kist, rnd, heb = () => false, pech = 0) {
  const K = KISTEN[kist];
  for (const V of K.vast ?? []) if (rnd() < V.kans && !heb(V.basis)) {
    const z = ITEM[V.basis].zeldzaam;
    return { basis: V.basis, zeldzaam: z, mods: structuredClone(V.mods ?? ITEM[V.basis].mods) ?? lootMods(ITEM[V.basis].slot, ZELDZAAM[z].mods, rnd) };
  }
  const zeldzaam = pech >= K.zeker - 1 ? "episch" : kies(Object.keys(K.kans), (z) => K.kans[z], rnd);
  return vondst(zeldzaam, inKist(K), epischIn(K), rnd, heb);
}
// Eén ding van deze zeldzaamheid: episch uit de vaste stukken (eerst wat je nog niet hebt), anders iets gewoons met betoveringen.
export function vondst(zeldzaam, gewoon, episch, rnd, heb = () => false) {
  if (zeldzaam === "episch") {
    const nieuw = episch.filter((it) => !heb(it.id)), it = kies(nieuw.length ? nieuw : episch, () => 1, rnd);
    return { basis: it.id, zeldzaam, mods: structuredClone(it.mods) };
  }
  const it = kies(gewoon, () => 1, rnd);
  return { basis: it.id, zeldzaam, mods: lootMods(it.slot, ZELDZAAM[zeldzaam].mods, rnd) };
}

export function geefKist(save, id) {
  save.kisten ??= [];
  if (!KISTEN[id] || save.kisten.length >= MAX_KISTEN) return false;
  save.kisten.push(id); return true;
}
// ---- kisten verdienen met vechten. Welke gevechten een kist geven, staat vast (geen toeval): spel en server
// rekenen het allebei uit in de verwerk-functies (data/gebied/beloning.js en data/modi/*.regels.js).
export const KIST_PER = 5;          // elke zoveelste vrije overwinning en elke zoveelste golf
export const kistVan = (gebied) => Object.keys(KISTEN).find((id) => KISTEN[id].gebied === gebied) ?? null;
// Geeft de kist id en zegt wat er in beeld moet: { id, vol } (vol: je hebt er al MAX_KISTEN), of null.
export const verdienKist = (save, id) => (KISTEN[id] ? { id, vol: !geefKist(save, id) } : null);

// De kist gaat open: hij verdwijnt en het ding zit in je tas. Geeft het exemplaar.
export function openKist(save, id, rnd) {
  save.kisten.splice(save.kisten.indexOf(id), 1);
  save.pech ??= {};
  const { basis, zeldzaam, mods } = loot(id, rnd, (b) => save.inventaris.some((x) => x.basis === b), save.pech[id] ?? 0);
  save.pech[id] = zeldzaam === "episch" ? 0 : (save.pech[id] ?? 0) + 1;
  return geef(save, basis, { zeldzaam, ...(mods.length ? { mods } : {}) });
}
