// Keurt de items: model, stof, winkel, eisen en vechtwaarden.
import { LAYERS } from "../../src/spel/figuur.js";
import { STOFFEN } from "../../src/data/stoffen.js";
import { ITEMS, TABS } from "../../src/data/items.js";
import { PLEKKEN } from "../../src/data/kaart.js";
import { ZELDZAAM, wapenVanItem, pantserVanItem } from "../../src/spel/inventaris.js";
import { SCHIETEN, schotVan } from "../../src/spel/aanvallen/schieten.js";
import { STATS } from "../../src/spel/level.js";
import { WAPENS, AFSTANDSWAPENS, PANTSER, WAPENSOORTEN, SOORTEN, ZONES } from "../../src/spel/regels.js";

// Eén item: geeft een lijst fouten (leeg = goed).
export function keurItem(i) {
  const uit = [], fout = (m) => uit.push(`item ${i.id}: ${m}`);
  if (!/^[a-z0-9-]{1,30}$/.test(i.id ?? "")) return [`item ${i.id}: het id mag alleen kleine letters, cijfers en - hebben (hooguit 30)`];
  if (!i.naam) fout("heeft geen naam");
  if (!(i.prijs >= 0)) fout("heeft geen prijs");
  const laag = LAYERS[i.slot];
  if (!laag) return [...uit, `item ${i.id}: slot "${i.slot}" is geen laag in spel/figuur.js`];
  if (!laag.items[i.look?.id]) fout(`look "${i.look?.id}" is geen model in de laag ${i.slot} (spel/figuur/)`);
  if (i.look?.stijl && !laag.items[i.look.stijl]) fout(`stijl "${i.look.stijl}" is geen model in de laag ${i.slot} (spel/figuur/stijl/)`);
  if (i.look?.stof && !STOFFEN[i.look.stof]) fout(`stof "${i.look.stof}" staat niet in data/stoffen.js`);
  if (i.winkel && !Object.values(TABS).flat().some((t) => t.id === i.tab)) fout(`tab "${i.tab}" staat niet in TABS (data/items.js)`);
  if (!i.buit && !i.waar?.length) fout("ligt in geen enkele winkel (waar), en is geen buit");
  for (const g of i.waar ?? []) if (!PLEKKEN[g]) fout(`waar: gebied "${g}" bestaat niet (data/kaart.js)`);
  if (!ZELDZAAM[i.zeldzaam]) fout(`zeldzaam "${i.zeldzaam}" bestaat niet (spel/inventaris.js)`);
  for (const s of Object.keys(i.eis ?? {})) if (!STATS[s]) fout(`eis: stat "${s}" bestaat niet (spel/level.js)`);
  if (i.slot === "afstand" && i.look.id === "geen") return uit;
  if (i.slot === "afstand") {
    const W = wapenVanItem(i);
    if (!W) return [...uit, `item ${i.id}: heeft geen schietwaarden: zet wapen: schietWaarden(…) erbij`];
    if (!schotVan(i.look.id, W.cat, "romp")) fout(`geen schietbeweging voor "${W.cat}" (${Object.keys(SCHIETEN).join(", ")})`);
    for (const k of ["munitie", "bereik"]) if (!(Number.isInteger(W[k]) && W[k] > 0)) fout(`schietwaarde "${k}" moet een heel getal boven 0 zijn`);
    if (!(W.pijl?.length === 2)) fout("pijl moet [één, meer] zijn");
  }
  if (i.slot === "wapen" || i.slot === "afstand") {
    if (!i.wapen && !WAPENS[i.look.id]) fout("heeft geen vechtwaarden: zet wapen: {…} erbij, of een regel in WAPENS");
    const W = wapenVanItem(i), som = Object.values(W.delen ?? {}).reduce((a, b) => a + b, 0);
    if (i.slot === "wapen" && !WAPENSOORTEN[W.cat]) fout(`wapensoort "${W.cat}" bestaat niet (WAPENSOORTEN)`);
    if (Math.abs(som - 1) > 0.011) fout(`delen tellen op tot ${som}, niet tot 1`);
    for (const k of Object.keys(W.delen ?? {})) if (!SOORTEN[k]) fout(`schadesoort "${k}" bestaat niet (SOORTEN)`);
    if (!(W.schade?.[0] > 0 && W.schade[1] >= W.schade[0])) fout("schade moet [laagste, hoogste] zijn");
    for (const k of ["bereik", "door", "breek", "schild", "krit", "verdoof"]) if (!Number.isFinite(W[k])) fout(`wapenwaarde "${k}" ontbreekt`);
  } else {
    const P = pantserVanItem(i);
    if (P) {
      for (const z of Object.keys(P.dekt)) if (!ZONES[z]) fout(`dekt een onbekende zone "${z}"`);
      for (const k of ["snij", "stomp", "doorboor"]) if (!(P.weer[k] >= 0)) fout(`pantserwaarde weer.${k} ontbreekt`);
      if (!P.vast && !(P.houdt > 0)) fout("pantserwaarde houdt ontbreekt");
    }
    if (i.slot === "schild" && !(i.blok > 0 && i.blok <= 1)) fout("een schild heeft blok nodig (0..1: hoeveel er doorkomt)");
  }
  return uit;
}

// Alle items bij elkaar: geen dubbele, en elk vechtmodel heeft een plaatje.
export function keurItems(fout) {
  const ids = new Set();
  for (const i of ITEMS) { if (ids.has(i.id)) fout(`item ${i.id} staat er twee keer in`); ids.add(i.id); keurItem(i).forEach(fout); }
  for (const id of Object.keys(WAPENS)) if (!LAYERS.wapen.items[id]) fout(`wapen ${id} (WAPENS) heeft geen model in spel/figuur/wapens.js`);
  for (const id of Object.keys(AFSTANDSWAPENS)) if (!LAYERS.afstand.items[id]) fout(`afstandswapen ${id} (AFSTANDSWAPENS) heeft geen model in spel/figuur/afstand.js`);
  for (const id of Object.keys(PANTSER)) if (!Object.values(LAYERS).some((L) => L.items[id])) fout(`pantser ${id} (PANTSER) heeft geen model in spel/figuur/`);
}
