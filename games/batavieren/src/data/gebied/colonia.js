// Gebied 9, Colonia: hoe het eruitziet. Wie en wat: colonia.regels.js; de teksten: data/verhaal/colonia.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./colonia.regels.js";
import { COLONIA } from "../verhaal/colonia.js";

export default maakGebied(regels, {
  V: COLONIA, baasTitel: "DE ONVERSLAGENE", slot: "Versla eerst Nidhögg over de Rijn.",
  bg: ["villa", "haven", "paleis", "arena"].map((b) => `/bg/colonia-${b}.webp`), vrijBg: "/bg/colonia-arena.webp", sfeer: "arena",
  einde: () => ({ titel: "HELD VAN COLONIA", sub: "Hoofdstuk X: Vetera" }),
  kamp: {
    bg: "/bg/colonia-kamp.webp", sfeer: "arena", x: 366, pop: [306, 234], naam: () => "COLONIA · DE RUITERSTALLEN", kop: "WELKOM IN COLONIA",
    borden: { koopman: [180, 170], smid: [100, 84], training: [262, 112], kleermaker: [574, 96], restaurant: [450, 124] },
  },
});
