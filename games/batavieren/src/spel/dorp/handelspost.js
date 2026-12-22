// De handelspost: een kraam aan de Rijn. Eerst een zeil op palen, later een houten huis met een toonbank en volle vaten.
import { BOUW } from "../figuur.js";
import { M, groep, dak, paal, ton, zak, vaandel, nummer } from "./delen.js";

const { box, cyl, ball, mat } = BOUW;

export function handelspost(ouder, s, K) {
  const g = groep(ouder), w = 0.72 + s * 0.05, h = 0.42 + s * 0.02;
  // de toonbank met waren
  const t = groep(g, 0, 0, 0.3, 4); t.add(box(w * 0.92, 0.2, 0.16, M.plank(), 0, 0.1, 0)); t.add(box(w * 0.98, 0.03, 0.21, M.donker(), 0, 0.215, 0));
  const w2 = groep(t, 0, 0.23, 0, 6);
  [["#c8323c", -0.27], ["#e8b830", -0.14], ["#6aa84a", 0], ["#4a78b8", 0.14], ["#c86a2a", 0.27]].slice(0, 2 + s).forEach(([k, x], i) => w2.add(i % 2 ? box(0.09, 0.05, 0.1, mat(k), x, 0.025, 0) : ball(0.045, mat(k), x, 0.035, 0, 8, 6)));
  // het gestreepte zeil in de kleuren van de clan
  const z = groep(g, 0, h, 0.26, 3), n = 6, bw = (w * 1.12) / n; z.rotation.x = 0.42;
  for (let i = 0; i < n; i++) { z.add(box(bw, 0.03, 0.42, mat(K[i % 2]), (i - (n - 1) / 2) * bw, 0, 0)); z.add(box(bw * 0.98, 0.07, 0.02, mat(K[i % 2]), (i - (n - 1) / 2) * bw, -0.03, 0.21)); }
  for (const x of [-w / 2, w / 2]) paal(g, x, 0.42, h - 0.06, 0.024);
  if (s === 1) for (const x of [-w / 2, w / 2]) paal(g, x, 0.06, h + 0.08, 0.024);
  else {                                                 // een huis erachter
    const m = 0.4 + s * 0.03; g.add(box(w * 0.98, m, 0.36, s > 2 ? M.leem() : M.plank(), 0, m / 2, -0.12));
    const d = groep(g, 0, 0, -0.12); d.deel = 2; dak(d, w * 1.14, 0.58, 0.26 + s * 0.03, m - 0.03);
  }
  ton(g, -w * 0.68, 0.36); zak(g, w * 0.66, 0.42);
  if (s > 1) { ton(g, -w * 0.72, 0.12, 1.15); zak(g, w * 0.72, 0.22, "#c8a878"); }
  if (s > 2) { ton(g, -w * 0.52, 0.58, 0.9); const a = groep(g, w * 0.72, 0, 0.02, 8); for (const [x, y, r] of [[0, 0, 0.055], [0.1, 0, 0.045]]) { a.add(ball(r * 1.3, mat("#c8703a"), x, y + 0.09, 0, 9, 7)); a.add(cyl(r * 0.5, r * 0.7, 0.09, mat("#c8703a"), x, y + 0.18, 0, 8)); } vaandel(g, w * 0.6, -0.1, 0.95, K); }
  if (s > 3) { const v = groep(g, 0, 0.68, 0.13, 8); const c = cyl(0.12, 0.12, 0.03, M.goud(), 0, 0, 0, 14); c.rotation.x = Math.PI / 2; v.add(c); vaandel(g, -w * 0.6, -0.1, 0.95, K); }
  nummer(g, 1);
}
