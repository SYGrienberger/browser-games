// Oud spul schiet tekort. Wapens, schilden en pantser uit een eerder gebied dan waar je vecht, tellen maar voor een deel
// mee: hoe verder je doorloopt zonder iets nieuws, hoe harder het gaat. Verbeteren bij de smid en bijzonder spul houden
// het langer bij. Alleen op je tocht (blijvend in tocht.js): niet in een raid, een tweegevecht of bij de stropop.
//   achterstand = gebied waar je vecht − gebied van het ding − niveau × PER_NIVEAU − BIJ (episch, legendarisch)
//   het telt voor 1 − STAP × achterstand ^ KROMME (nooit onder MIN)
// Je bonussen (leven, uithouding), je sets en je betoveringen blijven altijd heel. Na een wijziging: npm run balans.
import { TRAP } from "../data/spullen.js";
import { GROEI, MAX_BESCHERMING, BESCHERMING_PER_TIER, MAX_BLOK, BLOK_PER_TIER, pantserLeven } from "./balans/getallen.js";

export const OUD = { STAP: 0.09, KROMME: 1.5, MIN: 0.4, PER_NIVEAU: 0.1, BIJ: { episch: 0.25, legendarisch: 0.75, uniek: 0.75 } };
const NR = Object.fromEntries(TRAP.map((t, i) => [t.id, i + 1]));
export const gebiedNr = (id) => NR[id] ?? null;
// Uit welk gebied (1 tot 10) een ding komt: het laatste waar je het krijgt (tier: van een legende achter een missie of raid).
export const nrVan = (it) => it.tier ?? NR[it.vondst] ?? (Math.max(0, ...(it.waar ?? []).map((g) => NR[g] ?? 0)) || null);

// Voor hoeveel een exemplaar x van item it nog meetelt in gebied nr (1 = helemaal).
export function teltVoor(x, it, nr) {
  const van = nr && nrVan(it); if (!van) return 1;
  const d = nr - van - (x.niveau ?? 0) * OUD.PER_NIVEAU - (OUD.BIJ[x.zeldzaam ?? it.zeldzaam] ?? 0);
  return d <= 0 ? 1 : Math.max(OUD.MIN, 1 - OUD.STAP * d ** OUD.KROMME);
}
const r2 = (x) => Math.round(x * 100) / 100;
// Heeft dit ding iets dat veroudert? (kleding en sieraden niet)
export const veroudert = (w) => !!w && (!!w.wapen || w.blok != null || !!w.pantser?.houdt);
// De waarden (inventaris.js: waarden) zoals ze in dat gebied nog zijn. Past w aan.
export function verouder(w, deel) {
  if (deel >= 1) return w;
  if (w.wapen) w.wapen.schade = w.wapen.schade.map((v) => Math.max(1, Math.round(v * deel)));
  if (w.blok != null) w.blok = r2(1 - (1 - w.blok) * deel);
  if (w.pantser?.houdt) {
    for (const k in w.pantser.weer) w.pantser.weer[k] = r2(w.pantser.weer[k] * deel);
    w.pantser.houdt = Math.max(1, Math.round(w.pantser.houdt * deel));
  }
  return w;
}

// Het omgekeerde, voor samen vechten op één niveau (gelijk.js): de waarden alsof een ding uit gebied `van` er `erbij` gebieden
// later vandaan komt. Dezelfde groei per gebied als het balansmodel. Past w aan.
const LEVEN = { pantser: 1, schild: 1, helm: 0.75, armen: 0.4, benen: 0.4 };
export function verjong(w, slot, van, erbij) {
  const maal = GROEI ** erbij, bij = (k) => Math.min(MAX_BESCHERMING, k + BESCHERMING_PER_TIER * erbij);
  if (w.wapen) w.wapen.schade = w.wapen.schade.map((v) => Math.round(v * maal));
  if (w.blok != null) w.blok = r2(Math.min(w.blok, Math.max(1 - MAX_BLOK, w.blok - BLOK_PER_TIER * erbij)));
  if (w.pantser?.houdt) {
    for (const k of ["snij", "doorboor", "stomp"]) if (w.pantser.weer[k]) w.pantser.weer[k] = r2(Math.max(w.pantser.weer[k], bij(w.pantser.weer[k])));
    w.pantser.houdt = Math.round(w.pantser.houdt * maal);
  }
  // leven: in verhouding (zo blijft verbeterd pantser beter); wat nog geen leven gaf (de eerste gebieden), krijgt het verschil
  const deel = LEVEN[slot], hp = w.bonus.hp ?? 0;
  if (deel) w.bonus.hp = Math.max(Math.round((hp * pantserLeven(van + erbij)) / pantserLeven(van)), hp + pantserLeven(van + erbij, deel) - pantserLeven(van, deel));
  return w;
}
