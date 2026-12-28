// Houdingen: hoe een figuur staat, mengen van twee houdingen, lopen, en een houding op het model zetten.
import * as THREE from "three";
import { meebewegen } from "./passen.js";
import { hangLos } from "./zwaai.js";
import { STIJL } from "./maten.js";
import { benen as benenVan, omgeving, duwArm, naastDeArm, kantelWapen, bovenDeGrond, zwenkVrij, handAanSteel, armStaven, wapenStaaf, duwSchild } from "./botsen.js";

const D = Math.PI / 180;
export const POSES = {
  staan:    { lean: 3,  R: [-15, 8, -60, 0], L: [-25, 10, -70, 0], Rl: [-12, 8], Ll: [10, 6], w: 8, s: 25 },
  stoot:    { lean: 14, R: [-80, 6, -10, 0], L: [-35, 10, -60, 0], Rl: [-28, 14], Ll: [24, 8], w: 88, s: 20 },
  klap:     { lean: -6, R: [-165, 8, -50, 0], L: [-30, 10, -70, 0], Rl: [-16, 8], Ll: [14, 6], w: -70, s: 25 },
  verdedig: { lean: -4, R: [-10, 10, -55, 0], L: [-60, 8, -45, 0], Rl: [-22, 18], Ll: [22, 16], w: 20, s: 0 },
  juich:    { lean: -6, R: [-175, 12, -10, 0], L: [-20, 25, -40, 0], Rl: [-6, 4], Ll: [6, 4], w: 0, s: 40 },
  rust:     { lean: 0,  R: [-4, 6, -8, 0], L: [-4, 6, -8, 0], Rl: [-2, 2], Ll: [2, 2], w: 30, s: 90 },
  // gevechtsanimaties
  stoot_aan: { lean: -6, R: [-20, 20, -85, 0], L: [-45, 10, -60, 0], Rl: [-22, 10], Ll: [20, 8], w: 88, s: 20 },
  slag:     { lean: 18, R: [-45, 8, -10, 0], L: [-25, 10, -70, 0], Rl: [-32, 16], Ll: [28, 10], w: 135, s: 25 },
  raak:     { lean: -16, R: [-5, 28, -40, 0], L: [-15, 25, -35, 0], Rl: [-4, 22], Ll: [18, 6], w: -15, s: 45 },
  uitpuffen: { lean: 14, R: [-12, 10, -25, 0], L: [-12, 10, -25, 0], Rl: [-8, 10], Ll: [8, 10], w: 36, s: 70 },
  schop:    { lean: -18, R: [-40, 30, -60, 0], L: [-50, 30, -50, 0], Rl: [-72, 4], Ll: [16, 14], w: 30, s: 30 },
  zit:      { lean: 7,  R: [-38, 7, -48, 0], L: [-34, 7, -56, 0], Rl: [-74, 80], Ll: [-90, 84], w: 0, s: 90 },     // op een stronk bij het vuur
  zit_praat: { lean: 11, R: [-52, 16, -88, 0], L: [-34, 7, -56, 0], Rl: [-74, 80], Ll: [-90, 84], w: 0, s: 90 },
  duik:     { lean: 34, R: [-50, 14, -96, 0], L: [-58, 14, -92, 0], Rl: [-62, 88], Ll: [6, 78], w: 40, s: 20 },
  borst:    { lean: -10, R: [-70, 34, -122, 0], L: [-68, 42, -118, 0], Rl: [-14, 6], Ll: [14, 6], w: 60, s: 15 },
};
// Mengt twee poses (t = 0..1) voor vloeiende overgangen.
export function blendPose(a, b, t) {
  const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * t);
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = m(a[k] ?? 0, b[k] ?? 0); return o;   // draai, hop … mogen ontbreken
}
// Loopcyclus bovenop een pose; fase in radialen.
export function walkPose(p, fase) {
  const s = Math.sin(fase), o = structuredClone(p);
  o.Rl[0] += 26 * s; o.Ll[0] -= 26 * s; o.Rl[1] += Math.max(0, -s) * 35; o.Ll[1] += Math.max(0, s) * 35;
  o.R[0] -= 10 * s; o.L[0] += 10 * s;
  return o;
}
const tmpQ = new THREE.Quaternion();
const rootQ = new THREE.Quaternion();
// Zet een wapen/schild zo dat het t.o.v. het hele figuur (root) de gegeven draaiing heeft,
// los van hoe het figuur zelf gedraaid staat of valt.
function aim(obj, euler, root) {
  obj.parent.getWorldQuaternion(tmpQ); root.getWorldQuaternion(rootQ);
  const rel = rootQ.invert().multiply(tmpQ);              // ouder t.o.v. de root
  obj.quaternion.copy(rel.invert().multiply(new THREE.Quaternion().setFromEuler(euler)));
}
export function pose(rig, name) {
  rig.root.rotation.set(0, 0, 0);
  applyPose(rig, POSES[name] ?? POSES.staan);
}
// Een hand (kant R of L) naar een punt van een wapen (obj): schouder en elleboog buigen zo dat de hand op die hoogte
// uitkomt. k (0..1) mengt met de gewone houding, zodat de hand er rustig naartoe gaat.
// zwenk draait de elleboog om de lijn van schouder naar hand (graden): zo komt hij omhoog als je een boog spant.
const doelP = new THREE.Vector3(), armR = new THREE.Vector3(), doelQ = new THREE.Quaternion(), zwenkQ = new THREE.Quaternion();
function handNaar(rig, kant, obj, punt, k, zwenk = 0) {
  const boven = rig.M.upper, onder = rig.M.fore + 0.03, { sh, el } = rig[kant];
  rig.root.updateMatrixWorld(true);
  rig.torso.worldToLocal(obj.localToWorld(doelP.set(...punt))).sub(sh.parent.position);
  const ver = Math.min(boven + onder - 0.004, Math.max(Math.abs(boven - onder) + 0.02, doelP.length()));
  const e = Math.acos(Math.max(-1, Math.min(1, (ver * ver - boven * boven - onder * onder) / (2 * boven * onder))));
  armR.set(0, -boven - onder * Math.cos(e), onder * Math.sin(e)).normalize();
  doelQ.setFromUnitVectors(armR, doelP.normalize());
  if (zwenk) doelQ.premultiply(zwenkQ.setFromAxisAngle(doelP, zwenk * D));
  sh.quaternion.slerp(doelQ, k);
  el.rotation.x += (-e - el.rotation.x) * k;
}
// Met het afstandswapen in de hand (figuur/afstand.js). Extra in de houding: v en vy (het wapen op en neer, en om),
// kv (het koord van een stokslinger), steun (0..1: de andere hand aan het wapen), pees (die hand aan de pees),
// trek (hoe ver gespannen), los (een slinger die openklapt), zwenk (de elleboog van die hand).
function metAfstand(rig, p) {
  const S = rig.schiet;
  aim(rig.ver, new THREE.Euler((p.v ?? 0) * D, (p.vy ?? 0) * D, (p.vz ?? 0) * D, "YXZ"), rig.root);
  S.zet(p);
  if (S.sch) { rig.root.updateMatrixWorld(true); aim(S.sch, new THREE.Euler((p.kv ?? 0) * D, 0, 0), rig.root); }
  if (p.steun > 0) handNaar(rig, S.hand === "R" ? "L" : "R", rig.ver, S.greep(p), p.steun, p.zwenk ?? 0);
  if (p.steun > 0) zwenkVrij(rig, S.hand === "R" ? "L" : "R", omgeving(rig));
}
// Zet een pose-object (zie POSES) op het model; dy tilt het hele figuur op (lopen, springen).
export function applyPose(rig, p, dy = 0) {
  rig.root.rotation.order = "YXZ";
  rig.torso.rotation.x = (p.lean + STIJL.lean) * D;
  for (const [k, side] of [["R", 1], ["L", -1]]) {
    const [f, s, e, wr] = p[k];
    rig[k].sh.rotation.set(f * D, 0, side * s * D);
    rig[k].el.rotation.set(e * D, 0, 0);
    rig[k].hand.rotation.set(wr * D, 0, 0);
  }
  // benen: door de knieën, iets wijder uit elkaar en met de voeten plat; de heup zakt mee, zodat
  // de laagste voet altijd op de grond staat
  const S = STIJL, M = rig.M, st = S.stand, vol = M.thigh + M.shin;
  let laag = 0;
  for (const [k, side, i] of [["Rl", 1, 0], ["Ll", -1, 1]]) {
    const h = (p[k][0] + st[i][0]) * D, kn = (p[k][1] + st[i][1]) * D;
    rig[k].hip.rotation.set(h, 0, side * S.wijd * D); rig[k].knee.rotation.x = kn;
    rig[k].foot.rotation.x = -Math.max(-0.6, Math.min(0.9, h + kn)) * 0.85;
    laag = Math.max(laag, (M.thigh * Math.cos(h) + M.shin * Math.cos(h + kn)) * Math.cos(S.wijd * D));
  }
  const draai = (p.draai ?? 0) * D;
  rig.torso.rotation.y = draai; rig.head.rotation.y = -draai * 0.8;
  rig.head.rotation.x = -(p.lean * 0.5 + STIJL.lean) * D;
  if (rig.losHaar) rig.losHaar.rotation.set(-rig.head.rotation.x, -rig.head.rotation.y, 0);   // lang haar blijft langs de rug hangen
  if (rig.zwaai) hangLos(rig, rig.zwaai);
  const benen = `${p.Rl[0]} ${p.Ll[0]} ${rig.zwaai?.voor.toFixed(2)}`;
  if (rig.benen !== benen) { rig.benen = benen; const b = benenVan(rig); rig.rokken.forEach((o, i) => meebewegen(rig, o, b, o.geometry.type === "BoxGeometry" ? 3 : i)); }
  rig.root.position.y = dy + (p.hop ?? 0) + (laag - vol) * rig.root.scale.y;
  rig.root.updateMatrixWorld(true);
  // niets steekt door iets anders heen (botsen.js)
  const om = omgeving(rig), hand = (k) => rig[k].sh.quaternion.clone().multiply(rig[k].el.quaternion).multiply(rig[k].hand.quaternion).invert();
  if (rig.schiet?.inHand) { duwArm(rig, "R", om); duwArm(rig, "L", om); rig.root.updateMatrixWorld(true); return metAfstand(rig, p); }
  const stand = om.terug.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.w * D, (p.wy ?? 0) * D, 0, "YXZ"))), y = new THREE.Vector3(0, 1, 0).applyQuaternion(stand);
  const naast = naastDeArm(rig, y), R = duwArm(rig, "R", om, y, naast), H = R.H.clone().add(naast), q = hand("R");
  bovenDeGrond(rig, om, H, stand); y.copy(kantelWapen(rig, om, H, stand));
  rig.weapon.quaternion.copy(q).multiply(stand); rig.weapon.position.copy(naast).applyQuaternion(q);
  const los = { ...om, staven: [...om.staven, ...armStaven(rig, R, p.twee > 0 ? 0.5 : 1)] };
  let links = null;
  if (p.twee > 0 && rig.lijf.wapen) handAanSteel(rig, los, H, y, p.greep ?? 0, p.twee);
  else if (rig.zwaai) { rig.zwaai.grip = 0; rig.zwaai.gripT = rig.zwaai.t; }
  if (!(p.twee > 0 && rig.lijf.wapen)) links = duwArm(rig, "L", { ...los, staven: [...los.staven, ...wapenStaaf(rig, H, y)] });
  rig.root.updateMatrixWorld(true);
  aim(rig.shield, new THREE.Euler(0, -p.s * D, 0), rig.root);
  const n = new THREE.Vector3(Math.sin(-p.s * D), 0, Math.cos(p.s * D));
  rig.shield.position.set(0, 0, links ? duwSchild(rig, om, links, n.clone().applyQuaternion(om.terug)) : 0).applyQuaternion(rig.shield.quaternion);
}
