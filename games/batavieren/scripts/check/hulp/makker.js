// Saves met makkers, voor makkers.js en makkerhulp.js.
import { maakVrienden } from "../../../src/data/proefvrienden.js";
import { halverwege } from "./ver.js";

// een save met deze makkers, in het kamp van gebied nr
export const KEUS = { titus: {}, felix: { titus: "doden" }, decimus: {}, gerulf: { gerulf: "laten" }, tammo: {}, ebbo: { dief: "verraden" } };
export const met = (wie, nr = 5) => { const s = halverwege(nr); Object.assign(s.keuzes, KEUS[wie]); s.voortgang[s.tocht.gebied] = 3; return s; };
export const vrienden = (s, n = 12) => maakVrienden(s, n);
