// Eten, dranken en runenstenen (data/eten.js, data/buidel.js): kopen, eten onderweg, en wat je na een gevecht vindt.
// De handelingen horen bij HANDELINGEN in spel/handelingen.js en draaien dus ook op de server.
//
//   save.tocht.knapzak   { id: aantal }   eten dat je bij je hebt, hoogstens MAX_ETEN stuks samen
//   save.tocht.buidel    { id: aantal }   dranken en stenen voor in een gevecht, hoogstens MAX_BUIDEL stuks samen
//   save.tocht.maag      volle maag: zoveel (deel van je leven) krijg je extra in je volgende gevecht
//
//   koopeten  { id }     alleen de kaart van dit gebied
//   eet       { id }     buiten een gevecht, waar je ook bent
//   koopdrank {}         een gewone geneesdrank (save.tocht.drank, hoogstens MAX_DRANK)
//   koopbuidel { id }    een andere drank of een runensteen
import { REGELS } from "../data/gevechten.js";
import { ETEN, GANGEN } from "../data/eten.js";
import { BUIDEL, drankenIn, stenenIn } from "../data/buidel.js";
import { vechtwaarden } from "./winkel.js";
import { Nee } from "./nee.js";
import { inKamp, worp, MAX_DRANK } from "./tocht.js";
import { meerLeven } from "./strijd/buidel.js";

export const MAX_ETEN = 6, MAX_BUIDEL = 6;
export const DRANKMAAT = 4;                     // een gewone geneesdrank kost zoveel keer de maat
export const VONDST = { kans: 0.08, steen: 0.6 };   // na een gewonnen gevecht: de kans dat je iets vindt, en dat het een steen is

const nee = (tekst) => { throw new Nee(tekst); };
const samen = (vak) => Object.values(vak ?? {}).reduce((a, b) => a + b, 0);
const rond = (n) => (n < 50 ? Math.max(1, Math.round(n)) : Math.round(n / 5) * 5);
export const knapzak = (save) => save.tocht.knapzak ?? {};
export const buidel = (save) => save.tocht.buidel ?? {};
export const inKnapzak = (save) => samen(save.tocht.knapzak);
export const inBuidel = (save) => samen(save.tocht.buidel);
const erbij = (save, vak, id) => { const V = (save.tocht[vak] ??= {}); V[id] = (V[id] ?? 0) + 1; };
const eraf = (save, vak, id) => { const V = save.tocht[vak]; if (--V[id] <= 0) delete V[id]; };

// Eten kost wat het in dit gebied waard is. Een drank kost overal evenveel: de maat van het verste gebied waar je al komt.
// Anders liep iedereen voor zijn dranken terug naar het woud.
const open = (G, save) => { try { return G.open(save); } catch { return false; } };
export const rijksteMaat = (save) => Math.max(REGELS[save.tocht.gebied].prijzen.maat, ...Object.values(REGELS).filter((G) => G.prijzen && open(G, save)).map((G) => G.prijzen.maat));
export const prijsEten = (id) => rond(REGELS[ETEN[id].gebied].prijzen.maat * GANGEN[ETEN[id].gang].maat);
export const prijsDrank = (save) => rond(rijksteMaat(save) * DRANKMAAT);
export const prijsBuidel = (save, id) => rond(rijksteMaat(save) * BUIDEL[id].maat);
export const teKoop = (gebied) => { const nr = REGELS[gebied].nr; return { dranken: drankenIn(nr), stenen: stenenIn(nr) }; };

// Wat eten nu met je zou doen: { hp (leven erbij), extra (in je volgende gevecht) }; helpt het niets, dan null.
export function smaakt(save, id) {
  const max = vechtwaarden(save).hp, G = GANGEN[ETEN[id].gang], hp = Math.min(Math.round(save.tocht.wond), Math.round(max * G.deel)), nu = save.tocht.maag ?? 0;
  return hp > 0 || G.vol > nu ? { hp, extra: Math.round(max * Math.max(G.vol, nu)) } : null;
}

const kamp = (save) => { if (save.tocht.val) nee("Eerst deze hinderlaag."); if (!inKamp(save)) nee("Dat kan alleen in een kamp."); };
const betaal = (save, prijs) => { if (save.goud < prijs) nee("Te duur."); save.goud -= prijs; return { prijs }; };
export const PROVIANDHANDELINGEN = {
  koopeten(save, { id }) {
    kamp(save);
    if (!Object.hasOwn(ETEN, id ?? "") || ETEN[id].gebied !== save.tocht.gebied) nee("Dat koken ze hier niet.");
    if (inKnapzak(save) >= MAX_ETEN) nee("Je knapzak is vol.");
    const r = betaal(save, prijsEten(id)); erbij(save, "knapzak", id);
    return r;
  },
  eet(save, { id }) {
    if (save.tocht.val) nee("Eerst deze hinderlaag.");
    if (!Object.hasOwn(ETEN, id ?? "") || !knapzak(save)[id]) nee("Dat heb je niet bij je.");
    const r = smaakt(save, id); if (!r) nee("Je zit vol.");
    eraf(save, "knapzak", id);
    save.tocht.wond = Math.max(0, save.tocht.wond - r.hp); save.tocht.maag = Math.max(save.tocht.maag ?? 0, GANGEN[ETEN[id].gang].vol);
    return r;
  },
  koopdrank(save) {
    kamp(save);
    if (save.tocht.drank >= MAX_DRANK) nee(`Meer dan ${MAX_DRANK} drankjes kun je niet dragen.`);
    const r = betaal(save, prijsDrank(save)); save.tocht.drank++;
    return r;
  },
  koopbuidel(save, { id }) {
    kamp(save);
    const { dranken, stenen } = teKoop(save.tocht.gebied);
    if (![...dranken, ...stenen].includes(id)) nee("Dat verkopen ze hier niet.");
    if (inBuidel(save) >= MAX_BUIDEL) nee("Je buidel is vol.");
    const r = betaal(save, prijsBuidel(save, id)); erbij(save, "buidel", id);
    return r;
  },
};

// Na een gewonnen gevecht (spel/tocht.js: naGevecht): soms ligt er iets. Geeft { id, vol } of null. De worp volgt uit het grootboek.
export function vindIets(save, gebied, gepakt = null) {
  if (worp(save, "vondst") >= VONDST.kans) return null;
  const { dranken, stenen } = teKoop(gebied), laag = dranken.filter((id) => BUIDEL[id].trap === Math.min(...dranken.map((d) => BUIDEL[d].trap)));
  const uit = worp(save, "vondststeen") < VONDST.steen ? stenen : laag, id = uit[Math.floor(worp(save, "welke") * uit.length)], vol = inBuidel(save) - samen(gepakt) >= MAX_BUIDEL;   // wat je net gebruikte, gaat er zo nog af
  if (!vol) erbij(save, "buidel", id);
  return { id, vol };
}
// Wat je meeneemt een gevecht in (data/gevechten.js: bouwOpzet): je buidel, en een volle maag.
export function proviandMee(save, ik) {
  const t = save.tocht; if (!t) return;
  if (inBuidel(save)) ik.buidel = { ...t.buidel };
  if (t.maag) meerLeven(ik, Math.round(ik.maxHp * t.maag));
}
