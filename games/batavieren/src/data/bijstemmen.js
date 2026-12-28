// Wie maar even voorbijkomt, heeft ook een stem: overvallers, mensen langs de weg, en iedereen uit de missies en raids. Alleen
// wat helemaal tussen aanhalingstekens staat, zegt hij zelf; de rest is voor de verteller. Voor scripts/stemmen.js.
import { VERTELLER } from "./verhaal/regels.js";
import { ONDERWEG } from "./onderweg.js";
import { MISSIES } from "./missies.js";
import { RAIDS, DUEL } from "./raids.js";
import { MONSTERS } from "./monsters.js";
import { INTRO, WRAAK, VETE } from "./hinderlaag/teksten.js";
import { KEUZES } from "./keuzes.js";
import { VRAGEN, ONDERLING } from "./gesprekken.js";

// jijzelf: wat je antwoordt bij het vuur (dezelfde stem als je geschreeuw in het gevecht)
export const JIJ = "Dex";
const DOET = /^Je (zegt samen niets|vertelt over|knikt|kiest)/;     // dit zeg je niet, dit doe je
// langs de weg, per gezicht (onderweg/gezichten.js). De jongen met het houten zwaard wordt rekruut of herder: zelfde stem
const WEG = { soldaat: "Bernard", jongen: "Jacob", rekruut: "Jacob", herder: "Jacob", bouwer: "Harry", inner: "Ken", boerin: "Martine", moeder: "Johanna", vluchter: "Rachid", voerman: "Dirk", gokker: "Don" };
const VREEMDE = "Thijs";
// wie je overvalt, per gebied en per soort
const ROVER = { woud: "Beren", noviomagus: "Rachid", castellum: "Ronald", venen: "Ridge", dorp: "Don", kust: "Dennis", hoogland: "Emile", rijn: "Wouter", colonia: "Alexander", vetera: "Hans" };
const BOOS = { romein: "Peter", germaan: "Floris" }, OUDE_BEKENDE = "Jerry";
// wie er praat in een missie
const MISSIE = { tuniek: "Dirk", rovers: "Beren", gokschuld: "Okafor", zwaard: "Berend", wacht: "Thomas", fles: "Ed", waterval: "Ron", drinkgelag: "Jim", wolf: "Willem", veteranen: "Maikel", zegel: "Sidney", tempel: "Berend" };

const zegt = (stem) => (tekst) => ({ stem: /^"[^"]*"$/.test(tekst) ? stem : VERTELLER, tekst });
// een missie kan per save iets anders vertellen (data/missies.js: lees): alle manieren
const SAVES = [{}, { hrodulf: "naakt" }, { hrodulf: "lompen" }, { gaius: "zilver" }, { gaius: "weiger" }].map((keuzes) => ({ keuzes, voortgang: {} }));
const alle = (v) => (typeof v === "function" ? SAVES.flatMap((s) => v(s)) : [v ?? []].flat());
const teksten = (v) => (typeof v === "string" ? [v] : Object.values(v ?? {}));

export function bijRegels() {
  const opties = (V) => Object.values(V.opties);
  return [
    ...Object.values(ONDERWEG).flatMap((W) => [...W.tekst, ...opties(W).flatMap((O) => [...O.na, ...(O.mis?.na ?? [])])].map(zegt(WEG[W.wie] ?? VREEMDE))),
    ...Object.entries(MISSIES).flatMap(([id, M]) => [M.intro, M.klaarTekst].flatMap(alle).map(zegt(MISSIE[id] ?? VREEMDE))),
    ...[...Object.values(RAIDS), DUEL].flatMap((R) => R.intro).map(zegt(VREEMDE)), ...Object.values(MONSTERS).flatMap((M) => M.intro ?? []).map(zegt(VREEMDE)),
    ...Object.entries(INTRO).flatMap(([g, l]) => l.flat().map(zegt(ROVER[g]))), ...Object.entries(WRAAK).flatMap(([k, W]) => W.intro.flat().map(zegt(BOOS[k]))), ...VETE.flat().map(zegt(OUDE_BEKENDE)),
    ...Object.values(KEUZES).flatMap((K) => teksten(K.terug)).map(zegt(VERTELLER)),
    ...[...Object.values(VRAGEN).flatMap((G) => Object.values(G)), ...Object.values(ONDERLING)].flatMap(opties).map((O) => ({ stem: DOET.test(O.tekst) ? VERTELLER : JIJ, tekst: O.tekst })),
  ];
}
