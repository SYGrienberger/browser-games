// Gebied 7, het Hoogland: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: hoogland.js.
import { makkerIn } from "./niveau.js";
import { MENSEN } from "../mensen.js";
import { maakRegels } from "./sjabloon.regels.js";
import { HOOGLAND, GERMAANS } from "../verhaal/hoogland.js";

export default maakRegels({
  id: "hoogland", nr: 7, na: ["kust", 5], lijst: HOOGLAND.lijst,
  mee: { 3: (save) => (GERMAANS(save) ? [makkerIn({ ...MENSEN.adelmar, titel: "Staat naast je", stats: { charisma: 5, blok: 0.45 } }, 7, 0.75)] : []) }, banen: [11, 11, 11, 13],
  vrij: { namen: { voor: ["Bodo", "Ingo", "Wolfram", "Gundo", "Harko", "Ratbert", "Sigo", "Alboin", "Theudo", "Markward"], achter: ["Steenkop", "de Geitenhoeder", "IJsbaard", "van de Klif", "Granietkin", "de Mijnrat", "Sneeuwblind", "Dikke Wanten"] } },
  prijzen: { bed: 1350, drank: 140 },
});
