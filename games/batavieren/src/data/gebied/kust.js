// Gebied 6, de Kust: hoe het eruitziet. Wie en wat: kust.regels.js; de teksten: data/verhaal/kust.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./kust.regels.js";
import { KUST } from "../verhaal/kust.js";

export default maakGebied(regels, {
  V: KUST, baasTitel: "KONING VAN DE ZEEROVERS", slot: "Eerst het bevel van Saturninus.",
  bg: ["haven", "wrak", "duinen", "schip", "wad"].map((b) => `/bg/kust-${b}.webp`), vrijBg: "/bg/kust-haven.webp", sfeer: "bos",
  einde: () => ({ titel: "EB EN VLOED", sub: "Hoofdstuk VII: Het Hoogland" }),
  kamp: {
    bg: "/bg/kust-kamp.webp", sfeer: "bos", x: 352, pop: [294, 238], naam: () => "DE KUST · HET DUINKAMP", kop: "WELKOM AAN DE KUST",
    borden: { koopman: [182, 170], smid: [104, 86], training: [262, 104], kleermaker: [574, 104], restaurant: [424, 118] },
  },
});
