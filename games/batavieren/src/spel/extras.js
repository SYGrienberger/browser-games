// Een extra bij de smid: op Lv 4 en op Lv 6 kies je voor een wapen, schild of stuk pantser één van drie extra's, gratis en voorgoed. Zo wordt jouw
// zwaard anders dan dat van een ander. Puur. De handeling "extra" staat in smeden.js, de keuze in beeld in winkel/smeedkaart.js.
//   x.extra = [id, id]     wat je koos: eerst voor Lv 4, dan voor Lv 6
// Een extra is een id met { naam, icoon, tekst(T), pas(w, T) }: pas verandert de waarden van het ding (inventaris.js: waarden),
// T is het gebied (1 tot 10) waar het vandaan komt. mod() legt er een eigenschap uit spel/mods.js op, doet() een aanpassing
// (kenmerken.js). Alles telt op of vermenigvuldigt, dus dezelfde extra op meer stukken klopt ook. Na een wijziging: npm run balans (hoofdstuk 9).
import { ITEM } from "../data/items.js";
import { nrVan } from "./achterstand.js";

const VANAF = [3, 5];                           // op welk niveau je mag kiezen (niveau 3 = Lv 4)
const r2 = (v) => Math.round(v * 100) / 100;
const mod = (id, kracht) => (w, T) => w.mods.push({ id, kracht: typeof kracht === "function" ? kracht(T) : kracht, extra: true });
const doet = (a) => (w) => w.aanpassingen.push({ ...a, extra: true });
const harder = (w) => { w.wapen.schade = w.wapen.schade.map((v) => Math.max(v + 1, Math.round(v * 1.06))); };
const kritiek = (n) => (w) => { w.wapen.krit = r2(w.wapen.krit + n); };
const kaats = (T) => 1 + Math.round(T / 3);

export const EXTRAS = {
  // ---- wapens
  geslepen: { naam: "Geslepen", icoon: "zwaard", tekst: () => "6% meer schade", pas: harder },
  spits: { naam: "Fijne punt", icoon: "ster", tekst: () => "6% meer kans op kritiek", pas: kritiek(0.06) },
  licht: { naam: "In balans", icoon: "voet", tekst: () => "aanvallen kost 10% minder uithouding", pas: doet({ kenmerk: "aanval", kost: 0.9 }) },
  genade: { naam: "Genadeslag", icoon: "bliksem", tekst: () => "15% meer schade tegen wie bijna neergaat", pas: mod("beul", 15) },
  breker: { naam: "Pantserbreker", icoon: "hamer", tekst: () => "sloopt pantser 40% sneller", pas: (w) => { w.wapen.breek = r2(w.wapen.breek * 1.4); } },
  dief: { naam: "Levensdief", icoon: "hart", tekst: () => "je krijgt 2% van je schade terug als leven", pas: mod("levensdief", 2) },
  // ---- afstandswapens
  koker: { naam: "Grote koker", icoon: "afstand", tekst: () => "2 schoten meer per gevecht", pas: (w) => { w.wapen.munitie += 2; } },
  vizier: { naam: "Vaste hand", icoon: "ster", tekst: () => "4% vaker raak", pas: (w) => { w.wapen.kans = r2((w.wapen.kans ?? 0) + 0.04); } },
  haken: { naam: "Weerhaken", icoon: "speer", tekst: () => "elke treffer kost hem 3 uithouding", pas: mod("onderstroom", 3) },
  // ---- schilden
  dik: { naam: "Dikke rand", icoon: "schild", tekst: () => "houdt 5% meer schade tegen", pas: (w) => { w.blok = r2(Math.max(0.05, w.blok - 0.05)); } },
  stekels: { naam: "Stekels", icoon: "ster", tekst: (T) => `wie op je schild slaat, verliest ${kaats(T)} leven`, pas: mod("kaatser", kaats) },
  pracht: { naam: "Pronkschild", icoon: "volk", tekst: () => "3 charisma erbij", pas: (w) => { w.bonus.charisma = (w.bonus.charisma ?? 0) + 3; } },
  // ---- pantser
  hard: { naam: "Gehard", icoon: "pantser", tekst: () => "vangt 5% meer op", pas: (w) => { for (const k in w.pantser.weer) w.pantser.weer[k] = r2(w.pantser.weer[k] * 1.05); } },
  dubbel: { naam: "Dubbele laag", icoon: "schild", tekst: () => "12% steviger", pas: (w) => { if (w.pantser.houdt) w.pantser.houdt = Math.round(w.pantser.houdt * 1.12); } },
  soepel: { naam: "Soepel", icoon: "voet", tekst: () => "5% meer uithouding", pas: doet({ stat: "sta", maal: 1.05 }) },
  verband: { naam: "Verband", icoon: "potje", tekst: () => "onder de helft van je leven: één keer 3% terug", pas: mod("verband", 3) },
  // ---- schilden en pantser
  leven: { naam: "Gevoerd", icoon: "hart", tekst: () => "2% meer leven", pas: doet({ stat: "hp", maal: 1.02 }) },
  slijtvast: { naam: "Slijtvast", icoon: "hamer", tekst: () => "pantser slijt 5% minder", pas: doet({ stat: "slijt", maal: 0.95 }) },
};
// per soort ding: waar je op Lv 4 uit kiest, en op Lv 6
const KEUS = {
  wapen: [["geslepen", "spits", "licht"], ["genade", "breker", "dief"]],
  afstand: [["geslepen", "koker", "vizier"], ["genade", "haken", "spits"]],
  schild: [["dik", "leven", "pracht"], ["stekels", "slijtvast", "soepel"]],
  pantser: [["hard", "dubbel", "leven"], ["verband", "slijtvast", "soepel"]],
};
const SOORT = { wapen: "wapen", afstand: "afstand", schild: "schild", helm: "pantser", pantser: "pantser", armen: "pantser", benen: "pantser" };
export const keuzesVoor = (basis) => KEUS[SOORT[ITEM[basis]?.slot]] ?? [];
const trap = (x) => nrVan(ITEM[x.basis]) ?? 1;

// Wat je nu mag kiezen: drie id's, of null. (Verbeterde je iets al vóór er extra's waren, dan mag je alsnog kiezen.)
export function openKeuze(x) {
  const n = x?.extra?.length ?? 0;
  return (x?.niveau ?? 0) >= (VANAF[n] ?? Infinity) ? keuzesVoor(x.basis)[n] ?? null : null;
}
// De extra's die op een exemplaar zitten, in woorden: [{ id, naam, icoon, tekst, lv }].
export const inWoorden = (x, id) => { const E = EXTRAS[id]; return { id, naam: E.naam, icoon: E.icoon, tekst: E.tekst(trap(x)) }; };
export const extrasVan = (x) => (x?.extra ?? []).filter((id) => EXTRAS[id]).map((id, i) => ({ ...inWoorden(x, id), lv: VANAF[i] + 1 }));
// De waarden aanpassen (inventaris.js: waarden).
export function metExtras(w, x) {
  for (const id of x.extra ?? []) EXTRAS[id]?.pas(w, trap(x));
  return w;
}
