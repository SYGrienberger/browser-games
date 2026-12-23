// Reizen en het kamp: de handelingen van je tocht (spel/tocht.js). Ze horen bij HANDELINGEN in
// spel/handelingen.js en draaien dus ook op de server.
//
//   reis      { naar } of { gebied }  naar een plek in dit gebied, of naar het kamp van een ander gebied.
//             Onderweg kun je in een hinderlaag lopen: dan ben je er nog niet (tocht.val). Of je komt
//             iemand tegen: dan ben je er al, en wacht hij op je antwoord (tocht.weg, spel/onderweg.js).
//   weg       { optie }           wat je doet bij die ontmoeting
//   vlucht    {}                  wegrennen uit een hinderlaag; lukt het niet, dan moet je vechten
//   slaap     {}                  helemaal genezen, in een kamp waar je een bed hebt
//   koopbed   {}                  een bed in dit kamp, voor altijd
//   koopdrank {}                  een drankje (hoogstens MAX_DRANK bij je)
import { REGELS } from "../data/gevechten.js";
import { PLEKKEN, afstand } from "../data/kaart.js";
import { plaatsStand, afstandIn } from "../data/plaatsen.js";
import { HINDERLAAG, overvaller } from "../data/hinderlaag.js";
import { vechtwaarden } from "./winkel.js";
import { Nee } from "./nee.js";
import { kijkReiziger } from "./reiziger.js";
import { kijkOnderweg, kiesWeg } from "./onderweg.js";
import { veteWacht } from "./vete.js";
import { voorRonde } from "../data/ronde.js";
import { inKamp, worp, hpVan, MAX_DRANK } from "./tocht.js";

const nee = (tekst) => { throw new Nee(tekst); };
const klem = (x, min, max) => Math.max(min, Math.min(max, x));

// Hoeveel leven je nu hebt: { hp, max }.
export const levenNu = (save) => { const max = vechtwaarden(save).hp; return { hp: hpVan(max, save.tocht?.wond), max }; };
export const heeftBed = (save, gebied = save.tocht.gebied) => !!save.tocht.bed[gebied];
export const prijsBed = (gebied) => REGELS[gebied].prijzen.bed;
export const prijsDrank = (gebied) => REGELS[gebied].prijzen.drank;

// De kans op een hinderlaag (0..1) als je nu gaat: verder is gevaarlijker, en net overvallen iets minder.
export function valKans(save, { naar, gebied }) {
  const t = save.tocht; if (t.nr === 0) return 0;           // je eerste reis is altijd veilig
  const H = HINDERLAAG, kans = gebied ? klem(H.wereld[0] + afstand(t.gebied, gebied) * H.wereld[1], 0, H.wereld[2]) : klem(H.gebied[0] + afstandIn(t.gebied, t.plek, naar) * H.gebied[1], 0, H.gebied[2]);
  return Math.round(kans * (t.rust ? 0.5 : 1) * 100) / 100;
}
// De kans dat je wegkomt uit de hinderlaag waar je nu in zit: jouw behendigheid tegen die van hem.
export const vluchtKans = (save) => klem(Math.round((0.5 + 0.04 * (vechtwaarden(save).beh - voorRonde(save, save.tocht.gebied, { modus: "hinderlaag" }, overvaller(save)).stats.beh)) * 100) / 100, 0.15, 0.9);

// Je komt aan op je doel (na de reis, een gewonnen hinderlaag of een geslaagde vlucht).
export function kom(save, { gebied, doel }) {
  const t = save.tocht;
  if (save.overleven?.run && (gebied !== t.gebied || doel !== t.plek)) save.overleven.run = null;    // weg is weg: overleven begint opnieuw
  Object.assign(t, { gebied, plek: doel, val: null });
}

const nogVast = (save) => { if (save.tocht.val) nee("Eerst deze hinderlaag."); };
const alleenInKamp = (save) => { nogVast(save); if (!inKamp(save)) nee("Dat kan alleen in een kamp."); };
const betaal = (save, prijs) => { if (save.goud < prijs) nee("Te duur."); save.goud -= prijs; return { prijs }; };

export const REISHANDELINGEN = {
  reis(save, { naar, gebied }) {
    const t = save.tocht;
    if (save.verhaal !== "klaar") nee("Je weet nog niet eens waar je bent.");
    nogVast(save);
    if (gebied != null) {
      if (!Object.hasOwn(REGELS, gebied) || !PLEKKEN[gebied] || !REGELS[gebied].open(save)) nee("Daar kun je nog niet komen.");
      if (gebied === t.gebied) nee("Daar ben je al.");
    } else {
      if (!plaatsStand(save, t.gebied, naar)) nee("Die plek ken je nog niet.");
      if (naar === t.plek) nee("Daar ben je al.");
    }
    const kans = valKans(save, { naar, gebied }), val = worp(save, "val") < kans;
    const doel = { gebied: gebied ?? t.gebied, doel: gebied ? "kamp" : naar };
    t.nr++; t.rust = false;
    t.weg = null;
    if (val) t.val = { ...doel, nr: t.nr, vast: false, ...(veteWacht(save) ? { vete: true } : {}) }; else { kom(save, doel); kijkOnderweg(save); }
    kijkReiziger(save);
    return { val, kans, weg: t.weg?.id ?? null };
  },
  weg(save, args) { nogVast(save); return kiesWeg(save, args); },
  vlucht(save) {
    const t = save.tocht;
    if (!t.val) nee("Er is niemand om voor te vluchten.");
    if (t.val.vast) nee("Je kunt geen kant meer op.");
    const kans = vluchtKans(save), gelukt = worp(save, "vlucht") < kans;
    if (gelukt) { if (t.val.vete) save.vete.nr = t.nr; kom(save, t.val); t.rust = true; } else t.val.vast = true;
    return { gelukt, kans };
  },
  slaap(save) {
    alleenInKamp(save);
    if (!heeftBed(save)) nee("Je hebt hier nog geen bed.");
    save.tocht.wond = 0;
    return {};
  },
  koopbed(save) {
    alleenInKamp(save);
    if (heeftBed(save)) nee("Je hebt hier al een bed.");
    const r = betaal(save, prijsBed(save.tocht.gebied));
    save.tocht.bed[save.tocht.gebied] = true;
    return r;
  },
  koopdrank(save) {
    alleenInKamp(save);
    if (save.tocht.drank >= MAX_DRANK) nee(`Meer dan ${MAX_DRANK} drankjes kun je niet dragen.`);
    const r = betaal(save, prijsDrank(save.tocht.gebied));
    save.tocht.drank++;
    return r;
  },
};
