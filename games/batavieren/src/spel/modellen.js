// Alles wat op het podium staat is een "model": een mens (spel/figuur.js, met lagen uitrusting) of
// een monster (hier). Ze hebben dezelfde vorm (rig.root + poses uit POSES), zodat het podium, de
// animaties en het gevecht niet hoeven te weten wat ze tekenen:
//   bouwModel(look)        look.monster ? het monster : een mens
//   zetPose(rig, p, dy)    een pose uit POSES (staan, stoot, klap, juich …): een monster vertaalt
//                          die zelf naar zijn lijf (nek, kaak, vleugels, poten, staart)
//   zetVal(rig, v)         omvallen (0 = staat, 1 = ligt)
// Een nieuw monster = een functie in MODELLEN die een rig teruggeeft met root, zetPose en zetVal, en
// die elk onderdeel een nummer geeft met nummerDeel (zie pixel.js; zonder nummer zie je het niet)
// (en eventueel schaduw: hoe breed zijn schaduw is in podiumpixels).
import { buildFigure, applyPose, BOUW, shade } from "./figuur.js";

const { THREE, mat, nummerDeel, box, cyl, ball, cone, joint, add, D } = BOUW;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const MODELLEN = { draak };

export const bouwModel = (look) => (look?.monster ? (MODELLEN[look.monster] ?? draak)(look) : buildFigure(look));
export const zetPose = (rig, p, dy = 0) => (rig.zetPose ? rig.zetPose(p, dy) : applyPose(rig, p, dy));
export const zetVal = (rig, v) => { if (rig.zetVal) rig.zetVal(v); else rig.root.rotation.x = -v * 1.45; };

// ---------------------------------------------------------------- de draak
// Kijkt (zoals een mens) naar +z; ongeveer 3,6 m lang en 2,4 m hoog.
function draak(look) {
  const K = look.kleur ?? "#7a2a24", huid = mat(K), donker = mat(shade(K, 0.7)), licht = mat(shade(K, 1.25)),
    buik = mat("#d9a45a"), buikD = mat("#b07a3a"), hoorn = mat("#e8dcc0"), oog = mat("#ffd84a"), zwart = mat("#1d1414"),
    vlies = mat(shade(K, 0.85), null, THREE.DoubleSide);
  const root = new THREE.Group();
  const lijf = joint(root, 0, 1.3, 0);
  add(lijf, ball(0.5, huid, 0, 0, 0, 14, 10), 1.15, 0.95, 2.0);
  add(lijf, ball(0.45, buik, 0, -0.16, 0.08, 12, 8), 1.0, 0.8, 1.8);
  for (let i = 0; i < 7; i++) { const z = 0.8 - i * 0.28; lijf.add(cone(0.07 - i * 0.004, 0.22, licht, 0, 0.46 - Math.abs(z) * 0.08, z, 4)); }

  // poten: voor (R/L) en achter (R/L); elk een dij, een onderpoot en een klauw met drie nagels
  const poot = (x, z, achter) => {
    const heup = joint(lijf, x, -0.15, z);
    add(heup, ball(0.2, huid, 0, -0.05, 0, 9, 7), 1, 1.3, 1.2);
    heup.add(cyl(0.13, 0.1, 0.55, huid, 0, -0.3, 0, 8));
    const knie = joint(heup, 0, -0.55, achter ? -0.05 : 0.05);
    knie.add(cyl(0.1, 0.08, 0.55, donker, 0, -0.27, 0, 8));
    const voet = joint(knie, 0, -0.55, 0);
    voet.add(box(0.2, 0.08, 0.26, donker, 0, -0.02, 0.06));
    for (const dx of [-0.07, 0, 0.07]) { const n = cone(0.03, 0.1, hoorn, dx, -0.03, 0.22, 4); n.rotation.x = Math.PI / 2; voet.add(n); }
    return { heup, knie };
  };
  const P = { vr: poot(0.32, 0.6, false), vl: poot(-0.32, 0.6, false), ar: poot(0.34, -0.6, true), al: poot(-0.34, -0.6, true) };

  // nek: drie schakels, en dan de kop met een kaak die open kan
  const nek = [];
  let schakel = joint(lijf, 0, 0.2, 0.85);
  for (let i = 0; i < 3; i++) {
    const r = 0.2 - i * 0.03;
    schakel.add(cyl(r * 0.9, r, 0.32, huid, 0, 0.16, 0, 9));
    schakel.add(cone(0.05, 0.15, licht, 0, 0.17, -r * 0.9, 4));
    add(schakel, ball(r * 0.8, buik, 0, 0.16, r * 0.35, 8, 6), 1, 1.7, 0.8);
    nek.push(schakel);
    schakel = joint(schakel, 0, 0.32, 0);
  }
  const kop = schakel;
  kop.add(box(0.34, 0.28, 0.42, huid, 0, 0.06, 0.08));
  kop.add(box(0.24, 0.15, 0.36, huid, 0, 0.02, 0.42));
  for (const s of [-1, 1]) {
    kop.add(box(0.05, 0.05, 0.02, oog, s * 0.13, 0.12, 0.2));
    kop.add(box(0.02, 0.05, 0.022, zwart, s * 0.13, 0.12, 0.21));
    const h = cone(0.05, 0.32, hoorn, s * 0.12, 0.26, -0.1, 5); h.rotation.x = -0.9; h.rotation.z = -s * 0.3; kop.add(h);
    kop.add(box(0.025, 0.025, 0.02, zwart, s * 0.06, 0.07, 0.6));   // neusgaten
  }
  const kaak = joint(kop, 0, -0.07, 0.1);
  kaak.add(box(0.22, 0.07, 0.44, donker, 0, -0.03, 0.22));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = cone(0.018, 0.06, hoorn, s * 0.08, 0.02, 0.12 + i * 0.12, 4); kaak.add(t); }
  const tong = kaak.add(box(0.1, 0.02, 0.3, mat("#c8323c"), 0, 0.01, 0.2)) && kaak.children.at(-1);
  tong.visible = true;

  // staart: zes schakels, steeds dunner, met een punt
  const staart = [];
  let s0 = joint(lijf, 0, 0.0, -0.95);
  for (let i = 0; i < 6; i++) {
    const r = 0.2 - i * 0.03;
    const seg = cyl(r * 0.8, r, 0.36, huid, 0, 0, -0.18, 8); seg.rotation.x = Math.PI / 2; s0.add(seg);
    s0.add(cone(0.04, 0.12, licht, 0, r * 0.85, -0.18, 4));
    staart.push(s0);
    s0 = joint(s0, 0, 0, -0.36);
  }
  const punt = cone(0.12, 0.25, licht, 0, 0, -0.1, 4); punt.rotation.x = -Math.PI / 2; s0.add(punt);

  // vleugels: een arm met vingers en daartussen een vlies. zwaai (om y): naar achteren gevouwen of
  // opzij; til (om z): omhoog. De linker is gespiegeld (scale.x = -1), dus zijn hoeken ook (× s).
  const vleugel = (s) => {
    const sch = joint(lijf, s * 0.3, 0.38, 0.35);
    const zwaai = new THREE.Group(); sch.add(zwaai);
    const til = new THREE.Group(); zwaai.add(til);
    const arm = new THREE.Group(); til.add(arm); arm.scale.x = s;
    const bot = cyl(0.05, 0.04, 1.0, donker, 0.5, 0.05, 0, 6); bot.rotation.z = Math.PI / 2 - 0.1; arm.add(bot);
    const vingers = [[1.0, 0.1, 0.1], [0.95, -0.05, -0.55], [0.7, -0.15, -0.95], [0.35, -0.1, -1.0]];
    for (const [x, y, z] of vingers) { const v = new THREE.Vector3(x, y, z), b = cyl(0.025, 0.015, v.length(), donker, 0, 0, 0, 5); b.position.copy(v.clone().multiplyScalar(0.5)); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); arm.add(b); }
    const pt = [[0, 0, 0], ...vingers, [0, -0.05, -0.6]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const pos = [];
    for (let i = 1; i < pt.length - 1; i++) pos.push(...pt[0].toArray(), ...pt[i].toArray(), ...pt[i + 1].toArray());
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    arm.add(new THREE.Mesh(geo, vlies));
    arm.add(cone(0.04, 0.12, hoorn, 1.02, 0.18, 0.1, 4));
    return { zwaai, til, s };
  };
  const V = { r: vleugel(1), l: vleugel(-1) };

  // nummers voor de binnenlijnen (pixel.js): eerst het lijf, dan wat eraan vastzit
  nummerDeel(root, 1); [P.vr, P.vl, P.ar, P.al].forEach((p, i) => nummerDeel(p.heup, i + 2));
  nummerDeel(nek[0], 6); nummerDeel(kop, 7); nummerDeel(staart[0], 8); for (const v of [V.r, V.l]) nummerDeel(v.zwaai, 9);

  const rig = { root, monster: "draak", schaduw: 190 };
  rig.zetPose = (p, dy = 0) => {
    // een mensenpose vertalen: arm naar voren = toehappen, arm omhoog = oprijzen met de vleugels
    const hap = clamp((-p.R[0] - 15) / 110), omhoog = clamp((-p.R[0] - 150) / 25), schild = clamp((-p.L[0] - 25) / 50);
    const vleugels = Math.max(schild, omhoog, clamp((-p.R[0] - 120) / 45));
    lijf.rotation.x = clamp(p.lean, -20, 25) * 0.5 * D - omhoog * 0.3;
    // de nek buigt naar voren (positief = voorover); toehappen strekt hem, oprijzen zet hem rechtop.
    // De kop draait alles weer terug, zodat hij vooruit kijkt (iets omlaag als hij toehapt).
    const n = [0.75 + hap * 0.45 - omhoog * 0.5, 0.3 + hap * 0.15, 0.15];
    nek.forEach((x, i) => { x.rotation.x = n[i]; });
    kop.rotation.x = -(n[0] + n[1] + n[2] + lijf.rotation.x) + 0.15 + hap * 0.25 - omhoog * 0.2;
    kaak.rotation.x = clamp(hap * 0.9 + omhoog * 0.8 + (p.s >= 60 ? 0.3 : 0), 0, 1) * 0.65;
    for (const v of Object.values(V)) { v.zwaai.rotation.y = v.s * (1.35 - vleugels * 1.1); v.til.rotation.z = v.s * (0.3 + vleugels * 0.7); }
    // poten: kruislings zoals een hagedis loopt (rechtsvoor met linksachter)
    const zet = (pt, [h, k]) => { pt.heup.rotation.x = -h * 0.6 * D; pt.knie.rotation.x = k * 0.5 * D * (pt === P.ar || pt === P.al ? -1 : 1); };
    zet(P.vr, p.Rl); zet(P.al, p.Rl); zet(P.vl, p.Ll); zet(P.ar, p.Ll);
    staart.forEach((s, i) => { s.rotation.x = 0.12 + (i === 0 ? -0.25 : 0) - omhoog * 0.08; s.rotation.y = Math.sin(i * 0.9 + p.lean * 0.05) * 0.06 + (p.w ?? 0) * 0.0006 * i; });
    root.position.y = dy * 0.5;
    root.rotation.order = "YXZ";
    root.updateMatrixWorld(true);
  };
  rig.zetVal = (v) => { root.rotation.z = v * 1.3; root.position.y -= v * 0.45; };
  rig.zetPose({ lean: 3, R: [-15, 8, -60, 0], L: [-25, 10, -70, 0], Rl: [-12, 8], Ll: [10, 6], w: 8, s: 25 });
  return rig;
}
