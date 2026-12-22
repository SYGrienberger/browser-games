// De modellen van de vier raidbazen (hun aanvallen: baasaanvallen.js, het toneel: kern/baastoneel.js).
// Nog niet in het spel: zie docs/raidbazen.md. Elke baas: { root, zet(p, t) (houding als losse getallen), rust (houding), raak (stukje
// houding als hij geraakt wordt), mond/vuist (punten voor effecten), los (delen die los in de wereld staan) }.
// Kijkt naar +z, voeten op y = 0. Zelfde bouwstenen als de vechters in het spel.
import { moerwortel } from "./raidbazen/moerwortel.js";
import { wadworm } from "./raidbazen/wadworm.js";
import { nidhogg } from "./raidbazen/nidhogg.js";
import { magusanus, reuzenknots } from "./raidbazen/magusanus.js";
export { wortel } from "./raidbazen/delen.js";
export { reuzenknots };

export const BAZEN = { moerwortel, wadworm, nidhogg, magusanus };
