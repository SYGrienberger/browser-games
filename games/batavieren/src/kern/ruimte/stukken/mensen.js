// Mensen in de verte: een rij soldaten, een stam, het publiek. Simpel van vorm, want er staan er veel. Vorm: zie natuur.js.
//   soort  romein | stam | dorp | geketend       hoe  "rij" of "kring" (om het veld heen)
//   doet   juicht (ze springen), stap (ze doen allemaal een stap achteruit), knielt, loopt (voorbij), slaat (op hun schild)
import { THREE, groep, mesh, doos, staaf, bol, kegel, los, lichtbol } from "../bouw.js";
import { piek, zacht } from "./natuur.js";

const { sin, cos, PI, abs, max } = Math;
const HUID = ["#e0b088", "#c98f64", "#f0c8a0"], HAAR = ["#c9a040", "#8a4a22", "#5a3a22", "#d8703a"];
const KLEED = { romein: ["#8e2a30", "#7a242a"], stam: ["#6a7a4a", "#7a6a4a", "#5a6a7a"], dorp: ["#8a7a5a", "#7a5a4a", "#5a7a6a", "#a08a5a"], geketend: ["#8a7a5a", "#7a6a52"] };
const romp = new THREE.CylinderGeometry(0.17, 0.26, 0.85, 7), hoofd = new THREE.SphereGeometry(0.13, 7, 6), helm = new THREE.SphereGeometry(0.155, 7, 5, 0, PI * 2, 0, PI / 2);

// Eén mens. wit: met een wit schild. Geeft { R (hij zelf), A (zijn armen), i }; userData.maat: een kind is kleiner.
export function mens(ouder, soort, i, wit = false) {
  const R = groep(ouder), K = KLEED[soort], kind = soort === "dorp" && i % 5 === 4 ? 0.62 : 1; mesh(R, romp, K[i % K.length], 0, 0.78, 0, 1); for (const x of [-0.09, 0.09]) staaf(R, soort === "romein" ? HUID[i % 3] : "#4a3a2c", 0.06, 0.4, x, 0.2, 0, 2);
  mesh(R, hoofd, HUID[i % 3], 0, 1.36, 0, 3); for (const x of [-0.05, 0.05]) doos(R, "#1a1014", 0.025, 0.035, 0.02, x, 1.36, 0.125, 9); const A = [-1, 1].map((k) => { const P = groep(R, k * 0.2, 1.1, 0); staaf(P, HUID[i % 3], 0.045, 0.5, 0, -0.24, 0, 4); staaf(P, K[(i + 1) % K.length], 0.075, 0.22, 0, -0.1, 0, 1); P.rotation.z = k * 0.15; return P; });
  if (soort === "romein") { mesh(R, helm, "#8a929c", 0, 1.39, 0, 5); doos(R, "#98a0aa", 0.36, 0.3, 0.3, 0, 0.98, 0, 6); const s = doos(R, "#a02c34", 0.36, 0.62, 0.05, -0.12, 0.78, 0.3, 7); bol(R, "#c9942a", 0.05, -0.12, 0.78, 0.33, 8); s.rotation.y = -0.1; }
  else { mesh(R, helm, HAAR[i % 4], 0, 1.38, -0.02, 5); if (soort === "stam" && kind === 1) { if (i % 2) { const s = mesh(R, new THREE.CylinderGeometry(0.27, 0.27, 0.05, 12), ["#e8dfc4", "#3f7a4a", "#c9a040"][i % 3], -0.14, 0.85, 0.27, 7); s.rotation.x = PI / 2; } else { staaf(R, "#6a4426", 0.025, 1.8, 0.3, 0.95, 0.1, 7); kegel(R, "#c3cbd4", 0.05, 0.2, 0.3, 1.93, 0.1, 8); } } }
  if (wit) { const s = mesh(R, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), "#f3efe4", -0.1, 0.85, 0.3, 7); s.rotation.x = PI / 2; }
  R.userData.maat = kind; R.scale.setScalar(kind); return { R, A, i };
}

export const MENSEN3D = {
  // iemand komt eraan met een lantaarn (naar: zoveel meter naar voren)
  lantaarn({ naar = 3, soort = "romein" } = {}) {
    const g = groep(), H = mens(g, soort, 0), M = groep(H.R, 0.34, 0.95, 0.3), R = "#4a3a2a"; for (const y of [0.17, -0.17]) doos(M, R, 0.24, 0.04, 0.24, 0, y, 0, 1); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) doos(M, R, 0.03, 0.34, 0.03, x * 0.1, 0, z * 0.1, 2); lichtbol(M, "#ffd84a", 0.12, 0, 0, 0); lichtbol(M, "#fffbe0", 0.06, 0, 0, 0.1);
    H.A[1].rotation.set(-1.1, 0, 0.2);
    return { g, leef(t, a) { const l = a > 0 && a < 1; H.R.position.set(0, l ? abs(sin(t * 5)) * 0.05 : 0, naar * a); M.rotation.z = sin(t * 3) * 0.2; } };
  },
  menigte({ soort = "romein", n = 11, hoe = "rij", doet = null, breed = 7, straal = 4.4, wit = false } = {}) {
    const g = groep(), M = [], boog = hoe === "kring";
    for (let i = 0; i < n; i++) {
      const m = mens(g, soort, i, wit);
      const a = PI + ((i + 0.5) / n - 0.5) * 2.7; m.x = boog ? -sin(a) * straal * 1.15 : ((i + 0.5) / n - 0.5) * breed; m.z = boog ? cos(a) * straal * 0.8 : (i % 2) * -0.55; m.R.rotation.y = boog ? Math.atan2(-m.x, -m.z) : 0; M.push(m);
    }
    if (soort === "geketend") for (let i = 0; i < n * 4; i++) { const u = (i + 0.5) / (n * 4), k = mesh(g, new THREE.TorusGeometry(0.05, 0.018, 4, 7), "#a8b0ba", (u - 0.5) * breed, 0.62 - abs(sin(u * n * PI)) * 0.2, 0.32, 8); k.rotation.y = i % 2 ? PI / 2 : 0; }
    return { g, leef(t, a) {
      const nu = a > 0 && a < 1;
      for (const { R, A, i, x, z } of M) {
        const fase = los(i) * 6; let y = 0, dx = 0, dz = 0, arm = 0.15 + sin(t * 1.2 + fase) * 0.05;
        if (doet === "juicht" && a > 0) { y = abs(sin(t * 6 + fase)) * 0.16; arm = 2.6 + sin(t * 9 + fase) * 0.25; }
        else if (doet === "stap") { dz = -zacht(a) * 1.3; y = nu ? abs(sin(a * PI)) * 0.1 : 0; }
        else if (doet === "knielt") y = -zacht(a) * 0.32;
        else if (doet === "loopt") { dx = (a - 0.5) * 9; y = nu ? abs(sin(t * 8 + fase)) * 0.07 : 0; }
        else if (doet === "slaat" && nu) { y = max(0, sin(t * 9)) * 0.05; arm = 0.6 + sin(t * 9) * 0.5; }
        R.position.set(x + dx, y, z + dz); R.visible = doet !== "loopt" || nu; A[0].rotation.z = -arm; A[1].rotation.z = arm;
      }
    } };
  },
};
