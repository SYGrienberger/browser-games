// Gebied 4, de Venen: hoe het eruitziet. Wie en wat: venen.regels.js; de teksten: data/verhaal/venen.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./venen.regels.js";
import { VENEN } from "../verhaal/venen.js";

export default maakGebied(regels, {
  V: VENEN, publiek: "HET VEEN", baasTitel: "DE VEENREUS", slot: "Leg eerst de eed af in Castellum.",
  bg: ["boerderij", "dwaallicht", "dwaallicht", "heks", "poel"].map((b) => `/bg/venen-${b}.webp`), sfeer: "bos",
  einde: () => ({ titel: "HET VEEN IS STIL", sub: "Hoofdstuk V: Het brandende dorp" }),
  kamp: {
    bg: "/bg/venen-kamp.webp", sfeer: "bos", x: 380, pop: [318, 236], naam: () => "DE VENEN · HET DROGE KAMP", kop: "WELKOM IN DE VENEN",
    borden: { smid: [96, 118], training: [250, 122], kleermaker: [574, 112], restaurant: [434, 128], magie: [500, 176] },
  },
});
