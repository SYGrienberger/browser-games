// Vormen om iemand heen: zwaai, om en gloed. Wat een vorm krijgt: ../recepten.js.
import * as G from "../../../../../kern/geluid.js";
import { GROND, ease, tussen, golf, wait } from "../hulp.js";

export const RONDOM = {
  // een reusachtige halve maan slaat door hem heen, met zijn teken op de punt
  async zwaai(K, S, w) {
    const { D, dir } = K, x = w.b.x - dir * 40, y = w.b.y - 6, om = w.keer % 2 ? -1 : 1; G.speel("zoef", { vol: 0.8, toon: S.toon + w.keer * 0.08 });
    D.laag(w.keer ? 260 : 380, (P, t) => {
      const u = ease(Math.min(1, t * 1.7)), kop = -1.75 + 3.1 * u; P.zicht(t > 0.6 ? (1 - t) / 0.4 : 1);
      for (let i = 0; i < 26; i++) { const a = kop - i * 0.085; if (a < -1.8) break; const dik = 21 * (1 - i / 26); for (const [k, m, d] of [[3, 0, 1], [2, 2, 0.75], [1, 4, 0.45], [0, 6, 0.18]]) P.stip(x + Math.cos(a) * (78 + m) * dir, y + Math.sin(a) * (84 + m) * om, S.kl[k], dik * d + 2); }
      S.teken(P, x + Math.cos(kop) * 82 * dir, y + Math.sin(kop) * 88 * om, 3, dir);
    });
    await wait(w.keer ? 90 : 150);
  },
  // ze cirkelen om hem heen en slaan dan een voor een toe
  async om(K, S, w) {
    const { D, dir } = K, m = w.breed ? (w.x0 + w.x1) / 2 : w.b.x, r = w.breed ? Math.max(70, Math.abs(w.x1 - w.x0) / 2) : 72, y = w.zelf ? GROND - 100 : w.b.y - 10, n = 5;
    if (!w.keer) { G.speel("ritsel", { vol: 0.7, toon: S.toon }); await D.laag(520, (P, t) => { const u = ease(Math.min(1, t * 2.5)); for (let i = 0; i < n; i++) { const a = t * 7 + (i / n) * 6.283; for (let j = 1; j < 7; j++) { P.zicht(0.8 - j * 0.11); P.stip(m + Math.cos(a - j * 0.13) * r * u, y + Math.sin(a - j * 0.13) * 34 * u, S.kl[Math.min(3, j >> 1)], 9 - j); } P.zicht(1); S.teken(P, m + Math.cos(a) * r * u, y + Math.sin(a) * 34 * u, 2, Math.sin(a) < 0 ? dir : -dir); } }); }
    G.speel("zoef", { vol: 0.6, toon: 1.2 + w.keer * 0.15 }); const h = -0.6 + w.keer * 2.2, van = { x: w.b.x + Math.cos(h) * 84, y: w.b.y - 50 + Math.sin(h) * 40 };
    await D.laag(130, (P, t) => { const u = t * t; for (let j = 0; j < 6; j++) { const q = Math.max(0, u - j * 0.07); P.stip(van.x + (w.b.x - van.x) * q, van.y + (w.b.y - van.y) * q, S.kl[Math.min(3, j >> 1)], 12 - j * 2); } S.teken(P, van.x + (w.b.x - van.x) * u, van.y + (w.b.y - van.y) * u, 2, van.x < w.b.x ? 1 : -1); });
  },
  // een gloed om jezelf, met je teken groot boven je hoofd
  async gloed(K, S, w) {
    const { D, f, dir } = K, x = w.b.x; G.speel("winst", { vol: 0.35, toon: S.toon }); G.speel("ritsel", { vol: 0.5, toon: S.toon * 1.3 });
    D.strooi(46, () => ({ x: x + tussen(-54, 54), y: GROND - tussen(0, 40), vx: tussen(-12, 12), vy: tussen(-170, -60), wacht: tussen(0, 0.55), leef: tussen(0.5, 1), kleur: S.kl, maat: 6 }));
    D.laag(1000, (P, t) => {
      const u = Math.min(1, t * 4), z = Math.min(1, (1 - t) * 3), puls = 1 + Math.sin(t * 20) * 0.06;
      for (let i = 0; i < 3; i++) { P.zicht(z * (0.9 - i * 0.22)); P.ring(x, GROND - 88, (44 + i * 10) * u * puls, (100 + i * 9) * u * puls, S.kl[i], 6 - i); }
      P.zicht(z); P.ring(x, GROND, 58 * u, 11 * u, S.kl[1], 4); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + t * 2; P.lijn(x + Math.cos(a) * 34, 98 + Math.sin(a) * 30, x + Math.cos(a) * 46 * puls, 98 + Math.sin(a) * 42 * puls, S.kl[1], 4); }
      S.teken(P, x, 98 + (1 - ease(u)) * 90, 3, dir);
    });
    await wait(420); f.flits = 0.4; golf(K, x, GROND, S.kl.slice(0, 3), 84, 380, 0.18); await wait(330); f.flits = 0;
  },
};
