// Vormen uit de lucht: regen, val, wolk, oog en wervel. Wat een vorm krijgt: ../recepten.js.
import * as G from "../../../../../kern/geluid.js";
import { GROND, ease, tussen, golf, spat, stof, wait } from "../hulp.js";

const donker = (K, S, ms, d = 0.4) => K.D.laag(ms, (P, t) => P.vlak(S.nacht, Math.min(1, t * 6, (1 - t) * 4) * d));

export const LUCHTEN = {
  // tientallen kleintjes van zijn teken vallen schuin naar beneden
  async regen(K, S, w) {
    const { D, dir } = K, x0 = w.breed ? w.x0 : w.b.x - 40, x1 = w.breed ? w.x1 : w.b.x + 40, n = w.breed ? 18 : 7, ms = w.breed ? 1150 : 480; if (!w.keer) donker(K, S, ms + 300, 0.35); G.speel("zoef", { vol: 0.8, toon: S.toon });
    const val = Array.from({ length: n }, (_, i) => ({ x: tussen(Math.min(x0, x1), Math.max(x0, x1)), w: (i / n) * 0.62, k: i % 5 < 2 ? 2 : 1, dicht: false }));
    D.laag(ms, (P, t) => { for (const v of val) { const u = (t - v.w) / 0.36; if (u < 0) continue; if (u >= 1) { if (!v.dicht) { v.dicht = true; spat(K, v.x, GROND - 4, S.kl, 7, 130, { g: 300 }); if (v.k > 1) golf(K, v.x, GROND, S.kl.slice(0, 2), 34, 220, 0.18); } continue; } const y = -20 + (GROND + 14) * u * u, x = v.x - dir * (1 - u) * 90; for (let j = 1; j < 6; j++) { P.zicht(1 - j / 6); P.stip(x - dir * j * 7, y - j * 15 * (0.4 + u), S.kl[Math.min(3, j >> 1)], 7 - j); } P.zicht(1); S.teken(P, x, y, v.k, dir); } });
    await wait(ms * 0.42); G.speel(S.klank, { vol: 0.6, toon: S.toon });
  },
  // één heel groot ding valt precies op zijn hoofd
  async val(K, S, w) {
    const { D, B, dir } = K, x = w.b.x + (w.raak ? 0 : dir * 30), eind = w.raak ? w.b.y - 20 : GROND - 34; donker(K, S, 900, 0.45); G.speel("grom", { vol: 0.6, toon: 0.5 });
    D.laag(420, (P, t) => { P.zicht(0.7 * t); P.ring(x, GROND, 60 - 34 * t, (60 - 34 * t) * 0.2, S.kl[2], 4); });
    await D.laag(430, (P, t) => { const u = t ** 2.4, y = -60 + (eind + 60) * u, p = x - dir * (1 - u) * 60; for (let j = 7; j > 0; j--) P.bol(p - dir * j * 5 * (1 - u), y - j * 17, 30 - j * 3.2, [S.kl[Math.min(3, j >> 1)]], 5); P.bol(p, y, 34, [S.kl[2], S.kl[1]], 4); S.teken(P, p, y, 4, dir); });
    B.schud(); G.speel("inslag", { vol: 1, toon: 0.6 }); golf(K, x, GROND, S.kl, 130, 420, 0.18); golf(K, x, eind, S.kl.slice(0, 3), 84, 340); stof(K, x, 22, 150); spat(K, x, eind, S.kl, 34, 290, { g: 260, maat: 9, leef: 0.8 });
    D.laag(260, (P, t) => { P.zicht(1 - t); S.teken(P, x, eind, 4, dir); });
  },
  // een wolk drijft naar hem toe en blijft hangen; zijn teken zweeft erin rond
  async wolk(K, S, w) {
    const { D, dir } = K, m = w.breed ? (w.x0 + w.x1) / 2 : w.b.x, wijd = w.breed ? Math.abs(w.x1 - w.x0) / 2 : 46, y = w.zelf ? GROND - 100 : w.b.y; G.speel("ritsel", { vol: 0.9, toon: S.toon * 0.7 });
    const bollen = Array.from({ length: w.breed ? 22 : 13 }, () => ({ a: tussen(0, 6.28), r: Math.sqrt(Math.random()), m: tussen(15, 30), k: Math.floor(tussen(0, 3)) }));
    D.laag(1150, (P, t) => { const u = ease(Math.min(1, t * 3)), cx = w.a.x + (m - w.a.x) * u, z = t > 0.65 ? (1 - t) / 0.35 : 1; for (const b of bollen) { P.zicht(0.42 * z); const a = b.a + t * 2.4; P.bol(cx + Math.cos(a) * wijd * b.r * (0.3 + 0.7 * u), y + Math.sin(a) * 48 * b.r * (0.4 + 0.6 * u), b.m * (0.5 + 0.5 * u), [S.kl[b.k + 1], S.kl[b.k]], 3); } P.zicht(z); for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; S.teken(P, cx + Math.cos(a) * wijd * 0.62, y + Math.sin(a) * 30 - 6, 2, dir); } });
    await wait(400);
  },
  // zijn teken hangt reusachtig in de lucht en kijkt naar beneden
  async oog(K, S, w) {
    const { D, B, dir } = K, x = w.b.x, y = 100; donker(K, S, 1250, 0.6); G.speel("ooh", { vol: 0.5, toon: S.toon * 0.7 }); G.speel("grom", { vol: 0.4, toon: 0.5 });
    D.laag(1200, (P, t) => {
      const o = ease(Math.min(1, t * 4)), z = t > 0.8 ? (1 - t) * 5 : 1; P.zicht(0.5 * z); P.bol(x, y, 54 * o, [S.kl[2], S.kl[1]], 5); P.zicht(z); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + t, r = 58 * o + (i % 2) * 9; P.lijn(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * (r + 13), y + Math.sin(a) * (r + 13) * 0.8, S.kl[1], 4); }
      if (t > 0.32) { const g = Math.min(1, (t - 0.32) * 7); for (let i = -3; i <= 3; i++) { P.zicht(0.3 * z); P.lijn(x + i * 6, y + 34, x + i * 13, y + 34 + (GROND - y - 34) * g, S.kl[Math.min(3, Math.abs(i))], 13); } P.zicht(z); }
      S.teken(P, x, y, 4, dir);
    });
    await wait(500); B.schud(); golf(K, x, GROND, S.kl.slice(0, 3), 76, 340, 0.18);
  },
  // een draaikolk van lucht, sneeuw of schaduw; zijn teken draait erin mee
  async wervel(K, S, w) {
    const { f, D, dir } = K, x0 = f.x + dir * 40, x1 = w.breed ? w.x1 : w.b.x, dik = w.breed ? 1.35 : 1; G.speel("zoef", { vol: 1, toon: 0.55 * S.toon }); G.speel("ritsel", { vol: 0.6, toon: 0.6 });
    D.laag(1000, (P, t) => {
      const x = x0 + (x1 - x0) * ease(Math.min(1, t * 1.7)), g = Math.min(1, t * 5, (1 - t) * 5);
      for (let i = 0; i < 15; i++) { const q = i / 14, r = (12 + 52 * q) * g * dik, y = GROND - q * 190 * g, s = x + Math.sin(t * 14 + i * 0.5) * 9 * q, a = t * 5 + i * 0.27; P.zicht(0.85); P.ring(s, y, r, r * 0.22, S.kl[3 - (i % 4)], 6, a, a + 0.62); P.ring(s, y, r * 0.86, r * 0.18, S.kl[i % 3], 3, a + 0.3, a + 0.75); }
      P.zicht(1); for (let i = 0; i < 3; i++) { const a = t * 17 + i * 2.1, q = 0.3 + i * 0.27; S.teken(P, x + Math.cos(a) * 52 * q * dik, GROND - q * 170 + Math.sin(a) * 8, 2, Math.sin(a) < 0 ? dir : -dir); }
      if (Math.random() < 0.6) stof(K, x, 2, 110);
    });
    await wait(w.keer ? 260 : 430);
  },
};
