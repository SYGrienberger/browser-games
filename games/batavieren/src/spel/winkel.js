// Het kamp: wat je kunt kopen (smid en kleermaker), en hoe je uitrusting en je punten je
// vechtkracht bepalen. Geen graphics hier, zodat scripts/check.js het kan testen.
import { START } from "../data/tegenstanders.js";
import { WAPENS, stuk, vaardighedenVan } from "./regels.js";
import { vulMoves, gekozenMoves, setAanpassingen, levelAanpassingen, past } from "./moves.js";
import { bouwAanpassingen } from "./kenmerken.js";
import { puntAanpassingen, vulLevel } from "./level.js";
import { vulTocht } from "./tocht.js";
import { legePrestaties } from "./prestaties.js";
import { legeBand } from "./band.js";
import { LIJNEN } from "../data/verhaallijnen.js";
import { setBonus } from "./sets.js";
import { teltVoor, verouder, verjong, veroudert, nrVan, gebiedNr } from "./achterstand.js";
import { exemplaar, itemVan, isWapen, waarden, pantserVanItem, heeft, glansVan, vulInventaris, verfVan } from "./inventaris.js";

export { ITEMS, ITEM, TABS, VERF } from "../data/items.js";
import { ITEMS, ITEM } from "../data/items.js";
// Wat een winkel in dit gebied laat zien: wat er te koop is (de basisspullen; buit nooit), plus wat je al hebt.
export const inWinkel = (save, gebied, soort, tab) => ITEMS.filter((i) => i.winkel === soort && i.tab === tab && ((!i.buit && i.waar.includes(gebied)) || heeft(save, i.id)));


// Een nieuwe opslag, en oudere opslag aanvullen met wat later is bijgekomen.
export function vulAan(save) {
  save.goud ??= 0; save.winst ??= 0; save.verlies ??= 0;
  vulInventaris(save);        // inventaris en aan: zie spel/inventaris.js
  vulLevel(save);             // ervaring, punten en Soulpoints (spel/level.js); de oude skills vervallen
  vulMoves(save);             // geleerde en gekozen moves (spel/moves.js)
  save.pech ??= {};           // kist → hoeveel je er opende sinds het laatste epische stuk (spel/buit.js)
  save.kisten ??= [];         // dichte kisten (data/kisten.js)
  save.raids ??= {};          // raid → hoe vaak je hem won (data/modi/raid.regels.js)
  save.prikbord ??= { dag: 0, gebied: null, tel: {}, vol: 0, week: 0 };   // de klussen van vandaag (spel/prikbord.js)
  save.koopman ??= { dag: 0, tel: {} };   // hoeveel kisten je vandaag kocht (spel/koopman.js)
  save.schroot ??= 0;         // van gesloopte spullen, voor de smid (spel/slopen.js)
  save.clan ??= null;         // wat je clan je geeft (spel/clan.js)
  vulTocht(save);             // waar je bent en hoe gewond je bent (spel/tocht.js)
  save.band = { ...legeBand(), ...save.band };   // je makkers (spel/makkers.js)
  save.vete ??= null;         // wie je nog zoekt (spel/vete.js)
  save.prestaties = { ...legePrestaties(), ...save.prestaties };   // en je titel (spel/prestaties.js)
  save.ronde ??= 0;           // nieuw spel+ (data/ronde.js)
  save.keuzes ??= {};         // keuzes in het verhaal (data/keuzes.js)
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
    const l = { ...it.look, ...glansVan({ basis: id }) };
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
// schade(ref): optioneel, hoe gehavend (in een gevecht uit de strijder; daarbuiten is alles heel).
export function lookExemplaar(save, x, schade = null) {
  const it = itemVan(x); if (!it) return null;
  const l = { ...it.look, ...glansVan(x) }, v = x.verf;
  if (v) Object.assign(l, v);           // kleur, trim, kleur2, patroon: zelfde namen als in figuur.js
  const k = schade?.(x.uid) ?? 0; if (k > 0) l.schade = k;
  return l;
}
// Wat figuur.js tekent voor jouw uitrusting (aan = per slot een ref).
export function lookUitrusting(save, aan = heelAan(save), schade) {
  const look = {};
  for (const [slot, ref] of Object.entries(aan)) { const l = lookExemplaar(save, exemplaar(save, ref), schade); if (l) look[slot] = l; }
  return look;
}
export { verfVan };

// ---- pantser: slijt in een gevecht (stevigheid, zie PANTSER in regels.js) en is daarna weer heel (geen slijtage,
// geen smid nodig). ref = uid uit aan.
export const beschermtVan = (id) => (ITEM[id] ? pantserVanItem(ITEM[id]) : null);                  // ook kleding
// Wat je aan hebt (een kopie, om in te passen).
export const heelAan = (save, aan = save.aan) => ({ ...aan });
// Het nummer van het gebied waar je nu bent: zo telt je spul daar mee (de schermen; het gevecht zelf: data/gevechten.js).
export const nrNu = (save) => gebiedNr(save.tocht?.gebied);

// Waar de voorwaarden naar kijken (spel/kenmerken.js): per slot het item-id, hoeveel zware stukken, de soort wapen.
export function draagtNu(save, aan = save.aan) {
  const c = { aan: {}, zwaar: 0, wapenCat: "vuist" };
  for (const [slot, ref] of Object.entries(aan)) {
    const x = exemplaar(save, ref), it = itemVan(x); if (!it) continue;
    c.aan[slot] = it.id; if (it.zwaar) c.zwaar++;
    if (slot === "wapen") c.wapenCat = waarden(x)?.wapen?.cat ?? "vuist";
  }
  return c;
}
// Vechtwaarden: start + punten + uitrusting (zie waarden() in inventaris.js voor één exemplaar).
// Alles wat je sterker maakt, is een aanpassing (spel/kenmerken.js): de bonussen van items, hun
// aanpassingen per kenmerk en wat je skill-levels opleveren. Geeft ook W (de wapenwaarden van
// jouw exemplaar), mods en aanp (per kenmerk: kost, schade, kans) voor maakStrijder.
// nr: het gebied (1 tot 10) waar je vecht; dan telt oud spul minder mee (achterstand.js).
// erbij: zoveel gebieden later telt je spul (gelijk.js: samen op één niveau).
export function vechtwaarden(save, aan = save.aan, nr = null, erbij = 0) {
  const s = { ...START.stats, blok: 0, slijt: 1, spreuk: 0, begin: 0, balk: 0 }, stukken = [], mods = [], c = draagtNu(save, aan);
  // vaardigheden: die van je wapen, plus de moves die je meeneemt en die bij je uitrusting passen
  const moves = gekozenMoves(save).filter((id) => past(id, c)), lijst = [...puntAanpassingen(save), ...setAanpassingen(moves), ...levelAanpassingen(save, moves), ...(LIJNEN[save.band?.draagt]?.aandenken.aanpassingen ?? [])];
  let W = null, schiet = null, blok = null;
  for (const [slot, ref] of Object.entries(aan)) {
    const x = exemplaar(save, ref), w = waarden(x); if (!w) continue;
    const it = itemVan(x);
    verouder(w, teltVoor(x, it, nr));
    if (erbij > 0 && veroudert(w)) verjong(w, slot, nrVan(it) ?? 1, erbij);
    for (const [k, v] of Object.entries(w.bonus)) lijst.push({ stat: k, plus: v });
    lijst.push(...w.aanpassingen);
    if (slot === "afstand") schiet = w.wapen;
    if (slot === "wapen") W = w.wapen;
    if (slot === "schild") blok = w.blok;
    if (w.pantser) stukken.push(stuk(it.look.id, w.pantser, x.uid));
    // van een wapen: de betovering werkt alleen met dat wapen (haak in mods.js)
    mods.push(...(isWapen(it) ? w.mods.map((m) => ({ ...m, van: slot })) : w.mods));
  }
  const set = setBonus(aan);            // wat de sets die je draagt erbij geven (spel/sets.js)
  lijst.push(...set.aanpassingen); mods.push(...set.mods);
  const aanp = bouwAanpassingen(s, lijst, c);
  s.beh = Math.max(1, s.beh);
  const wapen = itemVan(exemplaar(save, aan.wapen))?.look.id ?? "geen";
  const eigen = moves.length ? { vaardigheden: [...new Set([...vaardighedenVan(W ?? WAPENS[wapen] ?? WAPENS.geen), ...moves])] } : {};
  // blok: dat van je schild, plus wat je punten eraan doen (s.blok); nooit onder 0.1
  return { ...s, wapen, W, blok: Math.round(Math.max(0.1, Math.min(1, (blok ?? 0.75) + s.blok)) * 1000) / 1000, stukken, mods, aanp, ...eigen, ...(schiet ? { schiet } : {}) };
}
