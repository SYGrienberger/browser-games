// Leven in de lucht tijdens een gevecht: bladeren in het woud, vuurvliegjes en mist in de Venen, stof in de arena, sneeuw
// in het hoogland (data/lucht.js zegt wat waar hoort). Wat valt of waait, tekent weer.js; wat zweeft, staat hier.
// Bij een trage telefoon komt er de helft of niets (vaart.js: drukte), bij "minder beweging" niets.
import { LUCHT, ZWEEFT } from "../../data/lucht.js";
import { plaatNaam } from "../../data/rondom.js";
import { effectdoek } from "../effectdoek.js";
import { stilBeeld } from "../../ui/telop.js";
import { instelling } from "../instellingen.js";
import { weer } from "./weer.js";
import { drukte } from "./vaart.js";
import { los } from "./bouw.js";
import { GROND } from "../podium.js";
import { PX_PER_M } from "../../spel/pixel.js";

const { sin, floor, max } = Math;
// elk: (pen, i, seconden, x van het midden, maat, kleuren); los(i, k) geeft een vast getal van 0 tot 1
const lichtje = (snel) => (P, i, t, midden, maat, kleuren) => {
  const f = los(i) * 40, aan = max(0, sin(t * (0.7 + los(i, 2)) * snel + f)), u = t * 0.35 * snel;
  if (aan < 0.15) return;
  const x = midden + ((los(i, 3) - 0.5) * 9 + sin(u + f) * 0.6 + sin(u * 2.3 + f) * 0.2) * PX_PER_M, y = GROND - (0.35 + los(i, 4) * 1.7 + sin(u * 1.7 + f * 2) * 0.25) * PX_PER_M, z = -2.6 + los(i, 5) * 4 + sin(u * 0.8 + f) * 0.4;
  P.zicht(aan * 0.3); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.ruimte(x + a * maat, y + b * maat, z, kleuren[0], maat); P.zicht(aan); P.ruimte(x, y, z, kleuren[floor(aan * 1.99)], maat);
};
const ZWEEF = {
  vuurvlieg: lichtje(1.5), dwaallicht: lichtje(0.6),
  stofjes(P, i, t, midden, maat, kleuren) {
    const f = los(i) * 40, x = (((los(i, 3) * 9 + t * 0.12) % 9) - 4.5 + sin(t * 0.5 + f) * 0.2) * PX_PER_M, h = 0.1 + los(i, 4) * 2.6 + sin(t * 0.4 + f * 2) * 0.2;
    P.zicht(0.25 + 0.45 * max(0, sin(t * 0.9 + f))); P.ruimte(midden + x, GROND - h * PX_PER_M, -2.4 + los(i, 5) * 4, kleuren[i % kleuren.length], maat);
  },
  stralen(P, i, t, midden, maat, kleuren) {
    if (!instelling("mooi")) return;
    P.zicht(0.36 + 0.12 * sin(t * 0.35 + i * 2.1)); P.baan(midden + (i - 1.6 + sin(t * 0.08 + i) * 0.15) * 150, -2.2 + (i % 3) * 0.9, 50 + los(i, 2) * 60, 190, kleuren[0]);
  },
  mist(P, i, t, midden, maat, kleuren) {
    const breed = 240 + los(i, 2) * 260, x = (((los(i, 3) * 13 + t * (0.1 + los(i) * 0.14)) % 13) - 6.5) * PX_PER_M, rand = Math.min(1, (6.5 - Math.abs(x / PX_PER_M)) / 1.5);
    P.zicht((0.12 + 0.07 * sin(t * 0.5 + i * 2)) * rand); P.sliert(midden + x, GROND - 2 - los(i, 4) * 26, -3 + los(i, 5) * 3.6, breed, 22 + los(i, 6) * 26, kleuren[0]);
  },
};

function zweef(B, soort, deel) {
  const [n, maat, kleuren] = ZWEEFT[soort], teken = ZWEEF[soort], t0 = performance.now(); let door = true;
  const laag = (P) => { const t = (performance.now() - t0) / 1000, k = n * deel() * Math.min(1, t); for (let i = 0; i < k; i++) teken(P, i, t + 30, B.BREED / 2, maat, kleuren); };
  const nog = () => { if (door && B.stage.isConnected) effectdoek(B).laag(1000, laag).then(nog); };
  nog(); return () => { door = false; };
}

// B.lucht.frame(): elk beeld. Verandert de plaat (een andere plek in het verhaal), dan verandert de lucht mee.
export function maakLucht(B) {
  let nu = null, bezig = []; const rustig = stilBeeld();
  B.lucht = { frame() {
    const naam = plaatNaam(B.bg.src); if (naam === nu || rustig) return;
    nu = naam; for (const stop of bezig) stop();
    bezig = (LUCHT[naam] ?? []).slice(1).map(([soort, k]) => (ZWEEFT[soort] ? zweef(B, soort, () => k * drukte()) : weer(B, soort, 0, () => k * drukte())));
  } };
}
