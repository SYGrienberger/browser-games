// Hinderlagen: wie je onderweg overvalt en hoe groot de kans is. Een overvaller is een willekeurige vechter
// uit het gebied waar je loopt (maakTegen), maar zwakker: hij moet je tocht spannend maken, niet stuk.
import { REGELS } from "./gevechten.js";
import { TITEL, INTRO, WRAAK } from "./hinderlaag/teksten.js";
import { meter } from "../spel/keuzes.js";
import { maakTegen, vrijStand } from "./vrijspel.js";

export const HINDERLAAG = {
  // [vast, per pixel op de kaart, hoogstens]
  gebied: [0.06, 0.00035, 0.35], wereld: [0.2, 0.0003, 0.5],
  hp: 0.55, kracht: -1, beloning: 0.6, xp: 0.6,      // × leven, + kracht, × de beloning en ervaring van vrij spel
  wraak: { vanaf: 40, om: 3 },                       // zit je meter zo ver aan een kant, dan is elke derde overvaller iemand die daar boos om is
  groei: 10,                                         // hoogstens met zoveel vrije overwinningen mee sterker
};

// Wie er boos op je is: wie voor Rome koos, komt Bataven tegen met een rekening; wie voor zijn volk koos, een Romeinse patrouille.
export function wraakVan(save, nr) {
  const m = meter(save), W = HINDERLAAG.wraak;
  return Math.abs(m) >= W.vanaf && nr % W.om === 0 ? WRAAK[m > 0 ? "romein" : "germaan"] : null;
}

// De overvaller van de hinderlaag waar je nu in zit (save.tocht.val), of van de vorige als die net voorbij is.
export function overvaller(save, gebied = save.tocht.gebied) {
  const G = REGELS[gebied], H = HINDERLAAG, nr = save.tocht.val?.nr ?? save.tocht.nr;
  const T = maakTegen(G, Math.min(H.groei, vrijStand(save, gebied).w), 5000 + nr, TITEL[gebied] ?? "Overvaller");
  const W = wraakVan(save, nr), regels = W?.intro ?? INTRO[gebied] ?? INTRO.woud, wie = W && { naam: W.namen[Math.floor(nr / HINDERLAAG.wraak.om) % W.namen.length], titel: W.titel, uitrusting: { ...T.uitrusting, ...W.kleren } };
  return { ...T, ...wie, vrij: undefined, intro: regels[(W ? Math.floor(nr / HINDERLAAG.wraak.om) : nr) % regels.length], beloning: Math.round(T.beloning * H.beloning),
    stats: { ...T.stats, hp: Math.round(T.stats.hp * H.hp), kracht: Math.max(1, T.stats.kracht + H.kracht) } };
}
