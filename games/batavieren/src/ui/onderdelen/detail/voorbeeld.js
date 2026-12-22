import { detail, detailtekst } from "./detail.js";
import { chip } from "../chip/chip.js";
import { knop } from "../knop/knop.js";
import { balk } from "../balk/balk.js";

export default {
  toon: ({ niks, doek, LANG }) => [
    detail({ naam: "Gladius", kleur: "#4a8ad8", chips: [chip("van jou")], knoppen: [knop("Aantrekken", niks, { hoofd: true }), knop("Verkopen", niks, { sub: "+30" })] }, detailtekst("Kort, scherp en overal goed voor."), balk("Schade", 0.6, "8-12")),
    detail({ naam: LANG, kleur: "#e8b830", sub: "Legendarisch zwaard", beeld: doek("gladius", "groot"), chips: [chip("draag je", "groen"), chip("waard 40")], knoppen: [knop("Uittrekken", niks)] }),
  ],
};
