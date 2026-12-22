// De wapens van het woud: hout, met een steen eraan gebonden. Los van wapens.js, dat de metalen heeft. De steen
// is ruw: hoekig en plat geschaduwd. Kleuren uit STEEN (niet uit C): een stof maakt er geen brons van.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { C, box, cyl, mesh } from "./bouw.js";
import { vorm } from "./vormen.js";

const STEEN = { vuur: "#6f7076", vuurL: "#a4a5a8", kei: "#94908a", touw: "#cdb98a" };

// een geslagen vuurstenen punt: breed (b), plat, met hoeken in de rand
function punt(b, h, y, pts = [[0, 0.45], [0.18, 0.9], [0.34, 0.8], [0.55, 0.72], [0.74, 0.42], [1, 0]]) {
  const g = vorm(h, b, pts, 4).toNonIndexed(); g.scale(1, 1, 0.38); g.computeVertexNormals();
  return mesh(g, mat(STEEN.vuurL), 0, y + h / 2, 0);
}
// een kei: een grove bol met een paar platte kanten
function kei(r, sx, sy, sz, y, kleur = STEEN.kei) {
  const g = new THREE.IcosahedronGeometry(r, 1).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.09 * Math.sin(p.getX(i) * 71 + p.getY(i) * 113 + p.getZ(i) * 53); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.scale(sx, sy, sz); g.computeVertexNormals();
  return mesh(g, mat(kleur), 0, y, 0);
}
// een paar slagen pees of touw om de steel
const touw = (w, r, ...hoogtes) => { for (const y of hoogtes) w.add(cyl(r, r, 0.02, mat(STEEN.touw), 0, y, 0, 7)); };
// een tak: niet helemaal recht, met een knoest
function tak(w, r, lang, y, kleur = C.wood) {
  w.add(cyl(r, r * 0.9, lang, mat(kleur), 0, y, 0, 6));
  w.add(box(r * 1.5, 0.03, r * 1.5, mat(C.woodD), r * 0.6, y + lang * 0.12, 0));
}

export const STENEN = {
  knuppel: { naam: "Knuppel", build(rig) { const w = rig.weapon; w.add(cyl(0.052, 0.022, 0.66, mat(C.wood), 0, 0.27, 0, 7)); w.add(cyl(0.054, 0.052, 0.05, mat(C.woodD), 0, 0.6, 0, 7)); w.add(box(0.03, 0.05, 0.03, mat(C.woodD), 0.04, 0.42, 0.01)); touw(w, 0.029, -0.02, 0.02, 0.06); } },
  steenspeer: { naam: "Steenspeer", build(rig) { const w = rig.weapon; tak(w, 0.018, 1.46, 0.33); w.add(punt(0.05, 0.22, 1.05)); touw(w, 0.025, 0.99, 1.02, 1.05); } },
  everspies: { naam: "Everspies", build(rig) { const w = rig.weapon; tak(w, 0.02, 1.42, 0.31, C.woodD); w.add(punt(0.068, 0.27, 1.02)); w.add(box(0.22, 0.03, 0.03, mat(C.wood), 0, 0.94, 0)); touw(w, 0.029, 0.91, 0.97, 1.0, 1.03); } },
  steenmes: { naam: "Vuurstenen mes", build(rig) { const w = rig.weapon; w.add(box(0.036, 0.17, 0.04, mat(C.woodD), 0, 0.0, 0)); w.add(punt(0.056, 0.38, 0.07, [[0, 0.6], [0.2, 0.95], [0.32, 0.82], [0.5, 1], [0.7, 0.72], [0.84, 0.55], [1, 0]])); touw(w, 0.034, 0.06, 0.09); } },
  steenknots: { naam: "Steenknots", build(rig) { const w = rig.weapon; w.add(cyl(0.048, 0.023, 0.6, mat(C.woodD), 0, 0.24, 0, 7)); w.add(kei(0.085, 1, 0.95, 1, 0.56)); for (const r of [-0.6, 0.6]) { const b = cyl(0.089, 0.089, 0.016, mat(STEEN.touw), 0, 0.56, 0, 9); b.rotation.z = r + Math.PI / 2; w.add(b); } touw(w, 0.05, 0.43, 0.46); } },
  keihamer: { naam: "Keihamer", build(rig) { const w = rig.weapon; tak(w, 0.022, 0.7, 0.22); w.add(kei(0.1, 0.8, 0.82, 1.35, 0.54, "#7f7d7a")); touw(w, 0.034, 0.42, 0.45); for (const z of [-0.035, 0.035]) w.add(box(0.172, 0.17, 0.018, mat(STEEN.touw), 0, 0.54, z)); } },
  steenbijl: { naam: "Stenen bijl", build(rig) {
    const w = rig.weapon; tak(w, 0.022, 0.76, 0.25); w.add(cyl(0.036, 0.03, 0.15, mat(C.woodD), 0, 0.56, 0, 7));
    // een geslepen blad, dwars door de steel: smal achter, breed en rond aan de snede
    const s = new THREE.Shape(); s.moveTo(-0.08, 0.025); s.lineTo(0.1, 0.06); s.quadraticCurveTo(0.2, 0.09, 0.2, 0.09); s.quadraticCurveTo(0.235, 0, 0.2, -0.09); s.lineTo(0.1, -0.06); s.lineTo(-0.08, -0.025);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0.56, -0.018); g.rotateY(-Math.PI / 2);
    w.add(mesh(g, mat(STEEN.vuur))); touw(w, 0.04, 0.49, 0.63);
  } },
};
