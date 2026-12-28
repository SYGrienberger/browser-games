// Hinderlagen: wie je onderweg overvalt en hoe groot de kans is. Een overvaller is een willekeurige vechter
// uit het gebied waar je loopt (maakTegen), maar zwakker: hij moet je tocht spannend maken, niet stuk.
import { REGELS } from "./gevechten.js";
import { TITEL, INTRO, WRAAK, VETE } from "./hinderlaag/teksten.js";
import { meter } from "../spel/keuzes.js";
import { maakTegen, vrijStand } from "./vrijspel.js";

export const HINDERLAAG = {
  // [vast, per pixel op de kaart, hoogstens]
  gebied: [0.02, 0.00012, 0.12], wereld: [0.06, 0.0001, 0.18],      // gemiddeld zo'n 9% en 16%: een verrassing, geen tol
  hp: 0.55, kracht: -1, beloning: 0.6, xp: 0.6,      // × leven, + kracht, × de beloning en ervaring van vrij spel
  wraak: { vanaf: 40, om: 3 },                       // zit je meter zo ver aan een kant, dan is elke derde overvaller iemand die daar boos om is
  vete: { hp: [1.6, 0.2], kracht: 2, max: 3, loon: 3, xp: 1.5 },   // iemand die je al eens versloeg (spel/vete.js): × leven [vast, per keer], + kracht per keer (hoogstens max keer), × beloning
  groei: 10,                                         // hoogstens met zoveel vrije overwinningen mee sterker
};

// Wie er boos op je is: wie voor Rome koos, komt Bataven tegen met een rekening; wie voor zijn volk koos, een Romeinse patrouille.
export function wraakVan(save, nr) {
  const m = meter(save), W = HINDERLAAG.wraak;
  return Math.abs(m) >= W.vanaf && nr % W.om === 0 ? WRAAK[m > 0 ? "romein" : "germaan"] : null;
}

export const ALS_OVERVALLER = 5000;                  // vanaf hier tellen de overvallers in maakTegen (vrij spel begint bij 0)
const alsOvervaller = (T, H = HINDERLAAG) => ({ ...T, vrij: undefined, beloning: Math.round(T.beloning * H.beloning), stats: { ...T.stats, hp: Math.round(T.stats.hp * H.hp), kracht: Math.max(1, T.stats.kracht + H.kracht) } });

// Iemand die je al eens versloeg: hetzelfde gezicht en dezelfde spullen, zo sterk als het gebied waar hij je nu vindt.
function oudeBekende(save, T) {
  const V = save.vete, O = HINDERLAAG.vete, keer = Math.min(O.max, V.keer), wie = maakTegen(REGELS[V.gebied], 0, V.p), t = alsOvervaller(T);
  return { ...wie, naam: V.naam, vrij: undefined, vete: true, titel: "Oude bekende", intro: VETE[Math.min(V.keer, VETE.length) - 1], beloning: t.beloning * O.loon,
    stats: { ...t.stats, blok: wie.stats.blok, hp: Math.round(t.stats.hp * (O.hp[0] + O.hp[1] * keer)), kracht: t.stats.kracht + O.kracht * keer } };
}

// De overvaller van de hinderlaag waar je nu in zit (save.tocht.val), of van de vorige als die net voorbij is.
export function overvaller(save, gebied = save.tocht.gebied) {
  const G = REGELS[gebied], H = HINDERLAAG, nr = save.tocht.val?.nr ?? save.tocht.nr;
  const T = maakTegen(G, Math.min(H.groei, vrijStand(save, gebied).w), ALS_OVERVALLER + nr, TITEL[gebied] ?? "Overvaller");
  if (save.tocht.val?.vete && save.vete) return oudeBekende(save, T);
  const W = wraakVan(save, nr), regels = W?.intro ?? INTRO[gebied] ?? INTRO.woud, wie = W && { naam: W.namen[Math.floor(nr / HINDERLAAG.wraak.om) % W.namen.length], titel: W.titel, uitrusting: { ...T.uitrusting, ...W.kleren } };
  return { ...alsOvervaller(T), ...wie, intro: regels[(W ? Math.floor(nr / HINDERLAAG.wraak.om) : nr) % regels.length] };
}
