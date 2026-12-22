// Gebied 5, het brandende dorp: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: dorp.js.
import { maakRegels } from "./sjabloon.regels.js";
import { DORP } from "../verhaal/dorp.js";

export default maakRegels({
  id: "dorp", nr: 5, na: ["venen", 5], lijst: DORP.lijst,
  banen: [11, 11, 11, 13],
  vrij: { namen: { voor: ["Rufio", "Brutus", "Vespa", "Galeo", "Tertius", "Naso", "Balbus", "Corvus", "Drusus", "Fuscus"], achter: ["Roetneus", "de Graaier", "Volle Zak", "uit de Achterhoede", "Zonder Schaamte", "de Fakkel", "Vette Vinger", "van de Brandwacht"] } },
  prijzen: { bed: 640, drank: 65 },
});
