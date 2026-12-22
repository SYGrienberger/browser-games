// Gebied 5, het brandende dorp: hoe het eruitziet. Wie en wat: dorp.regels.js; de teksten: data/verhaal/dorp.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./dorp.regels.js";
import { DORP } from "../verhaal/dorp.js";

export default maakGebied(regels, {
  V: DORP, publiek: "HET DORP", baasTitel: "DE TRIBUUN", slot: "Versla eerst Moerwortel in de Venen.",
  bg: ["schuur", "smidse", "hek", "smidse"].map((b) => `/bg/dorp-${b}.webp`), vrijBg: "/bg/dorp-plein.webp", sfeer: "bos",
  einde: () => ({ titel: "ZOON VAN HARTWIG", sub: "Hoofdstuk VI: De Kust" }),
  kamp: {
    bg: "/bg/dorp-kamp.webp", sfeer: "bos", x: 390, pop: [292, 218], naam: () => "HET BRANDENDE DORP · LEGERKAMP", kop: "HET BRANDENDE DORP",
    borden: { smid: [92, 96], training: [240, 116], kleermaker: [574, 90], restaurant: [432, 124] },
  },
});
