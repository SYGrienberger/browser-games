// Keurt alle inhoud van het spel (data/): bestaat alles waar iets naar verwijst, en klopt de vorm. Zegt per
// fout wat er ontbreekt en in welk bestand. Duurt een paar tellen; draai hem na elke regel inhoud:
//
//   npm run inhoud               de keuring
//   npm run inhoud -- --kisten   ook: wat er uit elke kist komt, en hoe vaak
//
// scripts/check.js draait hem ook (keurInhoud). De laatste stap is een proef op de groei: 600 wapens en
// 750 stukken pantser door de winkel, de tas, de buit en het gevecht.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { ITEMS, ITEM, TABS } from "../src/data/items.js";
import { reeks } from "../src/data/items/reeks.js";
import { SPULLEN } from "../src/data/spullen.js";
import { STOFFEN } from "../src/data/stoffen.js";
import { KISTEN } from "../src/data/kisten.js";
import { MONSTERS } from "../src/data/monsters.js";
import { MISSIES } from "../src/data/missies.js";
import { RAIDS } from "../src/data/raids.js";
import { PLEKKEN } from "../src/data/kaart.js";
import { WINKELS, VERKOPERS, REGELS as VERKOOPREGELS } from "../src/data/winkels.js";
import { REGELS } from "../src/data/gevechten.js";
import { LAYERS } from "../src/spel/figuur.js";
import { MODELLEN } from "../src/spel/modellen.js";
import { MODS } from "../src/spel/mods.js";
import { STATS } from "../src/spel/level.js";
import { VAARDIGHEDEN } from "../src/spel/vaardigheden.js";
import { BREINEN } from "../src/spel/ai.js";
import { WAPENS, PANTSER, WAPENSOORTEN, SOORTEN, ZONES, maakStrijder } from "../src/spel/regels.js";
import { ZELDZAAM, MAX_TAS, geef, isLeeg, waarden, wapenVanItem, pantserVanItem } from "../src/spel/inventaris.js";
import { vulAan, vechtwaarden, inWinkel } from "../src/spel/winkel.js";
import { handel, Nee } from "../src/spel/handelingen.js";
import { loot, inKist } from "../src/spel/buit.js";
import { maakGevecht, doe } from "../src/spel/strijd.js";
import { kiesActie } from "../src/spel/ai.js";
import { toeval } from "../src/spel/toeval.js";

const lees = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const bestaat = (p) => fs.existsSync(new URL(p, import.meta.url));

// Eén item: geeft een lijst fouten (leeg = goed).
export function keurItem(i) {
  const uit = [], fout = (m) => uit.push(`item ${i.id}: ${m}`);
  if (!/^[a-z0-9-]{1,30}$/.test(i.id ?? "")) return [`item ${i.id}: het id mag alleen kleine letters, cijfers en - hebben (hooguit 30)`];
  if (!i.naam) fout("heeft geen naam");
  if (!(i.prijs >= 0)) fout("heeft geen prijs");
  const laag = LAYERS[i.slot];
  if (!laag) return [...uit, `item ${i.id}: slot "${i.slot}" is geen laag in spel/figuur.js`];
  if (!laag.items[i.look?.id]) fout(`look "${i.look?.id}" is geen model in de laag ${i.slot} (spel/figuur/)`);
  if (i.look?.stof && !STOFFEN[i.look.stof]) fout(`stof "${i.look.stof}" staat niet in data/stoffen.js`);
  if (i.winkel && !Object.values(TABS).flat().some((t) => t.id === i.tab)) fout(`tab "${i.tab}" staat niet in TABS (data/items.js)`);
  if (!i.buit && !i.waar?.length) fout("ligt in geen enkele winkel (waar), en is geen buit");
  for (const g of i.waar ?? []) if (!PLEKKEN[g]) fout(`waar: gebied "${g}" bestaat niet (data/kaart.js)`);
  if (!ZELDZAAM[i.zeldzaam]) fout(`zeldzaam "${i.zeldzaam}" bestaat niet (spel/inventaris.js)`);
  for (const s of Object.keys(i.eis ?? {})) if (!STATS[s]) fout(`eis: stat "${s}" bestaat niet (spel/level.js)`);
  if (i.slot === "wapen") {
    if (!i.wapen && !WAPENS[i.look.id]) fout("heeft geen vechtwaarden: zet wapen: {…} erbij, of een regel in WAPENS");
    const W = wapenVanItem(i), som = Object.values(W.delen ?? {}).reduce((a, b) => a + b, 0);
    if (!WAPENSOORTEN[W.cat]) fout(`wapensoort "${W.cat}" bestaat niet (WAPENSOORTEN)`);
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

export async function keurInhoud() {
  const fouten = [], fout = (m) => fouten.push(m);
  // ---- items
  const ids = new Set();
  for (const i of ITEMS) { if (ids.has(i.id)) fout(`item ${i.id} staat er twee keer in`); ids.add(i.id); fouten.push(...keurItem(i)); }
  for (const id of Object.keys(WAPENS)) if (!LAYERS.wapen.items[id]) fout(`wapen ${id} (WAPENS) heeft geen model in spel/figuur/wapens.js`);
  for (const id of Object.keys(PANTSER)) if (!Object.values(LAYERS).some((L) => L.items[id])) fout(`pantser ${id} (PANTSER) heeft geen model in spel/figuur/`);
  // ---- betoveringen en kisten
  for (const [id, M] of Object.entries(MODS)) {
    if (!M.naam || typeof M.tekst?.({ id, ...M.rol?.(() => 0.5) }) !== "string") fout(`mod ${id}: naam of tekst(m) ontbreekt (spel/mods.js)`);
    for (const s of M.op ?? []) if (!LAYERS[s]) fout(`mod ${id}: op slot "${s}" bestaat niet`);
  }
  for (const [id, K] of Object.entries(KISTEN)) {
    if (!K.naam) fout(`kist ${id} heeft geen naam`);
    if (!inKist(K).length) fout(`kist ${id} is leeg: "uit" vindt geen enkel item`);
    for (const z of Object.keys(K.kans)) if (!ZELDZAAM[z]) fout(`kist ${id}: zeldzaamheid "${z}" bestaat niet`);
    for (const V of K.vast ?? []) {
      if (!ITEM[V.basis]) fout(`kist ${id}: item "${V.basis}" bestaat niet`);
      if (!(V.kans > 0 && V.kans < 1)) fout(`kist ${id}: de kans op ${V.basis} moet tussen 0 en 1 liggen`);
      for (const m of V.mods ?? []) if (!MODS[m.id]) fout(`kist ${id}: mod "${m.id}" bestaat niet`);
    }
  }
  // ---- monsters en bazen
  for (const [id, M] of Object.entries(MONSTERS)) {
    if (!MODELLEN[M.monster]) fout(`monster ${id}: model "${M.monster}" bestaat niet (spel/modellen.js)`);
    if (M.brein && !BREINEN[M.brein]) fout(`monster ${id}: brein "${M.brein}" bestaat niet (spel/ai.js)`);
    for (const v of M.vaardigheden ?? []) if (!VAARDIGHEDEN[v]) fout(`monster ${id}: vaardigheid "${v}" bestaat niet (spel/vaardigheden.js)`);
    for (const f of M.fases ?? []) { if (!(f.onder > 0 && f.onder < 1) || !f.naam) fout(`monster ${id}: een fase heeft onder (0..1) en een naam nodig`); if (f.brein && !BREINEN[f.brein]) fout(`monster ${id}: brein "${f.brein}" van een fase bestaat niet`); }
    if (!M.intro?.length) fout(`monster ${id} heeft geen intro`);
  }
  // ---- gebieden
  const beeld = lees("../src/data/gebieden.js"), nrs = new Map();
  for (const [id, P] of Object.entries(PLEKKEN)) {
    if (nrs.has(P.gebied)) fout(`gebied ${id} en ${nrs.get(P.gebied)} hebben allebei nummer ${P.gebied} (data/kaart.js)`); nrs.set(P.gebied, id);
    if (!P.later && !REGELS[id]) fout(`gebied ${id} staat open op de kaart, maar mist in REGELS (data/gevechten.js). Nog niet klaar? Zet later: true`);
    if (P.later && REGELS[id]) fout(`gebied ${id} is speelbaar, maar staat op de kaart nog op later: true`);
  }
  for (const [id, G] of Object.entries(REGELS)) {
    const waar = `gebied ${id} (data/gebied/${id}.regels.js)`;
    if (G.id !== id) fout(`${waar}: het id is "${G.id}"`);
    if (!PLEKKEN[id]) { fout(`${waar} staat niet op de kaart (data/kaart.js)`); continue; }
    if (G.nr !== PLEKKEN[id].gebied) fout(`${waar}: nr is ${G.nr}, op de kaart is het gebied ${PLEKKEN[id].gebied}`);
    for (const f of ["stand", "open", "klaar", "vrijOpen", "tegen", "volgende", "verwerk"]) if (typeof G[f] !== "function") fout(`${waar} mist ${f}()`);
    if (!G.vrij?.namen?.voor?.length || !G.vrij.namen.achter?.length) fout(`${waar} mist vrij.namen { voor, achter }`);
    for (const w of G.vrij?.wapens ?? []) if (!WAPENS[w]) fout(`${waar}: vrij.wapens: "${w}" staat niet in WAPENS`);
    if (!G.vrij?.wapens?.length) fout(`${waar} mist vrij.wapens`);
    if (!bestaat(`../src/data/gebied/${id}.js`) || !beeld.includes(`gebied/${id}.js`)) fout(`gebied ${id} mist zijn beeld: maak data/gebied/${id}.js en zet het in GEBIEDEN (data/gebieden.js)`);
    if (!WINKELS[id]) fout(`gebied ${id} heeft geen winkels (data/winkels.js)`);
    for (const [w, K] of Object.entries(WINKELS[id] ?? {})) {
      if (K.dicht) continue;
      if (!VERKOPERS[K.verkoper]) fout(`winkel ${id}:${w}: verkoper "${K.verkoper}" bestaat niet`);
      if (K.bg && !bestaat(`../public${K.bg}`)) fout(`winkel ${id}:${w}: ${K.bg} ontbreekt in public/`);
      if (ITEMS.filter((i) => i.winkel === K.soort && i.waar.includes(id) && i.prijs > 0).length < 5) fout(`winkel ${id}:${w} heeft minder dan 5 dingen te koop (waar: ["${id}"] op items)`);
    }
  }
  for (const [id, V] of Object.entries(VERKOPERS)) for (const r of VERKOOPREGELS) if (!V[r]?.length) fout(`verkoper ${id} heeft geen regels voor "${r}"`);
  // ---- missies en raids
  for (const [soort, lijst] of [["missie", MISSIES], ["raid", RAIDS]]) for (const [id, M] of Object.entries(lijst)) {
    if (!REGELS[M.gebied]) fout(`${soort} ${id}: gebied "${M.gebied}" is niet speelbaar`);
    const B = M.beloning ?? {};
    if (B.item && !ITEM[B.item.basis]) fout(`${soort} ${id}: beloning "${B.item.basis}" is geen item`);
    if (B.kist && !KISTEN[B.kist]) fout(`${soort} ${id}: kist "${B.kist}" staat niet in data/kisten.js`);
  }
  if (!fouten.length) keurBuit(fout);
  if (!fouten.length) proefGroei(fout);
  return fouten;
}

// Buit: dezelfde worp geeft hetzelfde ding, de kansen kloppen, en alleen de server (met toeval) opent een kist.
function keurBuit(fout) {
  for (const [id, K] of Object.entries(KISTEN)) {
    if (JSON.stringify(loot(id, toeval(5))) !== JSON.stringify(loot(id, toeval(5)))) fout(`kist ${id}: dezelfde worp geeft iets anders`);
    const N = 20000, r = toeval(1), tel = {}, som = Object.values(K.kans).reduce((a, b) => a + b, 0);
    for (let i = 0; i < N; i++) { const b = loot(id, r); tel[b.zeldzaam] = (tel[b.zeldzaam] ?? 0) + 1; if (b.mods.some((m) => !MODS[m.id])) fout(`kist ${id} geeft een onbekende mod`); }
    const vast = (K.vast ?? []).reduce((t, V) => t + V.kans, 0);
    for (const [z, k] of Object.entries(K.kans)) if (Math.abs((tel[z] ?? 0) / N - k / som) > 0.015 + vast) fout(`kist ${id}: ${z} valt ${(tel[z] ?? 0) / N}, hoort ${k / som}`);
  }
  const id = Object.keys(KISTEN)[0], s = vulAan({ ch: { naam: "B" } }), nee = (f, m) => { try { f(); fout(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
  nee(() => handel(s, "open", { kist: id }, 0, toeval(1)), "een kist openen die je niet hebt lukt");
  s.kisten.push(id);
  let mag = false; try { handel(s, "open", { kist: id }); mag = true; } catch { /* zo hoort het */ }
  if (mag) fout("een kist gaat open zonder toeval van de server");
  const n = s.inventaris.length, { exemplaar: x } = handel(s, "open", { kist: id }, 0, toeval(1));
  if (s.kisten.length || s.inventaris.length !== n + 1 || !s.inventaris.includes(x)) fout("een kist openen geeft niet precies één ding");
}

// Past het spel als er heel veel is? We hangen er tijdelijk honderden items bij en gebruiken ze echt.
function proefGroei(fout) {
  const stof = Object.keys(STOFFEN), nieuw = [];
  for (let T = 1; T <= SPULLEN.zwaard.length; T++) for (let k = 0; k < 5; k++)
    for (const i of reeks({ gebied: "noviomagus", T, stof: stof[(T + k) % stof.length], prijs: 100 * T })) nieuw.push({ ...i, id: `proef${k}-${T}-${i.id.replace("noviomagus-", "")}`, zeldzaam: "gewoon" });
  const oud = ITEMS.length;
  try {
    for (const i of nieuw) { ITEMS.push(i); ITEM[i.id] = i; }
    for (const i of nieuw) for (const f of keurItem(i)) fout(`proef: ${f}`);
    const wapens = nieuw.filter((i) => i.slot === "wapen").length;
    if (wapens < 500 || nieuw.length - wapens < 500) fout(`de proef maakt te weinig: ${wapens} wapens, ${nieuw.length - wapens} pantser`);
    if (nieuw.some((i) => !inWinkel({ inventaris: [] }, "noviomagus", i.winkel, i.tab).includes(i))) fout("proef: de winkel laat niet alles zien");
    // hetzelfde model, toch andere waarden
    const zelfde = nieuw.filter((i) => i.look.id === "gladius").map((i) => i.wapen.schade[1]);
    if (new Set(zelfde).size < 5) fout("proef: wapens met hetzelfde model hebben dezelfde waarden");
    // een volle tas past ruim in een save (de server neemt 100 kB aan)
    const s = vulAan({ ch: { naam: "Proef" } }), r = toeval(3);
    while (s.inventaris.length < MAX_TAS) geef(s, nieuw[Math.floor(r() * nieuw.length)].id, { zeldzaam: "legendarisch", mods: [{ id: "scherp", kracht: 2 }, { id: "vurig" }, { id: "dorst" }] });
    const kb = JSON.stringify(s).length / 1000;
    if (kb > 80) fout(`proef: een save met een volle tas is ${Math.round(kb)} kB (de server neemt 100 kB aan)`);
    if (vulAan(structuredClone(s)).inventaris.length !== s.inventaris.length) fout("proef: spullen verdwijnen bij het laden van een volle tas");
    // ermee vechten: elk gevecht loopt af
    for (let i = 0; i < nieuw.length; i += 29) {
      const g = maakGevecht({ baan: 9, seed: i, strijders: ["a", "b"].map((id, k) => {
        const p = vulAan({ ch: { naam: id } });
        for (let j = 0; j < 9; j++) { const it = nieuw[(i + j * 3 + k) % nieuw.length]; p.aan[it.slot] = geef(p, it.id).uid; }
        return maakStrijder({ id, team: id, naam: id, ...vechtwaarden(p, p.aan), x: k ? 6 : 1 });
      }) });
      let n = 0; while (!g.klaar && n++ < 800) doe(g, kiesActie(g, g.beurt));
      if (!g.klaar) fout(`proef: een gevecht met ${nieuw[i].id} eindigt niet`);
    }
    // een legendarische betovering is een voordeel, geen zekere winst
    const kans = (mods) => { let w = 0; const N = 400; for (let i = 0; i < N; i++) { const g = maakGevecht({ baan: 9, seed: i * 77 + 1, strijders: ["a", "b"].map((id, k) => { const p = vulAan({ ch: { naam: id } }); p.aan.wapen = geef(p, "gladius", id === "a" ? { mods } : {}).uid; return maakStrijder({ id, team: id, naam: id, ...vechtwaarden(p, p.aan), x: k ? 6 : 1 }); }) }); let n = 0; while (!g.klaar && n++ < 800) doe(g, kiesActie(g, g.beurt)); if (g.klaar === "a") w++; } return w / N; };
    const kaal = kans([]), los = Object.entries(MODS).filter(([, M]) => M.op?.includes("wapen")).map(([id, M]) => ({ id, ...M.rol?.(() => 0.999) }));
    const sterk = kans(los.slice(0, 3)) - kaal;
    if (sterk > 0.35) fout(`een wapen met drie betoveringen wint ${Math.round(sterk * 100)} procentpunt vaker (hoogstens 35)`);
    proefGroei.uitslag = `${wapens} wapens en ${nieuw.length - wapens} stukken pantser erbij: past, volle tas ${Math.round(kb)} kB, drie betoveringen +${Math.round(sterk * 100)}%`;
  } finally { ITEMS.length = oud; for (const i of nieuw) delete ITEM[i.id]; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fouten = await keurInhoud();
  for (const f of fouten) console.error("✗ " + f);
  const tel = (o) => Object.keys(o).length;
  console.log(`${ITEMS.filter((i) => !isLeeg(i.id)).length} items, ${tel(STOFFEN)} stoffen, ${tel(MODS)} mods, ${tel(KISTEN)} kisten, ${tel(MONSTERS)} monsters, ${tel(REGELS)} van ${tel(PLEKKEN)} gebieden, ${tel(MISSIES)} missies, ${tel(RAIDS)} raids, ${tel(LAYERS.haar.items)} kapsels`);
  if (proefGroei.uitslag) console.log(`proef: ${proefGroei.uitslag}`);
  if (process.argv.includes("--kisten")) for (const [id, K] of Object.entries(KISTEN)) {
    const N = 200000, r = toeval(1), z = {}, vast = {};
    for (let i = 0; i < N; i++) { const b = loot(id, r); z[b.zeldzaam] = (z[b.zeldzaam] ?? 0) + 1; if (K.vast?.some((V) => V.basis === b.basis)) vast[b.basis] = (vast[b.basis] ?? 0) + 1; }
    const p = (n) => `${((100 * n) / N).toFixed(2)}%`;
    console.log(`${K.naam} (${inKist(K).length} items): ${Object.entries(z).map(([k, n]) => `${k} ${p(n)}`).join(", ")}; vast: ${Object.entries(vast).map(([k, n]) => `${ITEM[k].naam} ${p(n)} (1 op ${Math.round(N / n)})`).join(", ") || "-"}`);
  }
  console.log(fouten.length ? `✗ ${fouten.length} fouten` : "✓ inhoud klopt");
  process.exit(fouten.length ? 1 : 0);
}
