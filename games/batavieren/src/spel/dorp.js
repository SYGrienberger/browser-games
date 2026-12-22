// Het clandorp in 3D: vier gebouwen die meegroeien met hun niveau, in de kleuren van de clan. Zelfde pixelwerk als
// de figuren (pixel.js), maar kleiner: 1 meter in het model is hier een meter of zes in het echt.
//   bouwDorp({ dorp, bouw, kleuren })  een groep voor draw() van dorpsRenderer(); kleuren: [kleur, kleur2]
//   PLEK[wat]                          waar een gebouw staat, [x, z, gedraaid] in het model
//   stap(L)                            hoe het eruitziet: 0 (lege plek), 1 (niveau 1-3), 2 (4-6), 3 (7-9), 4 (10)
// Een nieuw gebouw = een bestand in dorp/ en een regel in MODEL en PLEK (wat het kost en doet: data/clandorp.js).
import { BOUW } from "./figuur.js";
import { makeRenderer } from "./pixel.js";
import { legePlek, steiger } from "./dorp/delen.js";
import { hal } from "./dorp/hal.js";
import { handelspost } from "./dorp/handelspost.js";
import { oefenveld } from "./dorp/oefenveld.js";
import { voorraad } from "./dorp/voorraad.js";

const { THREE, nummerDeel, joint } = BOUW;
const MODEL = { hal, handelspost, oefenveld, voorraad };
export const PLEK = { handelspost: [-2.3, 0.35, 0.42], hal: [-0.72, -0.3, 0.3], voorraad: [0.95, -0.1, -0.4], oefenveld: [2.25, 0.3, 0] };
export const DORP_B = 640, DORP_H = 300;                // zo groot is het beeld, in podiumpixels
const HOEK = 0.38;                                      // je kijkt er wat van boven op
export const PX = 100;                                   // pixels per meter van het model

export const stap = (L) => (L ? Math.min(4, 1 + Math.floor((L - 1) / 3)) : 0);
export const dorpsRenderer = () => makeRenderer(DORP_H, DORP_B, DORP_H / PX, DORP_H / PX / 2 - 0.45);

export function bouwDorp({ dorp, bouw = null, kleuren }) {
  const root = new THREE.Group(), grond = joint(root, 0, 0, 0); grond.rotation.x = HOEK;
  for (const [wat, [x, z, draai]] of Object.entries(PLEK)) {
    const g = joint(grond, x, 0, z), s = stap(dorp[wat]), bezig = bouw?.wat === wat;
    g.rotation.y = draai;
    if (s) MODEL[wat](g, s, kleuren); else if (!bezig) legePlek(g);
    if (bezig) { const st = steiger(g, s); nummerDeel(st, 9); }
  }
  root.updateMatrixWorld(true);
  return root;
}
