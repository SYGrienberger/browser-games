// Niets steekt door iets anders heen: na elke houding duwt dit de armen, het wapen en het schild uit het lijf, het pantser,
// het hoofd en de benen. Zo klopt elke houding bij elk postuur en elk pantser, ook halverwege een beweging, en hoeft een
// nieuw pantser of een nieuwe aanval er niets voor te doen. scripts/check/klippen.js meet of het klopt.
// Het lijf (hoe breed en diep, en wat erin zit) staat in botsen/lijf.js; alles is in de maten van de romp (rig.torso).
import * as THREE from "three";
import { V, duw, diepst, inStaaf } from "./botsen/lijf.js";
export { benen, omgeving, meetLijf } from "./botsen/lijf.js";

const RUIM = 0.01, q1 = new THREE.Quaternion(), P = V();

// De punten van een arm: elleboog, onderarm, hand, elk [plek, dikte].
function armPunten(rig, k) {
  const { sh, el } = rig[k], M = rig.M, S = sh.parent.position, r = rig.lijf.arm[k];
  const E = V(0, -M.upper, 0), H = V(0, -M.fore - 0.03, 0).applyQuaternion(el.quaternion).add(E);
  E.applyQuaternion(sh.quaternion).add(S); H.applyQuaternion(sh.quaternion).add(S);
  return { S, E, H, p: [0, 0.35, 0.7, 1].map((t) => [V().lerpVectors(E, H, t), t === 1 ? 0.045 : r]) };
}
const draaiArm = (rig, k, as_, hoek) => rig[k].sh.quaternion.premultiply(q1.setFromAxisAngle(as_, hoek));
const ergste = (om, punten, kant) => { let erg = { d: 0 }; for (const [p, r, x] of punten) { const d = diepst(om, p, r + RUIM, kant); if (d > erg.d) erg = { d, p, x, weg: duw.clone() }; } return erg; };
// Het stuk wapen voorbij de vuist, als losse punten langs de steel.
function steel(W, H, y) {
  const uit = []; for (let s = W.van; s <= W.tot; s += 0.07) if (Math.abs(s) > 0.12) uit.push([V().copy(y).multiplyScalar(s).add(H), s > 0 ? W.dik : 0.02, s]);
  return uit;
}

// Een arm draait om de schouder tot hij vrij is. y: de richting van het wapen in die hand; dat houdt zijn stand en
// schuift met de hand mee, dus een steek blijft op zijn doel gericht.
export function duwArm(rig, k, om, y = null, naast = V()) {
  const kant = k === "R" ? 1 : -1, W = rig.lijf.wapen;
  for (let i = 0; i < 20; i++) {
    const A = armPunten(rig, k), e = ergste(om, y && W ? [...A.p, ...steel(W, V().addVectors(A.H, naast), y)] : A.p, kant); if (e.d < 0.003) break;
    const arm = (e.x === undefined ? e.p : A.H).clone().sub(A.S), draai = arm.cross(e.weg), l = draai.length(); if (l < 0.02) break;
    draaiArm(rig, k, draai.divideScalar(l), Math.min(0.25, e.d / Math.max(0.12, l)));
  }
  if (y && W && W.van < -0.2) elleboogUit(rig, y, naast, om);
  return armPunten(rig, k);
}
// Een speer steekt achter de hand door: de elleboog zwenkt om de lijn van schouder naar hand opzij, tot de steel erlangs kan.
function elleboogUit(rig, y, naast, om) {
  const { sh, el } = rig.R, voor = sh.quaternion.clone(), W = rig.lijf.wapen, voorD = ergste(om, armPunten(rig, "R").p, 1).d; let hoek = 0;
  for (let i = 0; i < 10; i++) {
    const A = armPunten(rig, "R"), H = V().addVectors(A.H, naast), S = V(0, 0, 0).copy(A.S); let erg = 0, weg = V();
    for (const [p, r] of steel(W, H, y)) { if (r !== 0.02) continue; for (const s of [[S, A.E, rig.lijf.boven], [A.E, V().lerpVectors(A.E, A.H, 0.5), rig.lijf.arm.R]]) { const d = inStaaf(s, p, r + RUIM, P, -1); if (d > erg) { erg = d; weg = P.clone().negate(); } } }
    if (erg < 0.003) break;
    const lijn = V().subVectors(A.H, S).normalize(), e = V().subVectors(A.E, S), dwars = e.addScaledVector(lijn, -e.dot(lijn)), l = Math.max(0.05, dwars.length()), kant = V().crossVectors(lijn, dwars).dot(weg);
    const stap = Math.max(-0.3, Math.min(0.3, ((kant >= 0 ? 1 : -1) * erg) / l)); if (Math.abs(hoek + stap) > 1.4) break; hoek += stap; draaiArm(rig, "R", lijn, stap);
  }
  if (hoek && ergste(om, armPunten(rig, "R").p, 1).d > Math.max(0.01, voorD)) sh.quaternion.copy(voor);
}
// De punt blijft boven de grond: wijst hij te ver omlaag, dan kantelt het wapen net genoeg omhoog. q: zijn stand.
export function bovenDeGrond(rig, om, H, q) {
  const W = rig.lijf.wapen, y = V(0, 1, 0).applyQuaternion(q); if (!W) return;
  const op = V(0, 1, 0).applyQuaternion(om.terug), hand = op.dot(H) + rig.hips.position.y + rig.root.position.y / rig.root.scale.y;
  const nu = y.dot(op), minst = Math.max(-1, Math.min(0.9, (0.02 + W.breed - hand) / W.tot)); if (nu >= minst) return;
  const as_ = V().crossVectors(y, op); if (as_.lengthSq() < 1e-6) return;
  q.premultiply(q1.setFromAxisAngle(as_.normalize(), Math.asin(minst) - Math.asin(Math.max(-1, nu))));
}
// Zit het wapen dan nog ergens in, dan kantelt het een klein beetje om de hand (hoogstens een graad of twintig). q: zijn stand.
export function kantelWapen(rig, om, H, q) {
  const W = rig.lijf.wapen, y = V(0, 1, 0).applyQuaternion(q); if (!W) return y;
  let over = 0.36;
  for (let i = 0; i < 12 && over > 0; i++) {
    const e = ergste(om, steel(W, H, y), 1); if (e.d < 0.003) break;
    const as_ = V().copy(y).multiplyScalar(e.x).cross(e.weg), l = as_.length(); if (l < 0.02) break;
    const hoek = Math.min(over, 0.12, e.d / l); over -= hoek; q.premultiply(q1.setFromAxisAngle(as_.divideScalar(l), hoek)); y.set(0, 1, 0).applyQuaternion(q);
  }
  return y;
}
// De hand blijft waar hij is (aan een pees, een kolf); alleen de elleboog zwenkt weg uit het lijf.
export function zwenkVrij(rig, k, om) {
  let hoek = 0;
  for (let i = 0; i < 14; i++) {
    const A = armPunten(rig, k), e = ergste(om, A.p, k === "R" ? 1 : -1); if (e.d < 0.003) break;
    const lijn = V().subVectors(A.H, A.S).normalize(), d = e.p.clone().sub(A.S), dwars = d.addScaledVector(lijn, -d.dot(lijn)), l = dwars.length(); if (l < 0.03) break;
    const stap = Math.max(-0.3, Math.min(0.3, (e.d * (Math.sign(V().crossVectors(lijn, dwars).dot(e.weg)) || 1)) / l)); if (Math.abs(hoek + stap) > 1.6) break;
    hoek += stap; draaiArm(rig, k, lijn, stap);
  }
  duwArm(rig, k, om);
}
// tot: hoe ver langs de onderarm (aan één gevest zitten de handen tegen elkaar)
export const armStaven = (rig, A, tot = 1) => [[A.S, A.E, rig.lijf.boven], [A.E, V().lerpVectors(A.E, A.H, tot), rig.lijf.arm.R]];
export const wapenStaaf = (rig, H, y) => { const W = rig.lijf.wapen; return W ? [[V().copy(y).multiplyScalar(W.van).add(H), V().copy(y).multiplyScalar(W.tot).add(H), 0.02]] : []; };

// Wijst de steel langs de onderarm terug, dan ligt hij ernaast in de hand in plaats van erdoorheen.
export function naastDeArm(rig, y) {
  const W = rig.lijf.wapen, uit = V(); if (!W) return uit;
  const A = armPunten(rig, "R"), terug = A.E.sub(A.H).normalize(), langs = y.dot(terug), t = Math.max(0, Math.min(1, (Math.abs(langs) - 0.7) / 0.17)); if (!t || (langs < 0 && W.van > -0.2)) return uit;
  uit.crossVectors(terug, V(0, 1, 0)); if (uit.x < 0) uit.negate(); uit.x += 0.01;
  const kant = langs < 0 ? -1 : 1; uit.addScaledVector(y, kant * 4).addScaledVector(terug, -kant * 4 * langs);      // naar de kant waar hij al heen wijst
  return uit.normalize().multiplyScalar(Math.min(0.055, rig.lijf.arm.R + 0.022) * t);
}

// De linkerhand aan de steel (H: de rechterhand, y: de richting van de steel). Hij pakt hem op g (meter vanaf de
// rechterhand), en schuift langs de steel tot hij erbij kan en de arm vrij is; dan zwenkt de elleboog nog weg.
export function handAanSteel(rig, om, H, y, g, k) {
  const W = rig.lijf.wapen, M = rig.M, boven = M.upper, vol = M.fore + 0.03, { sh, el } = rig.L, S = sh.parent.position;
  const kort = g < 0, min = kort ? -0.12 : W.van + 0.06, max = kort ? -0.08 : Math.max(0.16, W.tot - 0.35), begin = sh.quaternion.clone(), buig = el.rotation.x, D = V(), arm = V(), q = new THREE.Quaternion();
  const zet = () => {
    D.copy(y).multiplyScalar(g).add(H).sub(S);
    const ver = Math.min(boven + vol - 0.004, Math.max(Math.abs(boven - vol) + 0.02, D.length())), e = Math.acos(Math.max(-1, Math.min(1, (ver * ver - boven * boven - vol * vol) / (2 * boven * vol))));
    arm.set(0, -boven - vol * Math.cos(e), vol * Math.sin(e)).normalize(); el.rotation.x = -e; sh.quaternion.setFromUnitVectors(arm, D.normalize());
  };
  // niet verder dan hij kan reiken: naar het punt op de steel dat het dichtst bij de schouder is
  const dicht = Math.max(min, Math.min(max, V().subVectors(S, H).dot(y))), reik = boven + vol - 0.02;
  if (V().copy(y).multiplyScalar(g).add(H).distanceTo(S) > reik) { let a = 0, b = 1; const g0 = g; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; g = g0 + (dicht - g0) * m; if (V().copy(y).multiplyScalar(g).add(H).distanceTo(S) > reik) a = m; else b = m; } }
  zet();
  let zwenk = 0;
  for (let i = 0; i < 14; i++) {
    const A = armPunten(rig, "L"), e = ergste(om, A.p, -1); if (e.d < 0.003) break;
    const lijn = V().subVectors(A.H, S).normalize(), arm_ = e.p.clone().sub(S), dwars = arm_.sub(V().copy(lijn).multiplyScalar(arm_.dot(lijn))), l = dwars.length(), om_ = V().crossVectors(lijn, dwars).dot(e.weg);
    if (l > 0.03) zwenk += Math.max(-0.35, Math.min(0.35, (e.d * om_ / l) / l));
    zwenk = Math.max(-1.9, Math.min(1.9, zwenk));
    if (!kort) g = Math.max(min, Math.min(max, g + e.d * 1.5 * Math.sign(y.dot(e.weg) || 1) * Math.min(1, Math.abs(y.dot(e.weg)) + 0.3)));
    zet(); sh.quaternion.premultiply(q1.setFromAxisAngle(D, zwenk));
  }
  // komt hij er niet bij, of alleen dwars door het lijf, dan laat hij los (vloeiend) en houdt hij zijn eigen houding
  const A = armPunten(rig, "L"), mis = Math.max(V().copy(y).multiplyScalar(g).add(H).distanceTo(A.H) - 0.03, ergste(om, A.p, -1).d - 0.01), t = Math.max(0, Math.min(1, mis / 0.15));
  k *= 1 - t * t * (3 - 2 * t);
  // pakken en loslaten kost een levend figuur even tijd (rig.zwaai: de klok van zwaai.js)
  const Z = rig.zwaai; if (Z) { const dt = Math.max(0, Z.t - (Z.gripT ?? Z.t)) * 8, nu = Z.grip ?? 0; k = nu + Math.max(-dt, Math.min(dt, k - nu)); Z.grip = k; Z.gripT = Z.t; }
  sh.quaternion.copy(begin.slerp(q.copy(sh.quaternion), k)); el.rotation.x = buig + (el.rotation.x - buig) * k;
  duwArm(rig, "L", om);
}

// Het schild schuift naar voren (langs zijn eigen richting) tot arm, hoofd en been erachter zitten.
export function duwSchild(rig, om, A, n) {
  const R = rig.lijf.schild; let uit = 0; if (!R) return 0;
  const achter = (p, r) => { const v = V().subVectors(p, A.H), z = v.dot(n); if (v.lengthSq() - z * z < (R + r) ** 2) uit = Math.max(uit, z + r - 0.03); };
  for (const t of [0.4, 0.55, 0.7, 0.85, 1]) achter(V().lerpVectors(A.S, A.E, t), rig.lijf.boven); achter(om.nek, 0.12);
  for (const [a, b, r] of om.staven) for (const t of [0.3, 0.6, 1]) achter(V().lerpVectors(a, b, t), r);
  return Math.min(0.2, Math.max(0, uit));
}
