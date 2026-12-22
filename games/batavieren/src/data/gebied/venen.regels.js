// Gebied 4, de Venen: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: venen.js.
import { makkers } from "../mening.js";
import { maakRegels } from "./sjabloon.regels.js";
import { VENEN } from "../verhaal/venen.js";

export default maakRegels({
  id: "venen", nr: 4, na: ["castellum", 4], lijst: VENEN.lijst,
  mee: { 4: (save) => makkers(save, 4, ["romein", "decimus"], 0.7) }, banen: [11, 11, 11, 11, 13],
  vrij: { namen: { voor: ["Gerbo", "Wobbe", "Eise", "Tiete", "Marcus", "Hidde", "Oene", "Sicco", "Vibius", "Rigo"], achter: ["Natvoet", "van het Vlonder", "de Turfsteker", "Mosbaard", "Kikkerkeel", "de Smokkelaar", "uit de Mist", "Halfgezonken"] } },
  prijzen: { bed: 440, drank: 45 },
});
