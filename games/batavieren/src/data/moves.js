// Moves: vaardigheden die je onderweg leert (niet van je wapen). Je neemt er hoogstens MAX_GEKOZEN mee en kiest zelf
// welke. Elke move vraagt iets van je uitrusting (eis): draag je dat niet, dan doet hij niet mee.
//
//   MOVESETS[id] = { naam, icoon, kleur, uitleg, moves: [vaardigheid-ids], aanpassingen: [...] }
//     de moves zelf staan in spel/vaardigheden/ (met set: id). De aanpassingen (spel/kenmerken.js) gelden zolang je
//     een move uit de set meeneemt die bij je uitrusting past. Geen klassen: combineer wat je wilt.
//   BRONNEN[move] = { gebied, n | missie, waar, les }  of  { golf, waar, les }
//     waar je hem leert: van tegenstander n in het verhaal van een gebied, van een missie, of van een golf in
//     Overleven. Spreuken ook van { gebied, vrij } (zoveel vrije gevechten gewonnen), { gebied, raid } of { gebied, rol }
//     (een rol kopen, voor zoveel sestertii: de handeling leer). waar: in woorden (het scherm Moves); les: wat je erbij hoort als je hem leert.
//
// Wat je geleerd hebt, volgt uit je voortgang (spel/moves.js: verdiend): een nieuwe bron geldt dus ook voor wie er al
// langs is geweest, en de server rekent het zelf na. De spreuken en hun scholen: moves/spreuken.js. Een nieuwe move: docs/toevoegen.md.
import { SPREUKBRONNEN, SCHOLEN } from "./moves/spreuken.js";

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
    moves: ["vuurbal", "bliksemschicht", "zielendief", "wintergreep", "ravenzwerm", "levenslied", "wortelstrik", ...Object.keys(SPREUKBRONNEN)],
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

export const BRONNEN = {
  // het Woud
  speerdans: { gebied: "woud", n: 2, waar: "Het Woud: Lucius de deserteur", les: "Zo hield Lucius drie wolven tegelijk van zijn lijf." },
  bijlworp: { gebied: "woud", missie: "rovers", waar: "Het Woud, missie Rovers in de nacht", les: "Je raapt de bijl op die net langs je oor vloog. Hij ligt goed in de hand." },
  berserkergang: { gebied: "woud", n: 3, waar: "Het Woud: de baas, Gerulf Wolfshoofd", les: "Gerulf lacht met bloed op zijn tanden. Nu weet je hoe dat voelt." },
  // Noviomagus
  handpalm: { gebied: "noviomagus", missie: "gokschuld", waar: "Noviomagus, missie De gokschuld van Gaius", les: "Een stille broeder keek toe. Hij laat je zien wat een open hand kan." },
  vuurbal: { gebied: "noviomagus", missie: "draak", waar: "Noviomagus, missie De draak van de Veluwe", les: "In de as ligt een kooltje dat niet uitgaat. Het luistert naar je." },
  aardbeving: { gebied: "noviomagus", n: 3, waar: "Noviomagus: de baas, Ursus", les: "Zelfs de tribune schudde als Ursus sloeg. Nu bij jou ook." },
  // Castellum
  schildstoot: { gebied: "castellum", n: 0, waar: "Castellum: Servius", les: "Een schild is ook een wapen, zegt Servius, en spuugt een tand uit." },
  bloedhaal: { gebied: "castellum", n: 1, waar: "Castellum: Wulfric", les: "Wulfric doet het nog één keer voor, heel langzaam, met zijn lange zwaard." },
  stormram: { gebied: "castellum", n: 3, waar: "Castellum: de baas, Rufus", les: "Wie zo zwaar is, hoeft alleen maar te rennen." },
  // de Venen
  pijlenregen: { gebied: "venen", n: 1, waar: "De Venen: Pullo", les: "Pullo wijst omhoog. Daar kijkt nooit iemand." },
  levenslied: { gebied: "venen", missie: "lichtje", waar: "De Venen, missie Het laatste lichtje", les: "Het lichtje dooft, maar het lied blijft in je hoofd zitten." },
  wortelstrik: { gebied: "venen", n: 3, waar: "De Venen: Moeder Wiske", les: "Moeder Wiske stopt een zwarte wortel in je hand. Hij beweegt." },
  // het Dorp
  zielendief: { gebied: "dorp", missie: "put", waar: "Het Dorp, missie Wat er in de put ligt", les: "Wat in de put lag, had honger. Nu weet je hoe het at." },
  wervelschop: { gebied: "dorp", n: 2, waar: "Het Dorp: de derde tegenstander", les: "Een draai te veel, dacht hij. Een draai precies genoeg, weet jij nu." },
  // de rest
  bliksemschicht: { gebied: "kust", n: 3, waar: "De Kust: Okke", les: "Okke riep de storm. De storm luistert nu ook naar jou." },
  wintergreep: { gebied: "hoogland", n: 1, waar: "Het Hoogland: Oude Gunna", les: "Gunna blaast in je handen. Ze worden nooit meer helemaal warm." },
  ravenzwerm: { gebied: "rijn", missie: "wolf", waar: "Over de Rijn, missie De held op de heuvel", les: "Drie raven volgen je de heuvel af. Ze wachten op je teken." },
  schaduwsprong: { gebied: "colonia", n: 1, waar: "Colonia: de tweede tegenstander", les: "Je zag hem pas toen hij alweer weg was. Dat kun jij nu ook." },
  drukpunt: { gebied: "vetera", n: 0, waar: "Vetera: de eerste tegenstander", les: "Twee vingers, onder het oor. Meer hoeft niet." },
  ...SPREUKBRONNEN,
  ijzerenadem: { golf: 5, waar: "Overleven: versla golf 5", les: "Vijf golven. Je leert ademen terwijl je vecht." },
  vuistenregen: { golf: 10, waar: "Overleven: versla golf 10", les: "Tien golven, en je vuisten vragen niet meer om toestemming." },
};

// Zoveel moves neem je mee een gevecht in (naast wat je wapen kan).
export const MAX_GEKOZEN = 3;
