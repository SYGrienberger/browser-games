import { kistbeeld } from "../kistbeeld/kistbeeld.js";
import { uitslagpaneel, uitslagdeel, ervaringregel } from "./uitslagpaneel.js";
import { levelBalk } from "../levelbalk/levelbalk.js";
import { volksmeter, volkskant } from "../volksmeter/volksmeter.js";

export default {
  toon: () => [uitslagdeel({ titel: "JE GAAT NEER", sub: "Iemand sleept je naar het kamp.", goed: false })],
  apart: true,                          // ligt midden over het beeld: ?demo&galerij=uitslagpaneel (&keuze: een keuze in het verhaal, &deel: zoals in het pult)
  podium: ({ stage, save, niks, vraag }) => uitslagpaneel(stage, vraag.has("keuze") ? {
    titel: "Wat doe je met Lucius de Deserteur?", chips: volksmeter({ stand: -15, naam: "de Romeinse Hond", kansen: [-10, 10] }),
    knoppen: [["Geef hem zijn lompen terug", niks, false, "1", () => volkskant(-10)], ["Laat hem naakt lopen", niks, false, "2", () => volkskant(10)]],
  } : {
    titel: "OVERWINNING!", sub: "+45 sestertii · +4 van het publiek · Nieuw: Gladius", goed: true, beeld: kistbeeld(),
    chips: ervaringregel({ xp: 400, level: 6, erbij: 1 }, levelBalk({ ...save, ervaring: (save.ervaring ?? 0) + 250 }, 400)),
    knoppen: [["Volgende: Centurio Marcus Varro", niks, true, "enter"], ["Naar het kamp", niks, false, "h"], ["Naar de kaart", niks, false, "k"]],
  }),
};
