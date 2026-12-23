// Wat er door de lucht vliegt: pijlen, bouten, stenen, spiesen, potten. Elk model ligt langs +z (de punt voorop),
// met het midden op 0. Hetzelfde model zit op de pees, in de koker, in de lucht en in het schild van de ander.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { C, box, cyl, ball, cone } from "./bouw.js";
import { STOFFEN } from "../../data/stoffen.js";

const Q = Math.PI / 2;
const schacht = (g, l, r, kleur) => g.add(cyl(r, r, l, mat(kleur), 0, 0, 0, 5).rotateX(Q));
const punt = (g, l, r, lang) => { const p = cone(r, lang, mat(C.metal), 0, 0, l / 2 + lang / 2 - 0.01, 4); p.rotateX(Q); p.scale.x = 0.55; g.add(p); };
// veren aan de staart: drie blaadjes rond de schacht
const veren = (g, l, lang, hoog, kleur) => { for (let i = 0; i < 3; i++) { const v = box(0.006, hoog, lang, mat(kleur, null, THREE.DoubleSide), 0, hoog / 2, 0), d = new THREE.Group(); d.add(v); d.rotation.z = (i / 3) * Math.PI * 2; d.position.z = -l / 2 + lang / 2 + 0.01; g.add(d); } };

const LENGTE = { boog: 0.66, kruisboog: 0.34, plumbata: 0.46, werpspies: 1.0, harpoen: 1.05, slinger: 0.07, stokslinger: 0.1, werpsteen: 0.13, brandpot: 0.16 };
const BOUW = {
  boog(g) { const l = LENGTE.boog - 0.07; schacht(g, l, 0.0075, C.wood); punt(g, l, 0.022, 0.07); veren(g, l, 0.12, 0.034, C.red); },
  kruisboog(g) { const l = LENGTE.kruisboog - 0.07; schacht(g, l, 0.011, C.woodD); punt(g, l, 0.026, 0.07); veren(g, l, 0.09, 0.032, C.leather); },
  plumbata(g) { const l = LENGTE.plumbata - 0.1; schacht(g, l, 0.01, C.wood); punt(g, l, 0.022, 0.1); g.add(ball(0.036, mat("#6d7078"), 0, 0, l / 2 - 0.06, 8, 6)); veren(g, l, 0.11, 0.045, C.linen); },
  werpspies(g) { const l = LENGTE.werpspies - 0.14; schacht(g, l, 0.012, C.wood); punt(g, l, 0.026, 0.14); g.add(cyl(0.017, 0.017, 0.12, mat(C.leatherD), 0, 0, -0.02, 6).rotateX(Q)); },
  harpoen(g) {
    const l = LENGTE.harpoen - 0.14; schacht(g, l, 0.014, C.woodD); punt(g, l, 0.026, 0.14);
    for (const s of [1, -1]) { const w = cone(0.012, 0.09, mat(C.metal), 0, s * 0.028, l / 2 + 0.01, 4); w.rotation.x = -Q + s * 0.5; g.add(w); }
    g.add(cyl(0.024, 0.024, 0.09, mat(C.linen), 0, 0, 0.12, 7).rotateX(Q), cyl(0.02, 0.02, 0.04, mat(C.metalD), 0, 0, l / 2 - 0.03, 6).rotateX(Q));
  },
  slinger(g) { const b = ball(0.034, mat(C.metalD), 0, 0, 0, 6, 5); b.scale.set(0.85, 0.85, 1.25); g.add(b); },
  stokslinger(g) { const b = ball(0.052, mat(C.metalD), 0, 0, 0, 6, 5); b.scale.set(1, 0.85, 1.1); g.add(b, box(0.03, 0.03, 0.03, mat(C.metal), 0.02, 0.03, 0.02)); },
  werpsteen(g) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068), mat(C.metalD)); b.scale.set(1, 0.85, 1.05); g.add(b, box(0.05, 0.03, 0.05, mat(C.metal), 0.01, 0.045, 0.01)); },
  brandpot(g) { g.add(ball(0.07, mat("#a8562e"), 0, 0, 0, 9, 7), cyl(0.034, 0.04, 0.05, mat("#8a4423"), 0, 0.07, 0, 8), cyl(0.072, 0.072, 0.018, mat("#e0b060"), 0, 0.005, 0, 9), box(0.022, 0.05, 0.022, mat(C.linen), 0, 0.115, 0), box(0.03, 0.035, 0.03, mat("#ff9a2a"), 0, 0.15, 0), box(0.016, 0.03, 0.016, mat("#ffe27a"), 0, 0.17, 0)); },
};

// Hoe hij vliegt: snel (podiumpixels per seconde), boog (hoe hoog), draai (omwentelingen onderweg; anders wijst de
// punt vooruit), spoor (kleuren achter hem), val: wat er gebeurt als hij neerkomt (steekt, stuitert, breekt).
const PIJL = { snel: 900, boog: 10, draai: 0, spoor: ["#ffffff", "#dfe6ee"], val: "steekt" };
export const VLUCHT = {
  boog: PIJL, hoornboog: PIJL,
  kruisboog: { ...PIJL, snel: 1250, boog: 3, spoor: ["#ffffff", "#ffe6a0"] },
  plumbata: { ...PIJL, snel: 620, boog: 44, spoor: ["#e8e4d4"] },
  werpspies: { ...PIJL, snel: 640, boog: 34, spoor: ["#e8e4d4"] },
  harpoen: { ...PIJL, snel: 600, boog: 26, spoor: ["#bfe4ea", "#ffffff"], touw: true },
  slinger: { ...PIJL, snel: 850, boog: 14, draai: 3, spoor: ["#d8d2c4"], val: "stuitert" },
  stokslinger: { ...PIJL, snel: 640, boog: 40, draai: 2, spoor: ["#c8bfa8", "#e8e0cc"], val: "stuitert" },
  werpsteen: { ...PIJL, snel: 560, boog: 46, draai: 1.5, spoor: ["#c8bfa8"], val: "stuitert" },
  brandpot: { ...PIJL, snel: 480, boog: 64, draai: 1.5, spoor: ["#ff8a2a", "#ffd84a", "#c8323c", "#6a6468"], val: "breekt" },
};
// een stof met een eigen gloed laat die ook achter (runen, brand, goud)
export const spoorVan = (id, stof) => [...VLUCHT[id].spoor, ...(["runen", "brand", "goud", "zilver"].includes(stof) ? [STOFFEN[stof].kleuren.gold] : [])];

// Het projectiel van een wapen (id uit AFSTANDSWAPENS). Voor een andere stof: roep het aan in metStof.
export function projectiel(id) {
  const g = new THREE.Group(), soort = id === "hoornboog" ? "boog" : id;
  BOUW[soort](g); g.lengte = LENGTE[soort];
  return g;
}
projectiel.LENGTE = LENGTE;
