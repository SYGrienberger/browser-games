// De maten van een strijder: waar de speler uit kiest, en alles wat de lagen daaruit aflezen.
import { GEZICHTEN, NEUZEN, OGEN, BLIKKEN } from "./gezicht.js";

// De bouw van elk figuur, bovenop de schuifjes van de speler (BODY). Alles hangt hieraan, ook de
// uitrusting: die leest haar maten uit measure().
export const STIJL = {
  borst: 1.04, taille: 0.98, arm: 1.22, been: 1.12, nek: 1.15, hoofd: 0.98,   // dikte
  armL: 0.98, beenL: 0.97,                                                   // lengte
  hand: 1.12, voet: 1.22, wapen: 1.05, wapenD: 1.25, schaal: 1.03,           // D = dikte
  wijd: 4, stand: [[-6, 12], [2, 12]], lean: 3,   // graden: benen uit elkaar, extra [heup, knie] rechts en links, voorover
  hoek: 14,                                       // zijden van een arm of been
  pixel: 1 / 87,                                  // één beeldpixel op het podium, in meters (voor de ogen)
};

export const BODY = {
  skin: "#f1c09a", eyes: "#3a6ea5",
  height: 1, muscle: 0.5, belly: 0.15, shoulders: 0.5,
  head: 1, nose: 0.4, jaw: 0.5, ears: 0.4, legs: 1,
  gezicht: GEZICHTEN[0], neus: NEUZEN[0], blik: BLIKKEN[0],
};
export const cm = (h) => Math.round(178 + (h - 1) * 150);

// De speler kiest uit vaste opties; kleding en haar passen zich aan de maten aan (measure).
export const SKINS = ["#ffe3cc", "#f6cfae", "#eebf98", "#dca37a", "#c98d64", "#b0764e", "#93603d", "#7a4c30", "#5e3a26", "#47291b"];
// De save onthoudt de plek in de lijst: alleen achteraan aanvullen (de maker sorteert zelf van klein naar groot).
export const LENGTE = [{ naam: "Kort", height: 0.9 }, { naam: "Gemiddeld", height: 1 }, { naam: "Lang", height: 1.1 }, { naam: "Klein", height: 0.85 }, { naam: "Reus", height: 1.15 }];
export const BUIK = [{ naam: "Plat", belly: 0 }, { naam: "Normaal", belly: 0.35 }, { naam: "Dik", belly: 0.85 }, { naam: "Stevig", belly: 0.6 }, { naam: "Bierbuik", belly: 1.05 }];
export const SCHOUDERS = [{ naam: "Smal", shoulders: 0.1 }, { naam: "Normaal", shoulders: 0.5 }, { naam: "Breed", shoulders: 0.95 }];
export const SPIEREN = [{ naam: "Pezig", muscle: 0.2 }, { naam: "Normaal", muscle: 0.5 }, { naam: "Gespierd", muscle: 0.85 }, { naam: "Beer", muscle: 1.15 }];
export const BENEN = [{ naam: "Slank", legs: 0.88 }, { naam: "Normaal", legs: 1 }, { naam: "Stevig", legs: 1.13 }];
export { HAIRCOLORS } from "../kleuren.js";
export function bodyOf(ch) {
  // wat een oudere save niet heeft, blijft zoals het was (spieren hoorden eerst bij de schouders)
  const { jaw, nose, ears } = GEZICHTEN[ch.gezicht ?? 0];
  return { ...BODY, skin: SKINS[ch.huid ?? 2], ...LENGTE[ch.lengte ?? 1], ...BUIK[ch.buik ?? 1], ...SCHOUDERS[ch.schouders ?? 1], ...SPIEREN[ch.spieren ?? ch.schouders ?? 1], ...BENEN[ch.benen ?? 1], naam: undefined,
    jaw, nose, ears, eyes: OGEN[ch.ogen ?? 0], gezicht: GEZICHTEN[ch.gezicht ?? 0], neus: NEUZEN[ch.neus ?? 0], blik: BLIKKEN[ch.blik ?? 0], teken: ch.teken, lijf: ch.lijf };
}

// Alle maten die de lagen nodig hebben, afgeleid van de schuifjes.
export function measure(P) {
  const m = P.muscle, s = P.shoulders, b = P.belly, H = P.height;
  const M = {
    chestR: 0.16 + 0.045 * m + 0.045 * s, waistR: 0.135 + 0.025 * m + 0.075 * b,
    depth: 0.6 + 0.06 * b,
    torsoH: 0.46 * H, armR: 0.04 + 0.025 * m, legR: 0.06 + 0.024 * m + 0.012 * b,
    upper: 0.28 * H, fore: 0.26 * H, thigh: 0.42 * H, shin: 0.42 * H,
    headS: 1.25 * P.head, neckR: 0.048 + 0.018 * m,
  };
  M.chestR *= STIJL.borst; M.waistR *= STIJL.taille; M.armR *= STIJL.arm; M.legR *= STIJL.been * P.legs;
  M.upper *= STIJL.armL; M.fore *= STIJL.armL; M.thigh *= STIJL.beenL; M.shin *= STIJL.beenL; M.headS *= STIJL.hoofd; M.neckR *= STIJL.nek;
  M.shoulderX = M.chestR * 1.18 + 0.01;
  M.hipX = Math.max(M.waistR * 0.62, M.legR * 1.02);
  M.hipY = M.thigh + M.shin + 0.1;
  M.neckY = M.torsoH * 1.15;
  M.bellyR = b > 0.05 ? 0.05 + 0.14 * b : 0;
  M.bellyY = M.torsoH * 0.3; M.bellyZ = M.waistR * M.depth - M.bellyR * 0.25;
  // Hoe ver de romp op hoogte y naar voren steekt (buik meegerekend).
  M.front = (y) => {
    const t = Math.min(1, Math.max(0, (y - 0.07) / M.torsoH));
    let z = (M.waistR + (M.chestR - M.waistR) * t) * M.depth;
    if (M.bellyR) { const dy = (y - M.bellyY) / (0.95 * M.bellyR); if (Math.abs(dy) < 1) z = Math.max(z, M.bellyZ + 0.9 * M.bellyR * Math.sqrt(1 - dy * dy)); }
    return z;
  };
  return M;
}
