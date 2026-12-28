// Je vaste makkers vanaf Castellum (VERHAAL.md, hoofdstuk 5): een Romeinse jongen, de veteraan Decimus en een
// twijfelende Germaan. Wie dat zijn, volgt uit je keuzes (save.keuzes) en staat dus nergens los bewaard.
// Puur: ook voor de server. Elke makker is een vechter zoals in data/verhaal.js, zodat hij kan meevechten.
import { WOUD, STAD } from "./verhaal.js";

const ijzer = (id, rest = {}) => ({ id, stof: "ijzer", ...rest });
const schild = { id: "scutum", kleur: "#b8323a", kleur2: "#e8b830" };
const plunje = { boven: { id: "tuniek", kleur: "#8a3a3a", trim: "#c9b48e" }, onder: { id: "lendendoek", kleur: "#c9b48e" }, schoenen: { id: "laarzen" } };
const mee = { hp: 100, sta: 66, kracht: 7, beh: 7, pantser: 1, charisma: 3, blok: 0.3 };
const { helm: _kap, wapen: _w, schild: _s, ...gerulfPlunje } = WOUD[3].uitrusting;

export const MAKKERS = {
  titus: { ...STAD[0], naam: "Titus", titel: "Je makker, bakt het brood", baas: false, uitrusting: { ...plunje, helm: ijzer("brons"), pantser: ijzer("malien"), wapen: ijzer("gladius"), schild }, stats: mee },
  felix: {
    naam: "Felix", titel: "Je makker, een rekruut", stem: "Leon",
    ch: { huid: 4, lengte: 1, buik: 0, schouders: 0 }, haar: { id: "krullen", kleur: "#5a3a24" }, baard: { id: "geen" },
    uitrusting: { ...plunje, helm: ijzer("brons"), pantser: ijzer("malien"), wapen: ijzer("gladius"), schild }, stats: mee,
  },
  decimus: {
    naam: "Decimus", titel: "Je makker, de veteraan", stem: "Michael",
    ch: { huid: 4, lengte: 1, buik: 1, schouders: 2 }, haar: { id: "kalend", kleur: "#b8b4ae" }, baard: { id: "stoppel" },
    uitrusting: { ...plunje, helm: ijzer("galea"), pantser: ijzer("malien"), benen: ijzer("ocreae"), wapen: ijzer("gladius"), schild }, stats: { ...mee, hp: 110, kracht: 8 },
  },
  gerulf: { ...WOUD[3], naam: "Gerulf", titel: "Je makker, ooit Wolfshoofd", baas: false, fases: [], uitrusting: { ...gerulfPlunje, boven: { id: "lang", kleur: "#6a5a3a", trim: "#3a3a3a" }, wapen: ijzer("bijl"), schild: { id: "rond", stof: "ijzer", patroon: "ring", kleur: "#3a3a3a", kleur2: "#8a1e24" } }, stats: { ...mee, kracht: 8 } },
  tammo: {
    naam: "Tammo", titel: "Je makker, van de overkant", stem: "Jamie",
    ch: { huid: 1, lengte: 1, buik: 0, schouders: 1 }, haar: { id: "staart", kleur: "#d9b46a" }, baard: { id: "snor" },
    uitrusting: { ...plunje, onder: { id: "ruit", kleur: "#6a5a3a" }, pantser: { id: "leer", stof: "ijzer" }, wapen: ijzer("hasta"), schild: { id: "rond", stof: "ijzer", patroon: "half", kleur: "#6a5a3a", kleur2: "#d9b44a" } }, stats: mee,
  },
  ebbo: {
    naam: "Ebbo", titel: "Je makker, zegt niets", stem: "Bram",
    ch: { huid: 2, lengte: 2, buik: 1, schouders: 2 }, haar: { id: "opgeschoren", kleur: "#8a5a30" }, baard: { id: "lang" },
    uitrusting: { ...plunje, onder: { id: "broek", kleur: "#4a3a2a" }, pantser: { id: "leer", stof: "ijzer" }, wapen: ijzer("bijl"), schild: { id: "rond", stof: "ijzer", patroon: "effen", kleur: "#2f5d8a", kleur2: "#e4dcc6" } }, stats: { ...mee, kracht: 8 },
  },
};
for (const T of Object.values(MAKKERS)) T.streek = "castellum";      // in legerplunje (data/stijlen.js)

// Zonder keuze (een oude save) leeft Titus nog, en is Gerulf er niet bij.
export const romein = (save) => (save.keuzes?.titus === "doden" ? "felix" : "titus");
// De Germaan die in het begin je makker is (en de dief blijkt), en die van nu: na verraad neemt Ebbo zijn plek in.
export const dief = (save) => (save.keuzes?.gerulf === "laten" ? "gerulf" : "tammo");
export const germaan = (save) => (save.keuzes?.dief === "verraden" ? "ebbo" : dief(save));
