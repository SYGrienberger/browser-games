// Wat er door de lucht valt of waait, over het hele veld: regen, as, sneeuw, bloemen, papieren, bladeren, vonken. Elk
// deeltje heeft een echte plek in de ruimte, getekend door het effectdoek (kern/effectdoek.js: P.ruimte).
import { WEER } from "../../data/draaiboek/weer.js";
import { effectdoek } from "../effectdoek.js";
import { los } from "./bouw.js";
import { GROND } from "../podium.js";
import { PX_PER_M } from "../../spel/pixel.js";

const HOOG = 3.6, BLAD = ["blad", "herfst", "blaadjes"];    // BLAD: dwarrelt om en om, dus geen vierkantje

// Geeft een functie die het laat ophouden. ms: zo lang (0 = tot je stopt); zacht begin en einde. deel(): hoeveel ervan (1 = alles).
export function weer(B, soort, ms = 0, deel = () => 1) {
  const [n, val, zwaai, maat, kleuren, wind] = WEER[soort], t0 = performance.now(), midden = B.BREED / 2; let stop = ms ? t0 + ms : Infinity;
  const teken = (P) => {
    const nu = performance.now(), t = (nu - t0) / 1000, dicht = Math.min(1, t / 0.9, Math.max(0, (stop - nu) / 900)) * deel();
    for (let i = 0; i < n * dicht; i++) {
      const v = val * (0.7 + los(i) * 0.6), h = (((los(i, 2) * HOOG - v * t) % HOOG) + HOOG) % HOOG, x = ((((los(i, 3) * 9 + wind * t) % 9) + 9) % 9) - 4.5 + Math.sin(t * 2 + i) * zwaai, z = (los(i, 4) - 0.55) * 5;
      const px = midden + x * PX_PER_M, py = GROND - h * PX_PER_M, k = kleuren[i % kleuren.length];
      if (BLAD.includes(soort)) { const a = t * (1.5 + los(i, 5) * 2) + i, q = maat * 0.55; P.ruimte(px, py, z, k, maat); P.ruimte(px + Math.cos(a) * q * 1.6, py + Math.sin(a) * q, z, k, maat * 0.8); continue; }
      P.ruimte(px, py, z, k, maat); if (soort === "regen") { P.ruimte(px - 1, py - 5, z, k, maat); P.ruimte(px - 2, py - 10, z, k, maat); }
    }
  };
  const door = () => { if (performance.now() < stop && B.stage.isConnected) effectdoek(B).laag(1000, teken).then(door); };
  door();
  return () => { stop = Math.min(stop, performance.now() + 900); };
}
