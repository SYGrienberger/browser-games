// Gebied 7, het Hoogland: hoe het eruitziet. Wie en wat: hoogland.regels.js; de teksten: data/verhaal/hoogland.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./hoogland.regels.js";
import { HOOGLAND, GERMAANS } from "../verhaal/hoogland.js";

export default maakGebied(regels, {
  V: HOOGLAND, baasTitel: "DE HEER VAN DE BERG", slot: "Versla eerst de Wadworm aan de Kust.",
  bg: (n, save) => `/bg/hoogland-${{ 0: "mijn", 1: "stenen", 2: GERMAANS(save) ? "duel" : "groeve", 3: "duel" }[n] ?? "groeve"}.webp`, sfeer: "bos",
  einde: (save) => (save.keuzes?.stam === "vrede" ? { titel: "VREDE OP DE BERG", sub: "Hoofdstuk VIII: Over de Rijn" } : { titel: "DE BERG BUIGT", sub: "Hoofdstuk VIII: Over de Rijn" }),
  kamp: {
    bg: "/bg/hoogland-kamp.webp", sfeer: "bos", x: 346, pop: [286, 236], naam: () => "HET HOOGLAND · WINTERKAMP", kop: "WELKOM IN HET HOOGLAND",
    borden: { koopman: [190, 170], smid: [120, 82], training: [262, 108], kleermaker: [572, 104], restaurant: [424, 120], magie: [496, 170] },
  },
});
