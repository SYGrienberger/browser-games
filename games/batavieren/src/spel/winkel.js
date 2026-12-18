// Het kamp: wat je kunt kopen (smid en kleermaker), en hoe je uitrusting en skills je
// vechtkracht bepalen. Geen graphics hier, zodat scripts/check.js het kan testen.
import { START } from "../data/tegenstanders.js";
import { PANTSER, WAPENS, stuk, heel, vaardighedenVan } from "./regels.js";
import { vulMoves, gekozenMoves, setAanpassingen } from "./moves.js";
import { bouwAanpassingen } from "./kenmerken.js";
import { skillAanpassingen, vanTraining, migreerXp } from "./skills.js";
import { exemplaar, itemVan, waarden, heeft, vulInventaris, verfVan, LEEG, maxDuur, duurVanX } from "./inventaris.js";

export { ITEMS, ITEM, TABS, VERF } from "../data/items.js";
import { ITEMS, ITEM } from "../data/items.js";
// Wat een winkel in dit gebied laat zien: wat er te koop is, plus wat je al hebt.
export const inWinkel = (save, gebied, soort, tab) => ITEMS.filter((i) => i.winkel === soort && i.tab === tab && (i.waar.includes(gebied) || heeft(save, i.id)));


// Een nieuwe opslag, en oudere opslag aanvullen met wat later is bijgekomen.
export function vulAan(save) {
  save.goud ??= 0; save.winst ??= 0; save.verlies ??= 0;
  vulInventaris(save);        // inventaris en aan: zie spel/inventaris.js
  migreerXp(save);            // xp van de oude kromme (tot 99) naar de nieuwe (tot 100, spel/skills.js)
  vanTraining(save);          // de oude training (met geld) wordt xp
  save.xp ??= { _v: 2 };
  vulMoves(save);             // geleerde en gekozen moves (spel/moves.js)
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

// Vechtwaarden: start + skills + uitrusting (zie waarden() in inventaris.js voor één exemplaar).
// Alles wat je sterker maakt, is een aanpassing (spel/kenmerken.js): de bonussen van items, hun
// aanpassingen per kenmerk en wat je skill-levels opleveren. Geeft ook W (de wapenwaarden van
// jouw exemplaar), mods en aanp (per kenmerk: kost, schade, kans) voor maakStrijder.
export function vechtwaarden(save, aan = save.aan) {
  const s = { ...START.stats, blok: 0, slijt: 1 }, stukken = [], mods = [], lijst = [...skillAanpassingen(save), ...setAanpassingen(save)];
  const c = { aan: {}, zwaar: 0, wapenCat: "vuist" };
  let W = null, blok = null;
  for (const [slot, ref] of Object.entries(aan)) {
    const x = exemplaar(save, ref), w = waarden(x); if (!w) continue;
    const it = itemVan(x);
    c.aan[slot] = it.id; if (it.zwaar) c.zwaar++;
    for (const [k, v] of Object.entries(w.bonus)) lijst.push({ stat: k, plus: v });
    lijst.push(...w.aanpassingen);
    if (slot === "wapen") { W = w.wapen; c.wapenCat = WAPENS[it.look.id]?.cat ?? "vuist"; }
    if (slot === "schild") blok = w.blok;
    if (w.pantser) { const st = stuk(it.look.id, duurVanX(x) ?? undefined, w.pantser, x.uid); if (heel(st)) stukken.push(st); }
    mods.push(...w.mods);
  }
  const aanp = bouwAanpassingen(s, lijst, c);
  s.beh = Math.max(1, s.beh);
  const wapen = itemVan(exemplaar(save, aan.wapen))?.look.id ?? "geen";
  // vaardigheden: die van je wapen, plus de moves die je meeneemt
  const moves = gekozenMoves(save), eigen = moves.length ? { vaardigheden: [...new Set([...vaardighedenVan(W ?? WAPENS[wapen] ?? WAPENS.geen), ...moves])] } : {};
  // blok: dat van je schild, plus wat je skills eraan doen (s.blok); nooit onder 0.1
  return { ...s, wapen, W, blok: Math.round(Math.max(0.1, Math.min(1, (blok ?? 0.75) + s.blok)) * 1000) / 1000, stukken, mods, aanp, ...eigen };
}
