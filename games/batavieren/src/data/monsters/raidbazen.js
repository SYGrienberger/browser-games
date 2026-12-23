// De vier raidbazen (VERHAAL.md, hoofdstuk 7). In het verhaal versla je er drie als baas van hun gebied
// (data/verhaal/<gebied>.js geeft ze hun waarden), daarna komen ze terug als raid (data/raids/bazen.js).
// Hun aanvallen: spel/vaardigheden/bazen.js; hoe ze eruitzien: spel/raidbazen/. Velden: data/monsters.js.
import { stuk } from "../../spel/regels.js";

const huid = (naam, weer, dekt = { romp: 1, hoofd: 0.6, armen: 0.9, benen: 0.9 }) => [stuk("schubben", { naam, plek: "huid", vast: true, dekt, weer })];
const BEEST = { baas: true, grootte: 3, brein: "beest", niet: ["schop", "uitdagen", "renvooruit", "renterug"] };
const vuisten = (naam, schade, rest) => ({ naam, cat: "klauw", schade, bereik: 1, soort: "slag", door: 0.15, breek: 2, schild: 0.25, krit: 0.05, verdoof: 0.05, ...rest });

export const RAIDBAZEN = {
  moerwortel: {
    ...BEEST, naam: "Moerwortel", titel: "De veenreus", monster: "moerwortel", kleur: "#4a5a2e",
    stats: { hp: 430, sta: 100, kracht: 12, beh: 5, charisma: 0, blok: 0.6 },
    W: vuisten("Vuisten van wortel", [10, 16], { delen: { stomp: 1 } }),
    stukken: huid("Wortels en modder", { snij: 0.1, doorboor: 0.4, stomp: 0.35, vuur: 0 }),       // hakken helpt, prikken niet
    vaardigheden: ["wortelgreep", "gifvuist", "moeraskuil", "wegzinken"],
    fases: [{ onder: 0.5, naam: "HET VEEN KOMT OMHOOG", tekst: "Moerwortel trekt een halve boom uit de grond. Met de grond eraan.", stats: { kracht: 2 }, herstel: true }],
    intro: ["De poel borrelt. Dan komt de grond omhoog, en hij blijft komen."], beloning: 430,
  },
  wadworm: {
    ...BEEST, naam: "De Wadworm", titel: "Honger onder het zand", monster: "wadworm", kleur: "#a8765a",
    stats: { hp: 640, sta: 110, kracht: 17, beh: 8, charisma: 0, blok: 0.6 },
    W: vuisten("Een bek vol tanden", [12, 19], { delen: { doorboor: 0.6, snij: 0.4 } }),
    stukken: huid("Taaie ringen", { snij: 0.15, doorboor: 0.15, stomp: 0.45, vuur: 0.2 }),          // knotsen veren terug
    vaardigheden: ["opslokken", "vloedgolf", "wurggreep", "waterkanon"],
    fases: [{ onder: 0.5, naam: "DE VLOED KOMT OP", tekst: "Het water stijgt tot je knieën. De worm vindt dat heerlijk.", stats: { kracht: 2 }, herstel: true }],
    intro: ["Het zand trilt. Iets heel groots heeft honger."], beloning: 900,
  },
  nidhogg: {
    ...BEEST, naam: "Nidhögg", titel: "Knaagt aan de wereld", monster: "nidhogg", kleur: "#3a2a4a",
    stats: { hp: 900, sta: 120, kracht: 24, beh: 11, charisma: 0, blok: 0.6 },
    W: vuisten("Klauwen en tanden", [15, 24], { delen: { snij: 0.6, doorboor: 0.4 } }),
    stukken: huid("Zwarte schubben", { snij: 0.45, doorboor: 0.2, stomp: 0.25, vuur: 0.8 }),         // een speer gaat ertussen
    vaardigheden: ["duikvlucht", "vuurzee", "hemelworp", "vleugelstorm"],
    fases: [
      { onder: 0.55, naam: "DE WORTELS BRANDEN", tekst: "Nidhögg stijgt op. De toren verdwijnt achter zijn vleugels.", stats: { kracht: 2 }, herstel: true },
      { onder: 0.2, naam: "HET EINDE VAN DE WERELD", tekst: "De draak haalt adem. Zelfs het vuur houdt de zijne in.", stats: { kracht: 2 }, herstel: true },
    ],
    intro: ["Tussen de wortels gaat een oog open. Het is groter dan jij."], beloning: 2400,
  },
  magusanus: {
    ...BEEST, naam: "Magusanus", titel: "De god met de knots", monster: "magusanus", kleur: "#d9a441",
    stats: { hp: 1250, sta: 140, kracht: 30, beh: 15, charisma: 9, blok: 0.5 },
    W: vuisten("De knots van een god", [19, 30], { delen: { stomp: 0.8, vuur: 0.2 }, verdoof: 0.1 }),
    stukken: huid("De huid van een leeuw", { snij: 0.4, doorboor: 0.35, stomp: 0.2, vuur: 0.5 }),
    vaardigheden: ["donderslag", "hemelvuur", "knotsworp", "leeuwensprong"],
    fases: [
      { onder: 0.6, naam: "DE GOD LACHT", tekst: "\"Eindelijk,\" zegt Magusanus. \"Eindelijk eens iemand die niet knielt.\"", stats: { kracht: 2 }, herstel: true },
      { onder: 0.25, naam: "DE HEMEL OPEN", tekst: "De god gooit zijn leeuwenhuid af. Het wordt dag, midden in de nacht.", stats: { kracht: 3, beh: 1 }, herstel: true },
    ],
    intro: ["Het beeld in de tempel haalt adem."], beloning: 4000,
  },
};
