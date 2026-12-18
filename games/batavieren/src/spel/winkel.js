// Het kamp: wat je kunt kopen (smid en kleermaker), training, en hoe je uitrusting
// je vechtkracht bepaalt. Geen graphics hier, zodat scripts/check.js het kan testen.
import { START } from "../data/tegenstanders.js";
import { PANTSER, stuk, heel } from "./regels.js";
import { exemplaar, itemVan, waarden, heeft, vulInventaris, verfVan, LEEG, maxDuur, duurVanX } from "./inventaris.js";

export { ITEMS, ITEM, TABS, VERF } from "../data/items.js";
import { ITEMS, ITEM } from "../data/items.js";
// Wat een winkel in dit gebied laat zien: wat er te koop is, plus wat je al hebt.
export const inWinkel = (save, gebied, soort, tab) => ITEMS.filter((i) => i.winkel === soort && i.tab === tab && (i.waar.includes(gebied) || heeft(save, i.id)));

export const TRAINING = [
  { id: "kracht", naam: "Kracht", tekst: "Harder slaan", stat: "kracht", per: 1 },
  { id: "beh", naam: "Behendigheid", tekst: "Vaker raak, minder vaak geraakt", stat: "beh", per: 1 },
  { id: "hp", naam: "Gezondheid", tekst: "Meer leven", stat: "hp", per: 8 },
  { id: "sta", naam: "Uithouding", tekst: "Langer volhouden", stat: "sta", per: 8 },
  { id: "charisma", naam: "Charisma", tekst: "Het publiek sneller mee", stat: "charisma", per: 1 },
];
export const trainPrijs = (niveau) => 20 + niveau * 15;

// Een nieuwe opslag, en oudere opslag aanvullen met wat later is bijgekomen.
export function vulAan(save) {
  save.goud ??= 0; save.winst ??= 0; save.verlies ??= 0;
  vulInventaris(save);        // inventaris en aan: zie spel/inventaris.js
  save.training ??= {};
  save.gezien ??= {};         // gebied → of je de aankomst al hebt gezien
  save.winkels ??= {};        // verkoper → { kocht: of je de vorige keer iets kocht }
  return save;
}

// Wat figuur.js moet tekenen voor deze uitrusting (aan = per slot een item-id uit de catalogus,
// verf = het oude verf-object). schade(id): optioneel, 0..1 hoe gehavend (zie beschadig in figuur.js).
// Voor tegenstanders, de ranglijst en nieuwe strijders; voor je eigen spullen: lookUitrusting.
export function uitrustingLook(aan, verf, schade) {
  const look = {};
  for (const [slot, id] of Object.entries(aan)) {
    const it = ITEM[id]; if (!it) continue;
    const l = { ...it.look };
    if (it.kleur === "boven") Object.assign(l, { kleur: verf.boven, trim: verf.trim });
    if (it.kleur === "onder") l.kleur = verf.onder;
    if (it.kleur === "mantel") l.kleur = verf.mantel;
    if (it.kleur === "schild") Object.assign(l, { kleur: verf.schild, kleur2: verf.schild2, patroon: verf.patroon });
    const k = schade?.(id) ?? 0; if (k > 0) l.schade = k;
    look[slot] = l;
  }
  return look;
}
// Hoe één exemplaar eruitziet: de look uit de catalogus met zijn eigen kleuren en deuken.
// schade(ref): optioneel, hoe gehavend (standaard uit de opslag; in een gevecht uit de strijder).
export function lookExemplaar(save, x, schade = (ref) => schadeVan(save, ref)) {
  const it = itemVan(x); if (!it) return null;
  const l = { ...it.look }, v = x.verf;
  if (v) Object.assign(l, v);           // kleur, trim, kleur2, patroon: zelfde namen als in figuur.js
  const k = schade(x.uid) ?? 0; if (k > 0) l.schade = k;
  return l;
}
// Wat figuur.js tekent voor jouw uitrusting (aan = per slot een ref).
export function lookUitrusting(save, aan = heelAan(save), schade) {
  const look = {};
  for (const [slot, ref] of Object.entries(aan)) { const l = lookExemplaar(save, exemplaar(save, ref), schade); if (l) look[slot] = l; }
  return look;
}
export { verfVan };

// ---- pantser: slijt in gevechten, de smid repareert het (kleding slijt niet). ref = uid uit aan.
export const beschermtVan = (id) => PANTSER[ITEM[id]?.look.id];                  // ook kleding
export const slijt = (save, ref) => maxDuur(exemplaar(save, ref)) != null;
export const duurVan = (save, ref) => duurVanX(exemplaar(save, ref)) ?? 0;
export const schadeVan = (save, ref) => { const x = exemplaar(save, ref), m = maxDuur(x); return m ? 1 - duurVanX(x) / m : 0; };
export const kapot = (save, ref) => slijt(save, ref) && duurVan(save, ref) <= 0;
export const reparatiePrijs = (save, ref) => { const x = exemplaar(save, ref); return slijt(save, ref) ? Math.ceil(itemVan(x).prijs * 0.5 * schadeVan(save, ref)) : 0; };
export function repareer(save, ref) { const x = exemplaar(save, ref); if (x && !x.los) delete x.duur; }
// Wat je aan hebt, zonder kapot pantser (dat ben je kwijtgeraakt tot het gerepareerd is).
export function heelAan(save, aan = save.aan) {
  const a = { ...aan };
  for (const [slot, ref] of Object.entries(a)) if (kapot(save, ref)) a[slot] = LEEG[slot] ?? ref;
  return a;
}
// Na een gevecht: wat er van je pantser over is terugschrijven (stukken hebben de ref van hun exemplaar).
export function naGevecht(save, strijder, aan = save.aan) {
  for (const ref of Object.values(aan)) {
    const x = exemplaar(save, ref), m = maxDuur(x); if (m == null || x.los) continue;
    const st = strijder.stukken.find((s) => s.ref === ref);
    const over = st ? Math.round(st.duur * 10) / 10 : 0;
    if (over >= m) delete x.duur; else x.duur = Math.max(0, over);
  }
}

// Vechtwaarden: start + training + uitrusting (zie waarden() in inventaris.js voor één exemplaar).
// Geeft ook W (de wapenwaarden van jouw exemplaar) en mods voor maakStrijder.
export function vechtwaarden(save, aan = save.aan) {
  const s = { ...START.stats }, stukken = [], mods = [];
  for (const t of TRAINING) s[t.stat] += (save.training[t.id] ?? 0) * t.per;
  let W = null, blok = null;
  for (const [slot, ref] of Object.entries(aan)) {
    const x = exemplaar(save, ref), w = waarden(x); if (!w) continue;
    for (const [k, v] of Object.entries(w.bonus)) s[k] += v;
    if (slot === "wapen") W = w.wapen;
    if (slot === "schild") blok = w.blok;
    if (w.pantser) { const st = stuk(itemVan(x).look.id, duurVanX(x) ?? undefined, w.pantser, x.uid); if (heel(st)) stukken.push(st); }
    mods.push(...w.mods);
  }
  s.beh = Math.max(1, s.beh);
  const wapen = itemVan(exemplaar(save, aan.wapen))?.look.id ?? "geen";
  return { ...s, wapen, W, blok: blok ?? 0.75, stukken, mods };
}
