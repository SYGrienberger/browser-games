// De zestien aanvallen van de raidbazen: vier per baas. Hoe ze eruitzien, niet wat ze kosten: de regel bij
// elke aanval is een voorstel dat nog nergens wordt gebruikt (docs/raidbazen.md). kern/baastoneel.js speelt ze af.
//
// Een aanval: { id, naam, tekst, regel, duur, piek (het mooiste moment), b, h, los, elke }
//   b      houdingen van de baas: [seconde, stukje houding (raidbazen.js: rust), verloop]
//   h      wat er met de speler gebeurt: { x, y, z, val (ligt), rol, zicht, p (pose) }
//   los    [seconde, (S, p) => …]: één keer; elke: (S, t, dt, p) => …: elke stap. S is het toneel.
// Elk stukje komt bovenop het vorige; aan het eind gaan ze terug naar rust. x en y in meters vanaf de eigen
// plek, negatief is naar links. Math.random is hier alleen voor spetters en vonken.
import { moerwortel } from "./baasaanvallen/moerwortel.js";
import { wadworm } from "./baasaanvallen/wadworm.js";
import { nidhogg } from "./baasaanvallen/nidhogg.js";
import { magusanus } from "./baasaanvallen/magusanus.js";
export * from "./baasaanvallen/delen.js";

export const BAASAANVALLEN = { moerwortel, wadworm, nidhogg, magusanus };
