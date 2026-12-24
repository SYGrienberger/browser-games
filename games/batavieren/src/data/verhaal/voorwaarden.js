// Wat er vroeger gebeurde, als vraag aan de save: voor "als" in een scène (data/gebied/scene.js), voor wie je
// tegenkomt en voor wat hij kan. Alles volgt uit save.keuzes; er wordt niets los bewaard. Ook voor de server.
import { KEUZES } from "../keuzes.js";
import { romein, dief, germaan } from "../makkers.js";
import { meter } from "../../spel/keuzes.js";
import { eindeVan } from "./eindes.js";

// De meter over de keuzes tot en met gebied nr: zo verandert wie de baas is niet meer als je later anders kiest.
export const VOLGORDE = ["woud", "noviomagus", "castellum", "venen", "dorp", "kust", "hoogland", "rijn", "colonia", "vetera"];
export const meterTot = (save, nr) => meter({ keuzes: Object.fromEntries(Object.entries(save.keuzes ?? {}).filter(([id]) => VOLGORDE.indexOf(KEUZES[id]?.gebied) < nr)) });
const koos = (id, optie) => (save) => save.keuzes?.[id] === optie;

export const VOORWAARDEN = {
  germaans: (save) => meter(save) < 0,
  eindeGermaan: (save) => eindeVan(save) === "germaan", eindeRomein: (save) => eindeVan(save) === "romein", eindeMidden: (save) => eindeVan(save) === "midden",
  // wie er in je tent slaapt
  titus: (save) => romein(save) === "titus", felix: (save) => romein(save) === "felix",
  metGerulf: (save) => germaan(save) === "gerulf", metTammo: (save) => germaan(save) === "tammo", metEbbo: (save) => germaan(save) === "ebbo",
  diefGerulf: (save) => dief(save) === "gerulf",
  // Varro of Pullo spreekt goed over je: je straf is dan een promotie
  goedWoord: (save) => koos("varro", "respect")(save) || koos("pullo", "dragen")(save),
};
// Klopt dit? { keuze: "optie" } of { keuze: ["a", "b"] } of { waar: "naam" }, en alles wat er staat moet kloppen.
export const klopt = (als, save) => Object.entries(als).every(([k, v]) =>
  (k === "waar" ? [v].flat().every((x) => VOORWAARDEN[x](save)) : k === "niet" ? !klopt(v, save) : [v].flat().includes(save.keuzes?.[k])));
