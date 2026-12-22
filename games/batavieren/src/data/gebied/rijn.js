// Gebied 8, over de Rijn: hoe het eruitziet. Wie en wat: rijn.regels.js; de teksten: data/verhaal/rijn.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./rijn.regels.js";
import { RIJN } from "../verhaal/rijn.js";

export default maakGebied(regels, {
  V: RIJN, publiek: "HET WOUD", baasTitel: "KNAAGT AAN DE WERELD", slot: "Breng eerst het Hoogland tot rust.",
  bg: ["woud", "voorde", "overloper", "toren"].map((b) => `/bg/rijn-${b}.webp`), vrijBg: "/bg/rijn-hal.webp", sfeer: "bos",
  einde: () => ({ titel: "DE DRAAK ZWIJGT", sub: "Hoofdstuk IX: Colonia" }),
  kamp: {
    bg: "/bg/rijn-kamp.webp", sfeer: "bos", x: 356, pop: [294, 238], naam: () => "OVER DE RIJN · BRUGGENHOOFD", kop: "WELKOM IN HET VRIJE LAND",
    borden: { smid: [96, 96], training: [256, 112], kleermaker: [576, 96], restaurant: [446, 120] },
  },
});
