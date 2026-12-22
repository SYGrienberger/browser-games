import { el, klassen } from "../../../kern/dom.js";

const N = 24, M = N / 2 - 0.5, STRAAL = 11.4;
// Welke van de twee kleuren op plek (x, y) van het schild, gezien vanaf het midden (zoals PATTERNS op een 3D-schild).
const VLAK = {
  effen: () => 0,
  half: (x) => (x < 0 ? 0 : 1),
  kruis: (x, y) => (Math.abs(x) < 2.6 || Math.abs(y) < 2.6 ? 1 : 0),
  ring: (x, y) => { const r = Math.hypot(x, y); return r > 4.6 && r < 8 ? 1 : 0; },
  zon: (x, y) => (Math.floor(((Math.atan2(y, x) / Math.PI + 1) * 6) + 0.5) % 2),
};

// Een rond schild als plaatje: het teken van een clan. kleuren: [kleur, kleur2] als "#rrggbb"; patroon: effen, half,
// kruis, ring of zon. maat: "klein" (in een rij), "gewoon" of "groot".
export function wapenschild({ kleuren: [k1, k2], patroon = "half" }, { maat = "gewoon", titel = "" } = {}) {
  const c = el("canvas", { className: klassen("wapenschild", maat !== "gewoon" && `schild${maat}`), width: N, height: N, title: titel });
  const g = c.getContext("2d"), f = VLAK[patroon] ?? VLAK.effen;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - M, dy = y - M, r = Math.hypot(dx, dy); if (r > STRAAL) continue;
    g.fillStyle = r > 10.4 ? "#2b1b17" : r > 9.2 ? "#8a6a3a" : r < 2 ? "#e6ecf2" : r < 3.2 ? "#6e7884" : f(dx, dy) ? k2 : k1;
    g.fillRect(x, y, 1, 1);
    if (r > 3.2 && r < 9.2 && dx + dy > 7) { g.fillStyle = "#0003"; g.fillRect(x, y, 1, 1); }
  }
  return c;
}
