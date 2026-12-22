// De grote hal: een lang huis zoals de Bataven ze bouwden, met lemen wanden en een rieten dak tot bijna op de grond.
import { BOUW } from "../figuur.js";
import { M, groep, dak, paal, vaandel, schild, ton, hek, nummer } from "./delen.js";

const { box, cone, cyl, mat } = BOUW;

export function hal(ouder, s, K) {
  const g = groep(ouder), w = 0.95 + s * 0.11, d = 0.62 + s * 0.05, mh = 0.27 + s * 0.035, dh = 0.42 + s * 0.06;
  g.add(box(w * 0.92, mh, d * 0.82, M.leem(), 0, mh / 2, 0));
  if (s >= 3) g.add(box(w * 0.98, 0.07, d * 0.92, M.steen(), 0, 0.035, 0));
  dak(g, w * 1.08, d * 1.28, dh, mh - 0.05);
  // het portaal: een eigen puntdak met de deur eronder
  const p = groep(g, 0, 0, d * 0.42, 3), pb = 0.3 + s * 0.02;
  for (const x of [-pb / 2, pb / 2]) paal(p, x, 0.17, mh + 0.05, 0.03);
  p.add(box(pb * 0.7, mh * 0.98, 0.03, M.donker(), 0, mh * 0.49, 0.03)); p.add(box(pb * 0.44, mh * 0.8, 0.03, mat("#e8a040"), 0, mh * 0.4, 0.05));
  const q = groep(p, 0, mh + 0.02, 0.06, 2);
  for (const k of [-1, 1]) { const b = box(pb * 0.82, 0.055, 0.36, M.riet(), k * pb * 0.29, 0.1, 0); b.rotation.z = -k * 0.72; q.add(b); }
  for (const x of [-1, 1]) for (let i = 1; i <= (s > 1 ? 2 : 1); i++) schild(g, x * (pb / 2 + 0.13 * i + 0.02), mh * 0.52, d * 0.41 + 0.02, i % 2 ? K : [K[1], K[0]], 0.065);
  vaandel(g, -w * 0.58, 0.3, 0.75 + s * 0.12, K);
  if (s > 1) { vaandel(g, w * 0.54, 0.3, 0.75 + s * 0.12, K); ton(g, w * 0.4, d * 0.66); }
  if (s > 2) {                                           // een schoorsteen van leem, en een hek
    const r = groep(g, w * 0.26, mh + dh * 0.72, -0.05, 8); r.add(box(0.15, 0.3, 0.15, M.steen(), 0, 0.1, 0)); r.add(box(0.19, 0.04, 0.19, M.donker(), 0, 0.26, 0));
    hek(g, -w * 0.72, 0.62, -0.32, 0.62); hek(g, 0.32, 0.62, w * 0.72, 0.62);
  }
  if (s > 3) {                                           // af: goud op de nok, en hertengeweien boven de deur
    const t = groep(g, 0, mh + dh, 0, 8); for (const x of [-w * 0.52, 0, w * 0.52]) t.add(cone(0.05, 0.2, M.goud(), x, 0.12, 0, 6));
    const h = groep(g, 0, mh + 0.32, d * 0.6, 8); for (const k of [-1, 1]) for (const [a, l] of [[0.5, 0.2], [1.1, 0.15]]) { const b = cyl(0.01, 0.018, l, mat("#f0e6cc"), k * l * 0.4, l * 0.42, 0, 5); b.rotation.z = -k * a; h.add(b); }
  }
  nummer(g, 1);
}
