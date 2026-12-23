// Gebied 10, Vetera: hoe het eruitziet. Wie en wat: vetera.regels.js; de teksten: data/verhaal/vetera.js.
import { maakGebied } from "./sjabloon.js";
import regels from "./vetera.regels.js";
import { VETERA } from "../verhaal/vetera.js";
import { EINDES, eindeVan } from "../verhaal/eindes.js";

export default maakGebied(regels, {
  V: VETERA, publiek: "TWEE LEGERS", baasTitel: "VAN ROME", slot: "Win eerst het toernooi van Colonia.",
  bg: ["ruine", "slagveld", "rivier", "heuvel", "tent"].map((b) => `/bg/vetera-${b}.webp`), vrijBg: "/bg/vetera-slagveld.webp", sfeer: "bos",
  einde: (save) => EINDES[eindeVan(save)],
  kamp: {
    bg: "/bg/vetera-kamp.webp", sfeer: "bos", x: 362, pop: [298, 236], naam: () => "VETERA · HET LEGERKAMP", kop: "WELKOM BIJ VETERA",
    borden: { smid: [104, 94], training: [262, 110], kleermaker: [576, 88], restaurant: [434, 118] },
  },
});
