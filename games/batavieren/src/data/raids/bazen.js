// De vier raids met een baas uit het verhaal (velden: data/raids.js). Elke raid heeft een eigen kist
// (data/kisten.js) met een legendarisch stuk dat je nergens anders vindt.
import { MONSTERS } from "../monsters.js";
import { vechter } from "../gebied/niveau.js";
import { sterker } from "../missies.js";

const klaar = (gebied, n) => (save) => (save.voortgang[gebied] ?? 0) >= n;
// per speler erbij groeit hij mee, en slaat hij harder: samen sta je immers sterker (SAMEN in spel/strijd.js)
const baas = (id, nr, maal, beh, kracht) => (n) => { const M = MONSTERS[id]; return [sterker({ ...M, stats: { ...vechter(nr, maal, { kracht, beh }).stats, charisma: M.stats.charisma, blok: M.stats.blok } }, (0.1 + 0.5 * n), (n - 2) * 9)]; };

export const BAASRAIDS = {
  moerwortel: {
    naam: "Moerwortel", gebied: "venen", icoon: "veenreus", bg: "/bg/venen-poel.webp", level: 40, min: 2, max: 4, baan: 13,
    tekst: "De veenreus is teruggegroeid. Neem een bijl mee: wie vastzit in zijn wortels, moet losgehakt worden.",
    open: klaar("venen", 5), vijanden: baas("moerwortel", 4, 3.9, -4, -1),
    intro: ["Je had hem verslagen. Maar onkruid, daar kom je nooit van af.", "Moerwortel trekt zich uit de poel. Dit keer heeft hij wortels tot in de hemel."],
    beloning: { goud: 700, kist: "moerkist" },
  },
  wadworm: {
    naam: "De Wadworm", gebied: "kust", icoon: "worm", bg: "/bg/kust-wad.webp", level: 60, min: 2, max: 4, baan: 13,
    tekst: "Er is al een maand geen buit in zijn bek gegooid. Neem een zwaard mee, voor wie wordt opgeslokt.",
    open: klaar("kust", 5), vijanden: baas("wadworm", 6, 4.0, -5, 1),
    intro: ["Het water trekt zich terug, veel te ver. Vissen liggen te spartelen op het zand.", "Dan komt het wad overeind."],
    beloning: { goud: 1400, kist: "wadkist" },
  },
  nidhogg: {
    naam: "Nidhögg", gebied: "rijn", icoon: "drakenoog", bg: "/bg/rijn-toren.webp", level: 80, min: 2, max: 4, baan: 15,
    tekst: "De draak bij de toren slaapt niet meer. Een speer gaat tussen zijn schubben door. Al het andere ketst af.",
    open: klaar("rijn", 4), vijanden: baas("nidhogg", 8, 2.6, -7, -8),
    intro: ["De toren van Veleda staat leeg. Nidhögg ligt eromheen als een muur die ademt.", "Hij knaagt al sinds het begin van de tijd. Vandaag heeft hij trek in iets anders."],
    beloning: { goud: 3000, kist: "drakenkist" },
  },
  magusanus: {
    naam: "Magusanus", gebied: "vetera", icoon: "donder", bg: "/bg/vetera-tempel.webp", level: 100, min: 2, max: 4, baan: 15,
    tekst: "De god van de Bataven wil weten of zijn volk nog kan vechten. Ga niet naast elkaar staan: zijn bliksem springt over.",
    open: klaar("vetera", 5), vijanden: baas("magusanus", 10, 3.5, -7, -10),
    intro: ["Het beeld in de tempel is weg. Er staan alleen nog twee voetafdrukken in het marmer.", "\"Bataven,\" zegt de donder. \"Laat eens zien.\""],
    beloning: { goud: 6500, kist: "godenkist" },
  },
};
