// Missies: gevechten die je maar één keer kunt winnen (daarna staat er een vlag in de save, zie
// spel/vlaggen.js). Je vindt ze op de kaart van hun gebied (data/plaatsen.js) en ze
// worden gespeeld als spelmodus "missie" (data/modi/missie.js).
//
// Een missie:
//   naam, tekst          op de kaart en voor het gevecht
//   gebied               in welk gebied (en waar je vecht: achtergrond, publiek)
//   icoon                een eigen icoon (ui/pixel/missies.js), dat geen andere missie of raid heeft
//   open(save)           vanaf wanneer je hem op de kaart vindt
//   ploeg(save)          wie er vechten: { vijanden: [tegenstander …], bondgenoten: [… (AI, aan jouw kant)] }
//                        (een tegenstander zoals in data/verhaal.js of een monster uit data/monsters.js)
//   baan                 (optioneel) aantal vakken
//   intro                regels voor de verteller aan het begin
//   beloning             { goud, item?: { basis, zeldzaam?, niveau?, mods? } } (item: een nieuw exemplaar)
//                        kist?: een kist uit data/kisten.js
//   klaarTekst           wat de verteller zegt als het gelukt is
//   bg                   (optioneel) een eigen achtergrond; anders die van het vrij spel
// tekst, intro en klaarTekst mogen ook een functie van de save zijn (lees() maakt er tekst van): wat er gezegd wordt,
// hangt dan af van je keuzes. Grotere missies staan per gebied in data/missies/.
// Een nieuwe missie = een regel hier en een plek in data/plaatsen.js. De kaart, het gevecht en de vlag gaan vanzelf.
import { STAD } from "./verhaal.js";
import { MONSTERS } from "./monsters.js";
import { WOUDMISSIES } from "./missies/woud.js";
import { STADMISSIES } from "./missies/noviomagus.js";
import { LEGERMISSIES } from "./missies/castellum.js";
import { NOORDMISSIES } from "./missies/noord.js";
import { OVERRIJNMISSIES } from "./missies/overrijn.js";

export const lees = (v, save) => (typeof v === "function" ? v(save) : v);

const rover = (naam, wapen, kleur, huid) => ({
  naam, titel: "Struikrover", streek: "woud", ch: { huid, lengte: 1, buik: 1, schouders: 1 }, haar: { id: "lang", kleur: "#3a2a1a" }, baard: { id: "kort" },
  uitrusting: { boven: { id: "mouwloos", kleur, trim: "#3a2a1a" }, onder: { id: "broek", kleur: "#4a3a2a" }, schoenen: { id: "windsels" }, helm: { id: "kap" }, wapen: { id: wapen } },
  stats: { hp: 38, sta: 50, kracht: 3, beh: 3, pantser: 0, charisma: 1, blok: 0.75 },
});
export const legionair = (naam, wapen) => ({
  naam, titel: "Legionair", streek: "castellum", ch: { huid: 3, lengte: 1, buik: 1, schouders: 2 }, haar: { id: "kort", kleur: "#2e2624" }, baard: { id: "stoppel" },
  uitrusting: { boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, pantser: { id: "lorica" }, helm: { id: "galea" }, wapen: { id: wapen }, schild: { id: "scutum", kleur: "#c8323c", kleur2: "#e8b830" } },
  stats: { hp: 62, sta: 60, kracht: 5, beh: 5, pantser: 0, charisma: 2, blok: 0.3 },
});
// Dezelfde vijand met × leven en + kracht (tegen een ploeg: samen sta je sterker, SAMEN in spel/strijd.js).
export const sterker = (V, hp, kracht = 0) => ({ ...V, stats: { ...V.stats, hp: Math.round(V.stats.hp * hp), kracht: V.stats.kracht + kracht } });
const batavier = {
  naam: "Hilde", titel: "Batavische strijdster", streek: "woud", ch: { huid: 1, lengte: 1, buik: 0, schouders: 1 }, haar: { id: "vlecht", kleur: "#e8c060" }, baard: { id: "geen" },
  uitrusting: { boven: { id: "lang", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#d9b44a" }, schoenen: { id: "laarzen" }, pantser: { id: "wambuis" }, wapen: { id: "framea", stof: "brons" }, schild: { id: "rond", stof: "brons", patroon: "zon", kleur: "#3f8f46", kleur2: "#d9b44a" } },
  stats: { hp: 64, sta: 60, kracht: 5, beh: 5, pantser: 0, charisma: 3, blok: 0.45 },
};

export const MISSIES = {
  ...WOUDMISSIES,
  rovers: {
    naam: "Rovers in de nacht", gebied: "woud", icoon: "dolken",
    tekst: "Twee rovers van Gerulfs bende zijn ontsnapt en overvallen reizigers. Jij tegen hen allebei.",
    open: (save) => (save.voortgang.woud ?? 0) >= 4,
    ploeg: () => ({ vijanden: [rover("Ragnar", "steenbijl", "#5a4a3a", 2), rover("Eik", "steenknots", "#3a4a2a", 4)] }),
    intro: ["Het is donker in het woud. Tussen de bomen bewegen twee schaduwen.", "\"Daar is hij. Die heeft onze hoofdman verslagen.\""],
    beloning: { goud: 200, kist: "woudkist" },
    klaarTekst: "De rovers vluchten het woud uit. De reizigers kunnen weer veilig over het pad.",
  },
  ...STADMISSIES,
  draak: {
    naam: "De draak van de Veluwe", gebied: "noviomagus", icoon: "draak",
    tekst: "Boeren vertellen over een draak in de heide. Ursus, je oude tegenstander, en Hilde gaan met je mee. Alleen red je het niet.",
    open: (save) => (save.voortgang.noviomagus ?? 0) >= 4,
    baan: 13,
    ploeg: () => ({ bondgenoten: [{ ...STAD.at(-1), titel: "Je bondgenoot", fases: [] }, batavier], vijanden: [sterker(MONSTERS.draak, 1.7)] }),
    intro: MONSTERS.draak.intro,
    beloning: { goud: 600, item: { basis: "drakentand", zeldzaam: "legendarisch", mods: [{ id: "drakenvuur" }] } },
    klaarTekst: "De draak valt. Uit zijn bek trek je een tand, zo lang als een zwaard en nog warm.",
  },
  ...LEGERMISSIES, ...NOORDMISSIES, ...OVERRIJNMISSIES,
};
export const missiesIn = (save, gebied) => Object.entries(MISSIES).filter(([, m]) => m.gebied === gebied && m.open(save)).map(([id, m]) => ({ id, ...m }));
