// Vormen die uit de grond komen: grond, kooi, rune en kring. Wat een vorm krijgt: ../recepten.js.
import * as G from "../../../../../kern/geluid.js";
import { GROND, ease, tussen, stof, golf, wait } from "../hulp.js";

export const GRONDEN = {
  // de grond scheurt naar hem toe, en daar groeien stekels met zijn teken ertussen
  async grond(K, S, w) {
    const { f, D, B, dir } = K, x0 = f.x + dir * 28, x1 = w.breed ? w.x1 : w.b.x, plekken = w.breed ? [0.25, 0.5, 0.75, 1].map((q) => x0 + (x1 - x0) * q) : [x1]; G.speel("vuist", { vol: 0.6, toon: 0.6 });
    const zig = Array.from({ length: 14 }, () => tussen(-5, 5));
    D.laag(1150, (P, t) => { const u = Math.min(1, t * 5); P.zicht(t > 0.8 ? (1 - t) * 5 : 1); for (let i = 0; i < 13 * u; i++) { const a = i / 13, b = (i + 1) / 13; P.lijn(x0 + (x1 - x0) * a, GROND + 4 + zig[i], x0 + (x1 - x0) * b, GROND + 4 + zig[i + 1], S.kl[3], 7); P.lijn(x0 + (x1 - x0) * a, GROND + 4 + zig[i], x0 + (x1 - x0) * b, GROND + 4 + zig[i + 1], S.kl[1], 2); } });
    await wait(230); G.speel("inslag", { vol: 0.9, toon: S.toon }); B.schud();
    for (const x of plekken) {
      stof(K, x, 10, 120); const punten = Array.from({ length: 7 }, (_, i) => ({ v: (i - 3) * 12 + tussen(-4, 4), h: tussen(46, 96) - Math.abs(i - 3) * 12, s: (i - 3) * 4 }));
      D.laag(880, (P, t) => {
        const g = t < 0.16 ? ease(t / 0.16) : t > 0.75 ? (1 - t) * 4 : 1;
        for (const p of punten) for (let y = 0; y < p.h * g; y += 2) { const b = 7 * (1 - y / p.h), m = x + p.v + (p.s * y) / p.h; P.lijn(m - b, GROND + 5 - y, m + b, GROND + 5 - y, S.kl[2], 2); P.stip(m - b, GROND + 5 - y, S.kl[0], 3); P.stip(m + b, GROND + 5 - y, S.kl[3], 4); }
        S.teken(P, x, GROND - 40 - 78 * g, plekken.length > 1 ? 2 : 3, dir);
      });
    }
    D.strooi(24, () => ({ x: plekken[Math.floor(Math.random() * plekken.length)] + tussen(-26, 26), y: GROND, vx: tussen(-90, 90), vy: tussen(-280, -110), g: 520, leef: tussen(0.5, 0.9), kleur: S.kl, maat: 7, grond: GROND }));
    await wait(90);
  },
  // tralies van zijn kleur slaan om hem heen dicht; zijn teken is het slot
  async kooi(K, S, w) {
    const { D, B, dir } = K, x = w.b.x; G.speel("zoef", { vol: 0.6, toon: 0.8 });
    D.laag(1050, (P, t) => {
      const val = ease(Math.min(1, t * 4.5)), top = GROND - 176, y0 = -40 + (top + 40) * val; P.zicht(t > 0.8 ? (1 - t) * 5 : 1);
      const kier = w.raak ? 1 : 1 + t; for (const achter of [true, false]) for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + t * 0.5; if (Math.sin(a) < 0 !== achter) continue; const px = x + Math.cos(a) * 50 * kier, dy = Math.sin(a) * 9; P.lijn(px, y0 + dy, px, y0 + dy + 176, S.kl[achter ? 3 : 2], 6); if (!achter) P.lijn(px - 1, y0 + dy, px - 1, y0 + dy + 176, S.kl[1], 2); }
      for (const h of [0, 88, 172]) { P.ring(x, y0 + h, 50 * kier, 9, S.kl[3], 7); P.ring(x, y0 + h, 50 * kier, 9, S.kl[1], 3); }
      S.teken(P, x + dir * 2, y0 + 96, 2, dir);
    });
    await wait(235); G.speel("blok", { vol: 1, toon: S.toon }); B.schud(); stof(K, x, 16, 110); golf(K, x, GROND, S.kl.slice(0, 3), 80, 300, 0.17);
  },
  // een cirkel met zijn teken brandt in de grond, en dan schiet het licht eruit
  async rune(K, S, w) {
    const { D, dir } = K, x = w.b.x, kort = w.keer ? 0.6 : 1; G.speel("ritsel", { vol: 0.6, toon: S.toon * 1.3 });
    D.laag(1000 * kort, (P, t) => {
      const u = Math.min(1, t * 3), r = 58 * ease(u); P.zicht(t > 0.8 ? (1 - t) * 5 : 1); P.ring(x, GROND, r, r * 0.2, S.kl[1], 4, t, t + u); P.ring(x, GROND, r * 0.72, r * 0.145, S.kl[2], 3, -t, -t + u);
      for (let i = 0; i < 8; i++) { const a = (i / 8 + t * 0.4) * 6.283; P.lijn(x + Math.cos(a) * r * 0.76, GROND + Math.sin(a) * r * 0.15, x + Math.cos(a) * r, GROND + Math.sin(a) * r * 0.2, S.kl[0], 3); }
      if (t > 0.34) { const g = Math.min(1, (t - 0.34) * 6), b = 40 * (1 - (t - 0.34) * 0.9); for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; P.zicht((t > 0.8 ? (1 - t) * 5 : 1) * 0.4 * (1 - Math.abs(q) * 0.5)); P.lijn(x + q * b, GROND, x + q * b * 1.15, GROND - 210 * g * (1 - Math.abs(q) * 0.35), S.kl[Math.min(3, Math.floor(Math.abs(q) * 3.4))], 11); } P.zicht(t > 0.8 ? (1 - t) * 5 : 1); }
      S.teken(P, x, GROND - 20 - 130 * ease(Math.max(0, Math.min(1, (t - 0.2) * 2.4))), 3, dir);
    });
    await wait(400 * kort); G.speel(S.klank, { vol: 0.8, toon: S.toon }); D.strooi(26, () => ({ x: x + tussen(-44, 44), y: GROND, vx: tussen(-14, 14), vy: tussen(-260, -90), leef: tussen(0.4, 0.8), kleur: S.kl, maat: 6 }));
  },
  // ringen die van je af rollen over de grond, met zijn teken boven je hoofd
  async kring(K, S, w) {
    const { f, D, B, dir } = K, ver = Math.max(110, Math.abs((w.breed ? w.x1 : w.b.x) - f.x) + 30); G.speel("inslag", { vol: 0.8, toon: S.toon }); G.speel("blok", { vol: 0.5, toon: S.toon * 0.7 });
    D.laag(800, (P, t) => {
      for (let i = 0; i < 4; i++) { const u = t * 1.5 - i * 0.16; if (u <= 0 || u >= 1) continue; const r = ver * ease(u); P.zicht(1 - u); P.ring(f.x, GROND - 2, r, r * 0.13, S.kl[i], 9 - i); P.ring(f.x, GROND - 84, r * 0.9, Math.min(120, r * 0.62), S.kl[(i + 1) % 4], 5 - i); }
      P.zicht(Math.min(1, (1 - t) * 3)); S.teken(P, f.x, GROND - 214 - Math.sin(Math.min(1, t * 4) * Math.PI) * 14, 3, dir); P.zicht(1);
    });
    await wait(210); B.schud(); stof(K, f.x + dir * ver * 0.6, 14, 120);
  },
};
