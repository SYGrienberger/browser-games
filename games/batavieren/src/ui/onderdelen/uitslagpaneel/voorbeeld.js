import { uitslagpaneel, ervaringregel } from "./uitslagpaneel.js";
import { levelBalk } from "../levelbalk/levelbalk.js";

export default {
  apart: true,                          // ligt midden over het beeld: ?demo&galerij=uitslagpaneel
  podium: ({ stage, save, niks }) => uitslagpaneel(stage, {
    titel: "OVERWINNING!", sub: "+45 sestertii · +4 van het publiek · Nieuw: Gladius", goed: true,
    chips: ervaringregel({ xp: 12400, level: 100, erbij: 2 }, levelBalk(save)),
    knoppen: [["Volgende: Centurio Marcus Varro", niks, true, "enter"], ["Naar het kamp", niks, false, "h"], ["Naar de kaart", niks, false, "k"]],
  }),
};
