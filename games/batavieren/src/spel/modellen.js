// Alles wat op het podium staat is een "model": een mens (spel/figuur.js, met lagen uitrusting) of
// een monster (hier). Ze hebben dezelfde vorm (rig.root + poses uit POSES), zodat het podium, de
// animaties en het gevecht niet hoeven te weten wat ze tekenen:
//   bouwModel(look)        look.monster ? het monster : een mens
//   zetPose(rig, p, dy)    een pose uit POSES (staan, stoot, klap, juich …): een monster vertaalt
//                          die zelf naar zijn lijf (nek, kaak, vleugels, poten, staart)
//   zetVal(rig, v)         omvallen (0 = staat, 1 = ligt)
// Een nieuw monster = een bestand in modellen/ (kopieer draak.js) en een regel in MODELLEN: een functie die een
// rig teruggeeft met root, zetPose en zetVal, en die elk onderdeel een nummer geeft met nummerDeel (zie pixel.js;
// zonder nummer zie je het niet) (en eventueel schaduw: hoe breed zijn schaduw is in podiumpixels).
import { buildFigure, applyPose } from "./figuur.js";
import { draak } from "./modellen/draak.js";
import { stropop } from "./modellen/stropop.js";
import { baas } from "./modellen/baas.js";

export const MODELLEN = { draak, stropop, moerwortel: baas("moerwortel"), wadworm: baas("wadworm"), nidhogg: baas("nidhogg"), magusanus: baas("magusanus") };

export const bouwModel = (look) => (look?.monster ? (MODELLEN[look.monster] ?? draak)(look) : buildFigure(look));
export const zetPose = (rig, p, dy = 0) => (rig.zetPose ? rig.zetPose(p, dy) : applyPose(rig, p, dy));
export const zetVal = (rig, v) => { if (rig.zetVal) rig.zetVal(v); else rig.root.rotation.x = -v * 1.45; };
