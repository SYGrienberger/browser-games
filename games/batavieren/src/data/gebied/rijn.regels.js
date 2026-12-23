// Gebied 8, over de Rijn: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: rijn.js.
import { makkers } from "../mening.js";
import { maakRegels } from "./sjabloon.regels.js";
import { RIJN } from "../verhaal/rijn.js";

export default maakRegels({
  id: "rijn", nr: 8, na: ["hoogland", 4], lijst: RIJN.lijst,
  mee: { 3: (save) => makkers(save, 8, undefined, 0.6) }, banen: [11, 11, 11, 15],
  vrij: { namen: { voor: ["Hathus", "Segimer", "Catualda", "Maroboduus", "Italicus", "Ganna", "Vannius", "Gannascus", "Malorix", "Verritus"], achter: ["de Everzwijndoder", "Boomhoog", "van de Chatten", "de Zwijger", "Runenhand", "van de Bructeren", "Berenbroer", "Nachtoog"] } },
  prijzen: { bed: 1950, drank: 200 },
});
