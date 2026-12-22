// De zijmissies van Castellum (velden: data/missies.js). De tweede staat pas op de kaart als je de eerste deed,
// en geeft het enige Zwaard van de Laatste Wacht dat er is.
import { heeftVlag } from "../../spel/vlaggen.js";
import { MAKKERS, romein } from "../makkers.js";
import { LEGER } from "../verhaal/castellum.js";

const ijzer = (id) => ({ id, stof: "ijzer" });
const tentmaat = {
  naam: "Quintus Bruto", titel: "Zijn broer, iets minder luid", ch: { huid: 4, lengte: 1, buik: 1, schouders: 2 }, haar: { id: "kort", kleur: "#3a2a1a" }, baard: { id: "geen" },
  uitrusting: { boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, pantser: ijzer("malien"), wapen: ijzer("hasta") },
  stats: { hp: 128, sta: 66, kracht: 9, beh: 7, pantser: 1, charisma: 2, blok: 0.75 },
};
const vitus = {
  naam: "Vergeten Vitus", titel: "Staat al een jaar op wacht", stem: "Ron", ch: { huid: 0, lengte: 1, buik: 0, schouders: 1 }, haar: { id: "wildebos", kleur: "#d8d4c8" }, baard: { id: "ruig" },
  fases: [{ onder: 0.4, naam: "GEEN AFLOSSING", tekst: "Vitus zet zijn voeten schrap. Hij staat hier niet voor niets.", stats: { kracht: 2 }, brein: "woest" }],
  uitrusting: { boven: { id: "lang", kleur: "#5a6a4a", trim: "#3a4a2a" }, onder: { id: "lendendoek", kleur: "#7a7a5a" }, schoenen: { id: "laarzen" }, pantser: { id: "lorica", stof: "veen" }, helm: { id: "galea", stof: "veen" }, benen: { id: "ocreae", stof: "veen" }, wapen: { id: "gladius", stof: "zilver" }, schild: { id: "scutum", stof: "veen", kleur: "#4a5a3a", kleur2: "#8d9a7e" } },
  stats: { hp: 188, sta: 96, kracht: 10, beh: 9, pantser: 2, charisma: 4, blok: 0.28 },
};

export const LEGERMISSIES = {
  zwaard: {
    naam: "Het zwaard van Decimus", gebied: "castellum", icoon: "zwaard", bg: "/bg/castellum-nacht.webp",
    tekst: "Decimus mist zijn oude zwaard. Het spoor leidt naar de tent van Servius Bruto. Je Romeinse makker gaat mee.",
    open: (save) => (save.voortgang.castellum ?? 0) >= 1,
    ploeg: (save) => ({ bondgenoten: [MAKKERS[romein(save)]], vijanden: [{ ...LEGER[0], stats: { ...LEGER[0].stats, hp: 150, kracht: 9, beh: 7 } }, tentmaat] }),
    intro: ["Decimus mist zijn oude zwaard. Vijfentwintig jaar hing het naast zijn bed. Hij zegt er niets over. Dat is erger.", "Het spoor leidt naar de tent van Servius Bruto. Hij heeft net bezoek van zijn broer.", "\"De barbaar komt in MIJN tent zoeken? Quintus, hou zijn armen vast.\""],
    beloning: { goud: 550, kist: "legerkist" },
    klaarTekst: "Servius had het niet. Het zwaard ligt bij de stal, onder het stro, in een paardendeken. In de schede zit een oud wachtrooster. Eén naam is nooit afgestreept. Decimus leest hem, en wordt stil.",
  },
  wacht: {
    naam: "De laatste wacht", gebied: "castellum", icoon: "toren", bg: "/bg/castellum-wachttoren.webp",
    tekst: "Op het oude wachtrooster staat één naam die nooit is afgestreept. Zijn post: de wachttoren in het oosten.",
    open: (save) => heeftVlag(save, "missie:zwaard"),
    ploeg: () => ({ vijanden: [vitus] }),
    intro: ["De wachttoren is een jaar geleden afgebrand. In de as staat een soldaat. Kaarsrecht, met mos op zijn helm.", "\"Halt. Wachtwoord.\"", "\"Fout. Dat was ook al fout toen de toren in brand stond. Ik sta hier tot iemand mij aflost.\""],
    beloning: { goud: 300, item: { basis: "wachtzwaard", zeldzaam: "legendarisch", mods: [{ id: "opjepost" }, { id: "scherp", kracht: 2 }] } },
    klaarTekst: "\"Dus jij lost mij af?\" Hij geeft je zijn zwaard en salueert. Er zit geen vlekje roest op. Dan loopt Vitus weg. Voor het eerst in een jaar. Naar bed.",
  },
};
