// Het oefenveld: zand met een hek, palen om op te slaan en een schietschijf; later een wapenrek en een uitkijktoren.
import { BOUW } from "../figuur.js";
import { M, groep, dak, paal, hek, schild, vaandel, nummer } from "./delen.js";

const { box, cyl, cone, ball, mat } = BOUW;

export function oefenveld(ouder, s, K) {
  const g = groep(ouder); g.add(cyl(0.72, 0.74, 0.02, M.zand(), 0, 0.01, 0.1, 18)); g.children[0].scale.z = 0.72;
  // een strooien man
  const pop = (x, z) => { const p = groep(g, x, 0, z, 3); paal(p, 0, 0, 0.32, 0.024); p.add(cyl(0.065, 0.08, 0.2, M.riet(), 0, 0.27, 0, 9)); p.add(ball(0.06, M.riet(), 0, 0.43, 0, 9, 7)); const a = cyl(0.02, 0.02, 0.32, M.hout(), 0, 0.32, 0, 6); a.rotation.z = Math.PI / 2; p.add(a); schild(p, -0.13, 0.28, 0.05, K, 0.06); };
  pop(-0.22, 0.12);
  // de schietschijf
  const r = groep(g, 0.3, 0, 0.02, 5); for (const x of [-0.1, 0.1]) paal(r, x, -0.04, 0.4, 0.018);
  [["#f0e6cc", 0.14], ["#c8323c", 0.1], ["#f0e6cc", 0.062], ["#c8323c", 0.03]].forEach(([k, d], i) => { const c = cyl(d, d, 0.03, mat(k), 0, 0.28, i * 0.012, 16); c.rotation.x = Math.PI / 2; r.add(c); });
  hek(g, -0.7, -0.32, 0.7, -0.32); if (s > 1) { hek(g, -0.7, -0.32, -0.7, 0.4); hek(g, 0.7, -0.32, 0.7, 0.4); pop(0.05, 0.36); }
  vaandel(g, -0.62, -0.3, 0.62 + s * 0.06, K);
  if (s > 1) {                                           // een rek met speren
    const w = groep(g, -0.42, 0, -0.2, 6); w.add(box(0.36, 0.03, 0.05, M.donker(), 0, 0.2, 0)); for (const x of [-0.17, 0.17]) paal(w, x, 0, 0.23, 0.018, M.donker());
    for (const x of [-0.11, -0.03, 0.05, 0.13].slice(0, s)) { w.add(cyl(0.01, 0.01, 0.46, M.hout(), x, 0.24, 0.03, 5)); w.add(cone(0.024, 0.08, M.ijzer(), x, 0.5, 0.03, 5)); }
  }
  if (s > 2) {                                           // de uitkijktoren
    const t = groep(g, 0.52, 0, -0.42, 7), h = 0.62 + (s - 3) * 0.16; for (const [x, z] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) paal(t, x, z, h + 0.2, 0.024);
    t.add(box(0.38, 0.04, 0.34, M.plank(), 0, h, 0)); t.add(box(0.38, 0.1, 0.02, M.plank(), 0, h + 0.09, 0.16));
    const a = box(0.025, 0.32, 0.02, M.donker(), 0, h * 0.5, 0.13); a.rotation.z = 0.7; t.add(a);
    const d = groep(t, 0, 0, 0, 2); dak(d, 0.46, 0.44, 0.2, h + 0.2);
  }
  if (s > 3) { schild(g, 0.52, 0.88, -0.24, [K[1], K[0]], 0.06); vaandel(g, 0.66, 0.42, 0.8, K); }
  nummer(g, 1);
}
