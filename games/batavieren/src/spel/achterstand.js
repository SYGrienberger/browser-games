// Oud spul schiet tekort. Wapens, schilden en pantser uit een eerder gebied dan waar je vecht, tellen maar voor een deel
// mee: hoe verder je doorloopt zonder iets nieuws, hoe harder het gaat. Verbeteren bij de smid en bijzonder spul houden
// het langer bij. Alleen op je tocht (blijvend in tocht.js): niet in een raid, een tweegevecht of bij de stropop.
//   achterstand = gebied waar je vecht − gebied van het ding − niveau × PER_NIVEAU − BIJ (episch, legendarisch)
//   het telt voor 1 − STAP × achterstand ^ KROMME (nooit onder MIN)
// Je bonussen (leven, uithouding), je sets en je betoveringen blijven altijd heel. Na een wijziging: npm run balans.
import { TRAP } from "../data/spullen.js";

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
