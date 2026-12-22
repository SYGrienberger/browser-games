// Gebied 9, Colonia: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: colonia.js.
import { maakRegels } from "./sjabloon.regels.js";
import { COLONIA } from "../verhaal/colonia.js";

export default maakRegels({
  id: "colonia", nr: 9, na: ["rijn", 4], lijst: COLONIA.lijst,
  banen: [11, 11, 11, 13],
  vrij: { namen: { voor: ["Maximus", "Celer", "Hermes", "Triumphus", "Flamma", "Priscus", "Verus", "Carpophorus", "Tetraites", "Hilarus"], achter: ["de Knappe", "de Netvechter", "Publiekslieveling", "uit Syrië", "Tweemaal Vrijgelaten", "de Dure", "Gouden Tand", "van de Nachtploeg"] } },
  prijzen: { bed: 2800, drank: 290 },
});
