// Gebied 10, Vetera: wie je tegenkomt en wat het oplevert, zonder beeld (ook voor de server). Het beeld: vetera.js.
import { bijVetera } from "../mening.js";
import { MENSEN } from "../mensen.js";
import { vechter } from "./niveau.js";
import { maakRegels } from "./sjabloon.regels.js";
import { VETERA } from "../verhaal/vetera.js";
import { EINDES, eindeVan } from "../verhaal/eindes.js";
import { geef } from "../../spel/inventaris.js";
import { heeftVlag, zetVlag } from "../../spel/vlaggen.js";

const wacht = (naam) => ({ ...MENSEN.wacht, naam, titel: "Lijfwacht van Calvus", ...vechter(10, 0.62, { kracht: 2, beh: 1, schild: "scutum", loon: 0 }) });

const regels = maakRegels({
  id: "vetera", nr: 10, na: ["colonia", 4], lijst: VETERA.lijst,
  mee: { 4: (save) => bijVetera(save) }, erbij: { 4: () => [wacht("Lijfwacht Bibulus"), wacht("Lijfwacht Varius")] }, banen: [11, 11, 11, 13, 13],
  vrij: { namen: { voor: ["Claudius", "Julius", "Segestes", "Hadupert", "Classicus", "Tutor", "Valentinus", "Alpinius", "Labeo", "Briganticus"], achter: ["de Laatste", "van de Zes Stammen", "Schildbreker", "de Vaandrig", "uit de Modder", "de Eedbreker", "Overwintert Nooit", "van het Vijftiende"] } },
  prijzen: { bed: 4100, drank: 420 },
});
const LAATSTE = VETERA.lijst.length - 1;
// Versla je Calvus, dan krijg je één keer wat bij jouw einde hoort. Had je hem al verslagen voordat dit er was, dan
// krijg je het (en de scène) als je hem nog eens verslaat.
export default {
  ...regels,
  verwerk(save, n, uit) {
    const r = regels.verwerk(save, n, uit);
    if (n !== LAATSTE || !uit.gewonnen || heeftVlag(save, "einde")) return r;
    zetVlag(save, "einde");
    const { item } = EINDES[eindeVan(save)];
    return { ...r, einde: geef(save, item.basis, structuredClone(item)) };
  },
};
