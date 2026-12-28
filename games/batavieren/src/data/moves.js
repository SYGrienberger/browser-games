// Moves: vaardigheden die je onderweg leert (niet van je wapen). Je neemt er hoogstens MAX_GEKOZEN mee en kiest zelf
// welke. Elke move vraagt iets van je uitrusting (eis): draag je dat niet, dan doet hij niet mee.
//
//   MOVESETS[id] = { naam, icoon, kleur, uitleg, moves: [vaardigheid-ids], aanpassingen: [...] }
//     de moves zelf staan in spel/vaardigheden/ (met set: id). De aanpassingen (spel/kenmerken.js) gelden zolang je
//     een move uit de set meeneemt die bij je uitrusting past. Geen klassen: combineer wat je wilt.
//   BRONNEN[move] = { gebied, n?, les }
//     gebied: waar de move thuishoort. n: van tegenstander n uit het verhaal van dat gebied leer je hem (moves/leermeesters.js);
//     zonder n verkoopt een reiziger hem, soms, in een willekeurig kamp (spel/reiziger.js). les: wat je erbij hoort.
//
// Een move is zeldzaam: je leert er een of twee per gebied. Wat je kent en hoe goed (elke move heeft een eigen level, dat stijgt als je
// hem gebruikt), staat in save.moves (spel/moves.js). De scholen van de spreuken: moves/spreuken.js. Een nieuwe move: docs/toevoegen.md.
import { SCHOLEN } from "./moves/spreuken.js";
import { LEERMEESTERS } from "./moves/leermeesters.js";
import { RECEPTEN } from "../spel/vaardigheden/spreuken/scholen.js";

export { SCHOLEN };
export const MOVESETS = {
  wapenkunst: {
    naam: "Wapenkunsten", icoon: "zwaard", kleur: "#c3cbd4",
    uitleg: "Voor elke soort wapen één kunst. Wissel je van wapen, dan wissel je van kunst.",
    moves: ["speerdans", "bloedhaal", "aardbeving", "bijlworp"], aanpassingen: [],
  },
  list: {
    naam: "Krijgslisten", icoon: "schild", kleur: "#d98a3a",
    uitleg: "Met of zonder schild, licht of zwaar gepantserd: bij elke manier van vechten hoort een list.",
    moves: ["schildstoot", "stormram", "schaduwsprong", "pijlenregen", "berserkergang"], aanpassingen: [],
  },
  spreuk: {
    naam: "Spreuken", icoon: "vuur", kleur: "#b86ae8",
    uitleg: "Oude krachten, tien scholen. Charisma maakt ze wat sterker, zwaar pantser maakt ze duurder.",
    moves: ["vuurbal", "bliksemschicht", "zielendief", "wintergreep", "ravenzwerm", "levenslied", "wortelstrik", ...Object.values(RECEPTEN).flatMap((L) => Object.keys(L))],
    aanpassingen: [{ kenmerk: "spreuk", kost: 1.3, als: "zwaarGepantserd" }],
  },
  monnik: {
    naam: "De open hand", icoon: "vuist", kleur: "#e8b830",
    uitleg: "Vechtkunst van de stille broeders, zonder zwaar pantser: stoten, trappen en ademhaling. Beter met behendigheid en met blote handen.",
    moves: ["handpalm", "wervelschop", "drukpunt", "vuistenregen", "ijzerenadem"],
    aanpassingen: [
      { kenmerk: "martiaal", schade: 1.15 },
      { kenmerk: "martiaal", kans: 0.06, als: "zonderWapen" },
      { kenmerk: "aanval", schade: 1.35, als: "zonderWapen" },
      { kenmerk: "schop", schade: 1.25 },
    ],
  },
};

// Waar de oudste moves thuishoren, en wat je hoort als je hem leert. De spreuken met een recept: hun school, en hun eigen tekst.
const THUIS = {
  speerdans: ["woud", "Zo hield Lucius drie wolven tegelijk van zijn lijf."],
  bijlworp: ["woud", "Je raapt de bijl op die net langs je oor vloog. Hij ligt goed in de hand."],
  berserkergang: ["woud", "Gerulf lacht met bloed op zijn tanden. Nu weet je hoe dat voelt."],
  handpalm: ["noviomagus", "Een stille broeder keek toe. Hij laat je zien wat een open hand kan."],
  vuurbal: ["noviomagus", "In de as ligt een kooltje dat niet uitgaat. Het luistert naar je."],
  aardbeving: ["noviomagus", "Zelfs de tribune schudde als Ursus sloeg. Nu bij jou ook."],
  schildstoot: ["woud", "Een schild is ook een wapen, zegt Lucius. Dat was het enige nuttige dat ze hem in het leger leerden."],
  bloedhaal: ["castellum", "Wulfric doet het nog één keer voor, heel langzaam, met zijn lange zwaard."],
  stormram: ["castellum", "Wie zo zwaar is, hoeft alleen maar te rennen."],
  pijlenregen: ["venen", "Pullo wijst omhoog. Daar kijkt nooit iemand."],
  levenslied: ["venen", "Het lichtje dooft, maar het lied blijft in je hoofd zitten."],
  wortelstrik: ["venen", "Moeder Wiske stopt een zwarte wortel in je hand. Hij beweegt."],
  zielendief: ["dorp", "Wat in de put lag, had honger. Nu weet je hoe het at."],
  wervelschop: ["dorp", "Een draai te veel, dacht hij. Een draai precies genoeg, weet jij nu."],
  bliksemschicht: ["kust", "Okke riep de storm. De storm luistert nu ook naar jou."],
  wintergreep: ["hoogland", "Gunna blaast in je handen. Ze worden nooit meer helemaal warm."],
  ravenzwerm: ["rijn", "Drie raven volgen je de heuvel af. Ze wachten op je teken."],
  schaduwsprong: ["colonia", "Je zag hem pas toen hij alweer weg was. Dat kun jij nu ook."],
  drukpunt: ["vetera", "Twee vingers, onder het oor. Meer hoeft niet."],
  ijzerenadem: ["kust", "Vijf golven. Je leert ademen terwijl je vecht."],
  vuistenregen: ["colonia", "Tien golven, en je vuisten vragen niet meer om toestemming."],
};
const van = Object.fromEntries(Object.entries(LEERMEESTERS).flatMap(([gebied, L]) => Object.entries(L).map(([n, id]) => [id, { gebied, n: +n }])));
export const BRONNEN = Object.fromEntries([
  ...Object.entries(THUIS).map(([id, [gebied, les]]) => [id, { gebied, les, ...van[id] }]),
  ...Object.entries(RECEPTEN).flatMap(([gebied, L]) => Object.entries(L).map(([id, R]) => [id, { gebied, les: R.tekst, ...van[id] }])),
]);

// Zoveel moves neem je mee een gevecht in (naast wat je wapen kan).
export const MAX_GEKOZEN = 2;
