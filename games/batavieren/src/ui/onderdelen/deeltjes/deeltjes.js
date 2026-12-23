import { el, tween } from "../../../kern/dom.js";

const los = (ouder, klas, tekst = "") => { const e = el("div", { className: klas, textContent: tekst }); ouder.append(e); return e; };
const zet = (e, x, y, zicht) => { e.style.left = `${x}px`; e.style.top = `${y}px`; e.style.opacity = zicht; };

// Vonken die van een punt wegspatten (een klap, stof, bloed). kracht: hoe ver.
export function vonken(ouder, x, y, kleuren, aantal = 10, kracht = 1) {
  for (let i = 0; i < aantal; i++) {
    const v = los(ouder, "vonk"); v.style.background = kleuren[i % kleuren.length];
    const a = Math.random() * Math.PI * 2, s = (20 + Math.random() * 30) * kracht;
    tween(380 + Math.random() * 200, (t) => zet(v, x + Math.cos(a) * s * t, y + Math.sin(a) * s * t + 30 * t * t, 1 - t)).then(() => v.remove());
  }
}
// Confetti die over het hele podium naar beneden dwarrelt.
export function confetti(stage, kleuren, aantal) {
  for (let i = 0; i < aantal; i++) {
    const v = los(stage, "vonk"); v.style.background = kleuren[i % kleuren.length];
    const x = 30 + Math.random() * 580, y = 40 + Math.random() * 40, dx = (Math.random() - 0.5) * 30;
    tween(1200 + Math.random() * 800, (t) => zet(v, x + dx * t + Math.sin(t * 9 + i) * 4, y + t * 190, t > 0.8 ? (1 - t) * 5 : 1)).then(() => v.remove());
  }
}
// Sterretjes die rond een punt draaien (verdoofd).
export function sterretjes(ouder, x, y) {
  for (let i = 0; i < 5; i++) {
    const v = los(ouder, "ster", "★");
    tween(900, (t) => { const a = t * Math.PI * 3 + (i / 5) * Math.PI * 2; zet(v, x + Math.cos(a) * 22 - 4, y + Math.sin(a) * 6, 1 - t * t); }).then(() => v.remove());
  }
}
// Vuur van grove pixels dat op (x, y) brandt: laait op, brandt en dooft. breed en hoog in podiumpixels.
const VLAM = ["#8a1e24", "#c83c1c", "#f0641e", "#ff962a", "#ffc83c", "#ffe88a"], KORREL = 2;
export function vlammen(ouder, x, y, { breed = 60, hoog = 80, ms = 1300 } = {}) {
  const w = Math.round(breed / KORREL), h = Math.round(hoog / KORREL), c = el("canvas", { className: "vlammen", width: w, height: h }), k = c.getContext("2d");
  Object.assign(c.style, { left: `${Math.round(x - (w * KORREL) / 2)}px`, top: `${Math.round(y - h * KORREL)}px`, width: `${w * KORREL}px`, height: `${h * KORREL}px` });
  ouder.append(c);
  const eigen = Math.random() * 9;
  return tween(ms, (t) => {
    const s = eigen + Math.floor((t * ms) / 60) * 0.06, kracht = Math.min(1, t * 7) * Math.min(1, (1 - t) * 2.5);     // 16 beelden per seconde
    k.clearRect(0, 0, w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      // de tongen: per kolom een andere hoogte die op en neer danst, hoger in het midden; bovenin waait hij opzij
      const op = (h - j) / h, u = i + Math.sin(op * 5 - s * 9) * op * w * 0.1, m = (2 * u + 1) / w - 1, rand = 1 - m * m;
      if (rand <= 0) continue;
      const tong = 0.5 + 0.3 * Math.sin(u * 0.75 + s * 5) + 0.2 * Math.sin(u * 1.45 - s * 8), top = kracht * rand ** 0.7 * (0.3 + 0.7 * tong);
      const heet = 1 - op / Math.max(0.01, top) + 0.1 * Math.sin(u * 1.1 + (j + s * 60) * 0.55);
      if (heet > 0) { k.fillStyle = VLAM[Math.min(5, Math.floor(heet * 6.5 * (0.45 + 0.55 * rand)))]; k.fillRect(i, j, 1, 1); }
    }
  }).then(() => c.remove());
}
