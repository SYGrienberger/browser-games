// De voorraadschuur: een spieker, een graanschuurtje op palen zodat de muizen er niet bij kunnen.
import { BOUW } from "../figuur.js";
import { M, groep, dak, paal, ton, zak, vaandel, nummer } from "./delen.js";

const { box, cyl, mat } = BOUW;

export function voorraad(ouder, s, K) {
  const g = groep(ouder), w = 0.56 + s * 0.09, d = 0.44 + s * 0.03, p = 0.2 + s * 0.012, h = 0.24 + s * 0.045;
  for (const x of [-0.42, 0, 0.42]) for (const z of [-0.38, 0.38]) { paal(g, x * w, z * d, p, 0.034, M.donker()); g.add(cyl(0.062, 0.062, 0.025, M.steen(), x * w, p, z * d, 9)); }
  const k = groep(g, 0, p + 0.02, 0, 3); k.add(box(w * 1.04, 0.045, d * 1.06, M.donker(), 0, 0.02, 0)); k.add(box(w * 0.94, h, d * 0.92, M.plank(), 0, h / 2 + 0.03, 0));
  // het luik, met een kist erachter
  const l = groep(k, 0, 0.04, d * 0.47, 5); l.add(box(0.2, h * 0.8, 0.02, M.zwart(), 0, h * 0.42, 0)); l.add(box(0.03, h * 0.88, 0.04, M.hout(), -0.11, h * 0.44, 0)); l.add(box(0.03, h * 0.88, 0.04, M.hout(), 0.11, h * 0.44, 0)); l.add(box(0.12, 0.09, 0.05, mat(K[0]), 0, 0.05, 0.01)); l.add(box(0.12, 0.02, 0.055, M.goud(), 0, 0.1, 0.01));
  dak(k, w * 1.16, d * 1.34, 0.28 + s * 0.04, h);
  // de ladder
  const t = groep(g, 0, 0, d * 0.62, 6); for (const x of [-0.06, 0.06]) { const b = cyl(0.013, 0.013, p * 1.35, M.hout(), x, p * 0.56, 0.02, 5); b.rotation.x = -0.42; t.add(b); } for (let i = 1; i < 4; i++) t.add(box(0.12, 0.018, 0.02, M.touw(), 0, (p * i) / 3.6, 0.075 - i * 0.03));
  zak(g, -w * 0.52, d * 0.72); if (s > 1) { zak(g, -w * 0.7, d * 0.56, "#c8a878"); ton(g, w * 0.56, d * 0.74); }
  if (s > 2) { ton(g, w * 0.72, d * 0.5, 1.1); zak(g, -w * 0.6, d * 0.98, "#e4d4b0"); vaandel(g, w * 0.66, -0.12, 0.95, K); }
  if (s > 3) { vaandel(g, -w * 0.66, -0.12, 0.95, K); const n = groep(g, 0, p + h + 0.5, 0, 8); n.add(box(0.05, 0.16, 0.05, M.goud(), 0, 0, 0)); }
  nummer(g, 1);
}
