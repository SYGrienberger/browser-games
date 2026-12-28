// De inventaris: wat je bezit, als losse exemplaren. Een exemplaar is één echt ding met een eigen
// staat; de soort ervan (naam, prijs, look, waarden) staat in de catalogus (data/items.js).
//
//   { uid, basis, verf?, niveau?, extra?, zeldzaam?, mods? }
//     uid       uniek in je inventaris. Het eerste exemplaar van een soort heet zoals de soort
//               ("leer"), een volgend krijgt een volgnummer ("leer~3"): basisVan(uid) werkt altijd.
//     basis     het item-id uit de catalogus
//     verf      eigen kleuren (alleen wat je kunt verven), zie STANDAARD_VERF
//     niveau    0..MAX_NIVEAU: verbeterd bij de smid of kleermaakster (niveau.js, smeden.js)
//     extra     [id, id]: wat je bij de smid koos op Lv 4 en Lv 6 (extras.js)
//     zeldzaam  zie ZELDZAAM; episch en legendarisch zijn vaste stukken met een eigen naam (data/items/episch/)
//     mods      [{ id, ... }] eigenschappen uit spel/mods.js (betoverd, elementen …)
//
// save.inventaris  alle exemplaren
// save.aan         per slot de uid van wat je draagt. "Niks" (geen helm, blootsvoets …) is geen
//                  exemplaar: daar staat het item-id uit de catalogus (LEEG).
// Gratis spul (prijs 0) heb je altijd: als je het verkoopt of weggooit, krijg je het terug.
import { ITEMS, ITEM } from "../data/items.js";
import { WAPENS, PANTSER, schietWaarden } from "./regels.js";
import { MODS } from "./mods.js";
import { MAX_NIVEAU, maakSterker } from "./niveau.js";
import { metExtras } from "./extras.js";

// Hoe bijzonder een exemplaar is: de kleur van de naam, hoeveel mods erop passen (spel/buit.js loot ze) en
// hoeveel keer zoveel het bij verkoop waard is.
export const ZELDZAAM = {
  gewoon: { naam: "Gewoon", kleur: "#e4dcc6", mods: 0 },
  goed: { naam: "Goed", kleur: "#7fc96b", mods: 1, waard: 1.3 },
  zeldzaam: { naam: "Zeldzaam", kleur: "#5fa8e8", mods: 2, waard: 1.8 },
  episch: { naam: "Episch", kleur: "#b66ae8", mods: 2, waard: 2.2 },
  legendarisch: { naam: "Legendarisch", kleur: "#e0a33a", mods: 3, waard: 3 },
  uniek: { naam: "Uniek", kleur: "#e8604f", mods: 3, waard: 3 },
};
export { MAX_NIVEAU };
export const MAX_TAS = 400;            // zoveel spullen passen er in je tas (de save blijft klein)

// Per slot het "niks": geen exemplaar, altijd beschikbaar.
export const LEEG = { wapen: "geen-wapen", afstand: "geen-afstand", schild: "geen-schild", pantser: "geen-pantser", helm: "geen-helm", armen: "geen-armen", benen: "geen-benen", boven: "bloot", schoenen: "blootsvoets", mantel: "geen-mantel", sieraad: "geen-sieraad" };
const LEEGSET = new Set(Object.values(LEEG));
export const isLeeg = (id) => LEEGSET.has(id);
export const SLOTS = ["wapen", "afstand", "schild", "helm", "pantser", "armen", "benen", "boven", "onder", "schoenen", "mantel", "sieraad"];
// Wat je draagt als je iets uittrekt of verkoopt.
export const standaardVoor = (slot) => LEEG[slot] ?? ITEMS.find((i) => i.slot === slot && i.prijs === 0)?.id;
export const STANDAARD_AAN = { wapen: "framea", afstand: "geen-afstand", schild: "rond", pantser: "geen-pantser", helm: "geen-helm", armen: "geen-armen", benen: "geen-benen", boven: "tuniek", onder: "ruit", schoenen: "sandalen", mantel: "geen-mantel", sieraad: "geen-sieraad" };

// Kleuren per soort verfbaar ding (item.kleur), en hoe die heetten in de oude save.verf.
export const STANDAARD_VERF = {
  boven: { kleur: "#3f8f46", trim: "#d9b44a" },
  onder: { kleur: "#d9b44a" },
  mantel: { kleur: "#7a4a26" },
  schild: { kleur: "#3f8f46", kleur2: "#d9b44a", patroon: "half" },
};
const OUDE_VERF = { boven: ["boven", "kleur"], trim: ["boven", "trim"], onder: ["onder", "kleur"], mantel: ["mantel", "kleur"], schild: ["schild", "kleur"], schild2: ["schild", "kleur2"], patroon: ["schild", "patroon"] };

export const basisVan = (ref) => String(ref ?? "").split("~")[0];
// Een volgend exemplaar krijgt een volgnummer (save.teller), geen toeval: de server doet elke
// handeling na (spel/handelingen.js) en moet precies dezelfde uid uitkomen.
const nieuweUid = (save, basis) => {
  if (!save.inventaris.some((x) => x.uid === basis)) return basis;
  let uid; do { save.teller = (save.teller ?? 0) + 1; uid = `${basis}~${save.teller.toString(36)}`; } while (save.inventaris.some((x) => x.uid === uid));
  return uid;
};

// Een nieuw exemplaar (nog niet in je inventaris; zie geef).
export function maakExemplaar(save, basis, extra = {}) {
  const it = ITEM[basis];
  const x = { uid: nieuweUid(save, basis), basis };
  if (it.kleur) x.verf = { ...STANDAARD_VERF[it.kleur] };
  return Object.assign(x, extra);
}
// Het exemplaar bij een ref (uid). Voor "niks" en voor een los item-id dat je niet hebt (de
// winkel, tegenstanders) een tijdelijk exemplaar dat nergens bewaard wordt.
export function exemplaar(save, ref) {
  const x = save?.inventaris?.find((x) => x.uid === ref);
  if (x) return x;
  const basis = basisVan(ref); if (!ITEM[basis]) return null;
  return { uid: ref, basis, los: true, ...(ITEM[basis].kleur ? { verf: { ...STANDAARD_VERF[ITEM[basis].kleur] } } : {}) };
}
export const itemVan = (x) => ITEM[x?.basis];
// Hoe bijzonder een exemplaar is: van zichzelf (gevonden, uniek) of van zijn soort.
export const zeldzaamVan = (x) => ZELDZAAM[x?.zeldzaam ?? itemVan(x)?.zeldzaam] ?? ZELDZAAM.gewoon;
export const exemplarenVan = (save, basis) => save.inventaris.filter((x) => x.basis === basis);
export const heeft = (save, basis) => isLeeg(basis) || save.inventaris.some((x) => x.basis === basis);
export const draagt = (save, x) => save.aan[itemVan(x)?.slot] === x.uid;

export function geef(save, basis, extra) { const x = maakExemplaar(save, basis, extra); save.inventaris.push(x); onthoud(save, basis); return x; }
// De verzameling (schermen/verzameling.js): welke epische en legendarische stukken je ooit vond, ook als je ze verkocht.
// Hoe je het aan iemand ziet (figuur.js, kern/slag.js): episch en legendarisch gloeien, en vanaf zeldzaam laat een zwaai een
// spoor in die kleur achter. Bij de smid gaat elk ding glanzen (Lv 4) en gloeien (Lv 6). gloei: hoe sterk; onder 1 straalt het niet.
export const GLANST = 3, GLOEIT = MAX_NIVEAU, SMEEDGLANS = "#ffe0a0";
export function glansVan(x) {
  const soort = x?.zeldzaam ?? itemVan(x)?.zeldzaam, Z = ZELDZAAM[soort], n = x?.niveau ?? 0, uit = {};
  if (["zeldzaam", "episch", "legendarisch"].includes(soort)) uit.spoor = Z.kleur;
  if (isBijzonder({ zeldzaam: soort })) { uit.glans = Z.kleur; if (n >= GLOEIT) uit.gloei = 1.4; }
  else if (n >= GLANST && !isLeeg(x.basis)) { uit.glans = Z?.mods ? Z.kleur : SMEEDGLANS; uit.gloei = n >= GLOEIT ? 1 : 0.5; }
  return uit;
}
export const isBijzonder = (it) => it?.zeldzaam === "episch" || it?.zeldzaam === "legendarisch";
const onthoud = (save, basis) => { if (isBijzonder(ITEM[basis]) && !(save.gevonden ??= []).includes(basis)) save.gevonden.push(basis); };
// Weg uit je inventaris (verkocht); droeg je het, dan draag je nu het standaardding.
export function neem(save, uid) {
  const i = save.inventaris.findIndex((x) => x.uid === uid); if (i < 0) return null;
  const [x] = save.inventaris.splice(i, 1), slot = ITEM[x.basis].slot;
  if (save.aan[slot] === uid) save.aan[slot] = standaardVoor(slot);
  zorgGratis(save);
  return x;
}
// Gratis spul heb je altijd.
function zorgGratis(save) {
  for (const i of ITEMS) if (i.prijs === 0 && !isLeeg(i.id) && !heeft(save, i.id)) geef(save, i.id);
}

// ---- verkopen: een derde van de prijs, minder als het beschadigd is; gratis spul is niks waard
export const kanVerkopen = (x) => !x.los && (itemVan(x)?.prijs ?? 0) > 0;
export function verkoopPrijs(x) {
  const it = itemVan(x); if (!it?.prijs) return 0;
  return Math.max(1, Math.round(it.prijs * 0.33 * (1 + (x.niveau ?? 0) * 0.25) * (zeldzaamVan(x).waard ?? 1)));
}
export function verkoop(save, uid) {
  const x = save.inventaris.find((x) => x.uid === uid); if (!x || !kanVerkopen(x)) return 0;
  const prijs = verkoopPrijs(x);
  neem(save, uid); save.goud += prijs;
  return prijs;
}

// De vechtwaarden van een soort: van het item zelf (wapen, pantser), anders die van zijn model.
// (een afstandswapen: null bij "geen-afstand")
export const isWapen = (it) => it?.slot === "wapen" || it?.slot === "afstand";
export const wapenVanItem = (it) => it.wapen ?? (it.slot === "afstand" ? schietWaarden(it.look.id) : null) ?? WAPENS[it.look.id] ?? WAPENS.geen;
export const pantserVanItem = (it) => (isWapen(it) ? null : it.pantser ?? PANTSER[it.look.id] ?? null);

// ---- de waarden van een exemplaar: catalogus + niveau + mods. Hier komen upgrades en
// betoveringen samen; de rest van het spel kijkt alleen hiernaar.
//   bonus   statbonussen      blok   schild: deel dat doorkomt
//   aanpassingen   per kenmerk (spel/kenmerken.js); een mod mag er een bij doen
//   wapen   kopie van WAPENS (of AFSTANDSWAPENS, slot afstand)  pantser kopie van PANTSER (of null)   mods  de mods van het ding en zijn eigen truc (kunst)
export function waarden(x) {
  const it = itemVan(x); if (!it) return null;
  const w = { bonus: { ...it.bonus }, aanpassingen: [...(it.aanpassingen ?? [])], blok: it.blok, wapen: null, pantser: null, mods: [...(x.mods ?? it.mods ?? []), ...(it.kunst ? [it.kunst] : [])] };
  if (isWapen(it) && it.id !== LEEG.afstand) { const W = wapenVanItem(it); w.wapen = { ...W, schade: [...W.schade], delen: { ...W.delen } }; }
  const P = pantserVanItem(it);
  if (P) w.pantser = { ...P, weer: { ...P.weer }, dekt: { ...P.dekt } };
  const n = Math.min(MAX_NIVEAU, x.niveau ?? 0);
  if (n && !isLeeg(it.id)) maakSterker(w, n);
  metExtras(w, x);
  for (const m of w.mods) if (!m.extra) MODS[m.id]?.pas?.(w, m);
  return w;
}

// ---- verf
// Het oude verf-object ({ boven, trim, onder, mantel, schild, schild2, patroon }) van wat je
// aan hebt: voor de ranglijst en voor uitrustingLook.
export function verfVan(save, aan = save.aan) {
  const v = { boven: "#3f8f46", trim: "#d9b44a", onder: "#d9b44a", mantel: "#7a4a26", schild: "#3f8f46", schild2: "#d9b44a", patroon: "half" };
  for (const ref of Object.values(aan)) {
    const x = exemplaar(save, ref), k = itemVan(x)?.kleur; if (!k || !x.verf) continue;
    for (const [oud, [cat, veld]] of Object.entries(OUDE_VERF)) if (cat === k && x.verf[veld]) v[oud] = x.verf[veld];
  }
  return v;
}

// ---- oude saves: bezit (item-ids), slijt (id → duur) en één verf voor alles → exemplaren
export function naarExemplaren(save) {
  if (save.inventaris) return save;
  save.inventaris = [];
  const oudeVerf = save.verf ?? {};
  for (const id of new Set(save.bezit ?? [])) {
    if (!ITEM[id] || isLeeg(id)) continue;
    const x = geef(save, id);
    if (x.verf) for (const [oud, [cat, veld]] of Object.entries(OUDE_VERF)) if (cat === ITEM[id].kleur && oudeVerf[oud]) x.verf[veld] = oudeVerf[oud];
  }
  delete save.bezit; delete save.slijt; delete save.verf;
  return save;
}

// De inventaris aanvullen en wat je draagt nakijken (na laden, migratie of een save van de server).
export function vulInventaris(save) {
  naarExemplaren(save);
  for (const x of save.inventaris) delete x.duur;      // slijtage bestaat niet meer: pantser is na elk gevecht weer heel
  zorgGratis(save);
  save.gevonden = Array.isArray(save.gevonden) ? save.gevonden.filter((id) => isBijzonder(ITEM[id])) : [];
  for (const x of save.inventaris) onthoud(save, x.basis);
  save.aan ??= { ...STANDAARD_AAN };
  for (const slot of SLOTS) {
    const ref = save.aan[slot];
    const ok = ref && (isLeeg(ref) ? ITEM[ref]?.slot === slot : save.inventaris.some((x) => x.uid === ref && ITEM[x.basis].slot === slot));
    if (!ok) save.aan[slot] = save.inventaris.find((x) => x.uid === ref)?.uid ?? STANDAARD_AAN[slot];
    if (!isLeeg(save.aan[slot]) && !save.inventaris.some((x) => x.uid === save.aan[slot])) save.aan[slot] = standaardVoor(slot);
  }
  return save;
}
