// Gebied 6, de Kust: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: kust.js.
import { makkers } from "../mening.js";
import { maakRegels } from "./sjabloon.regels.js";
import { KUST } from "../verhaal/kust.js";

export default maakRegels({
  id: "kust", nr: 6, na: ["dorp", 4], lijst: KUST.lijst,
  mee: { 4: (save) => makkers(save, 6, ["romein", "decimus"], 0.7) }, banen: [11, 11, 11, 13, 13],
  vrij: { namen: { voor: ["Douwe", "Sybren", "Haring", "Jelle", "Wiebe", "Okke Junior", "Foppe", "Gosse", "Sjoerd", "Mello"], achter: ["Zeebeen", "de Haai", "Eénoor", "Pekel", "van de Zandbank", "de Kapersmaat", "Zoutvlek", "Windkracht Negen"] } },
  prijzen: { bed: 920, drank: 95 },
});
