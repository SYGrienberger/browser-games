// Wat meer moves delen: een houding vasthouden, de treffer, een schokgolf, en waar iets is in beeld.
import { wait, tween, ease } from "../../../../kern/dom.js";
import { naarPose, GROND } from "../../../../kern/podium.js";
import { plekOp } from "../../../../kern/vlucht.js";
import { tussen } from "../../../../kern/effectdoek.js";
import { POSES } from "../../../../spel/figuur.js";
import { gevolg, hoogte } from "../treffer.js";

export { wait, tween, ease, naarPose, GROND, plekOp, tussen, gevolg, hoogte, POSES };
const S = POSES.staan;
// Houdingen om iets op te roepen: arm omhoog, arm vooruit, en gebald.
export const OMHOOG = { ...S, lean: -8, R: [-172, 14, -14, 0], L: [-40, 34, -40, 0], Rl: [-10, 6], Ll: [14, 6], w: 4 };
export const VOORUIT = { ...S, lean: 10, R: [-30, 22, -60, 0], L: [-90, 4, -4, 0], Rl: [-30, 20], Ll: [24, 8], s: 85, draai: 20 };
export const LADEN = { ...S, lean: 8, R: [-20, 26, -90, 0], L: [-50, 14, -110, 0], Rl: [-40, 58], Ll: [12, 46], s: 70 };
export const hand = (f, links = true) => (f.rig.R ? plekOp(f, (links ? f.rig.L : f.rig.R).hand) : { x: f.x, y: GROND - 120 });

// Waar de treffer valt.
export const plekVan = (K, e) => ({ x: K.d.x - (e.raak ? 6 : -34) * K.dir, y: GROND - hoogte(e.zone) - (e.raak ? 0 : 20) });
// De treffer zelf (het getal, het geluid, terugdeinzen) en daarna weer overeind.
export async function treffer(K, e, klank = "vuist") {
  const { B, d } = K; B.hudBij();
  await gevolg(B, e, { dir: K.dir, zone: e.zone ?? "romp", klank });
  if (B.g.s[e.doel].hp > 0) naarPose(d, B.rustPose(e.doel), 220);
}
export const golf = (K, x, y, kleuren, r = 60, ms = 320, plat = 1) => K.D.laag(ms, (P, t) => { P.zicht(1 - t * t); kleuren.forEach((k, i) => { const q = r * ease(t) * (1 - i * 0.2); P.ring(x, y, q, q * plat, k, 4 - 2 * t); }); });
export const spat = (K, x, y, kleur, n = 16, kracht = 120, meer = {}) => K.D.strooi(n, () => { const a = Math.random() * Math.PI * 2, s = tussen(0.3, 1) * kracht; return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, wrijf: 2, leef: tussen(0.25, 0.6), kleur, ...meer }; });
export const stof = (K, x, n = 10, kracht = 60) => K.D.strooi(n, () => ({ x: x + tussen(-14, 14), y: GROND - 2, vx: tussen(-1, 1) * kracht, vy: tussen(-1, -0.2) * kracht, g: 120, leef: tussen(0.3, 0.7), kleur: ["#c9a77a", "#a8875a", "#8a6b45"], maat: 5, grond: GROND }));
