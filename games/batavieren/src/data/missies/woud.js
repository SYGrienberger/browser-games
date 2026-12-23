// Zijmissie van het woud (velden: data/missies.js): hoe het verdergaat met Hrodulf, de kale man uit de proloog.
// Gaf je hem zijn lompen terug, dan wil hij een betere tuniek. Liet je hem naakt lopen, dan wil hij wraak.
import { gekozen } from "../../spel/keuzes.js";

const kaal = (rest) => ({
  titel: "Heeft het koud", haar: { id: "kaal", kleur: "#4a3226" }, baard: { id: "stoppel" }, ...rest,
  uitrusting: { onder: { id: "lendendoek", kleur: "#a08a5a" }, boven: { id: "bloot" }, schoenen: { id: "blootsvoets" }, wapen: { id: "knuppel" }, ...rest.uitrusting },
  stats: { hp: 38, sta: 46, kracht: 3, beh: 4, pantser: 0, charisma: 1, blok: 0.75, ...rest.stats },
});
const HRODULF = { naam: "Kale Hrodulf", ch: { huid: 5, lengte: 2, buik: 2, schouders: 2 }, baard: { id: "lang" } };       // zoals in data/verhaal.js (bosman)
const lompen = kaal({ ...HRODULF, uitrusting: { boven: { id: "mouwloos", kleur: "#6a5a3a", trim: "#4a3a2a" } } });
const wrok = [kaal(HRODULF), kaal({ naam: "Neef Radulf", titel: "Uit medeleven ook naakt", ch: { huid: 5, lengte: 2, buik: 0, schouders: 0 }, stats: { hp: 34 } })];
const baders = [
  kaal({ naam: "Natte Aulus", titel: "Alleen een helm", ch: { huid: 3, lengte: 1, buik: 2, schouders: 1 }, haar: { id: "kort", kleur: "#2e2624" }, uitrusting: { helm: { id: "brons" } }, stats: { hp: 46 } }),
  kaal({ naam: "Natte Gnaeus", titel: "Alleen een schild", ch: { huid: 4, lengte: 0, buik: 1, schouders: 1 }, haar: { id: "kort", kleur: "#4a3020" }, uitrusting: { schild: { id: "scutum", stof: "koper", kleur: "#c8323c", kleur2: "#e8b830" } }, stats: { hp: 44, blok: 0.3 } }),
];
const wraak = (save) => gekozen(save, "hrodulf") === "naakt";

export const WOUDMISSIES = {
  tuniek: {
    naam: "De tuniek van Hrodulf", gebied: "woud", icoon: "boven", baan: 9,
    tekst: "Bij de omgevallen eik klappertandt iemand. Je kent dat kale hoofd.",
    open: (save) => (save.voortgang.woud ?? 0) >= 2 && !!gekozen(save, "hrodulf"),
    ploeg: (save) => (wraak(save) ? { vijanden: wrok } : { bondgenoten: [lompen], vijanden: baders }),
    intro: (save) => (wraak(save)
      ? ["Achter de omgevallen eik springt Hrodulf tevoorschijn. Hij draagt nog steeds niets.", "\"Weet je nog, Batavier? Ik wel. Ik heb het elke nacht koud gehad!\"", "Naast hem staat zijn neef. Die draagt ook niets. Uit medeleven."]
      : ["Op de omgevallen eik zit Hrodulf te bibberen. Zijn lompen zijn vooral gaten.", "\"Zie je die rode tunieken aan die tak? Twee Romeinen zijn aan het baden. Ze missen er vast geen.\"", "Ze missen er wel een. De een komt het water uit met alleen een helm, de ander met alleen een schild."]),
    beloning: { goud: 120, kist: "woudkist" },
    klaarTekst: (save) => (wraak(save)
      ? "\"Goed. Jij wint. Alweer.\" Hrodulf niest. Je geeft hem je oude deken. Hij huilt een beetje. Van de kou, zegt hij."
      : "Hrodulf loopt weg in een rode tuniek. Bij de weg roept een officier dat hij een greppel moet graven. Hij doet het nog ook."),
  },
};
