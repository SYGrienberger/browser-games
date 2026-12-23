// Vormen die van de hand naar hem toe gaan (of juist terug): bol, straal, dier, golf, trek en keten. Wat een vorm krijgt: ../recepten.js.
import * as G from "../../../../../kern/geluid.js";
import { GROND, ease, tussen, stof, wait } from "../hulp.js";

const op = (a, b, t, boog = 0) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * boog });

export const SCHOTEN = {
  // zijn eigen teken vliegt in een gloeiende bol door de lucht
  async bol(K, S, w) {
    const { D, dir } = K, n = w.breed ? 3 : 1, ms = (w.keer ? 150 : 210) + Math.abs(w.b.x - w.a.x) * 0.9; G.speel("zoef", { vol: 0.6, toon: S.toon }); G.speel(S.klank, { vol: 0.35, toon: S.toon * 1.3 });
    await D.laag(ms, (P, t) => {
      for (let i = 0; i < n; i++) {
        const p = op(w.a, { x: w.breed ? w.x0 + ((w.x1 - w.x0) * (i + 1)) / n : w.b.x, y: w.b.y + (n > 1 ? (i - 1) * 34 : 0) }, t, 20 + (w.keer % 3) * 16 - i * 14);
        P.zicht(0.75); P.bol(p.x, p.y, 27, [S.kl[2], S.kl[1]], 4); P.zicht(1); S.teken(P, p.x, p.y, 2, dir);
        D.strooi(2, () => ({ x: p.x - dir * tussen(12, 26), y: p.y + tussen(-14, 14), vx: -dir * tussen(20, 80), vy: tussen(-40, 40), leef: tussen(0.25, 0.6), kleur: S.kl, wisselt: true, maat: tussen(4, 9) }));
      }
    });
  },
  // een straal die uit zijn teken komt; tegen iedereen waaiert hij uit
  async straal(K, S, w) {
    const { D, dir } = K, bron = { x: w.a.x + dir * 22, y: w.a.y }, eind = { x: w.breed ? w.x1 : w.b.x + (w.raak ? 0 : dir * 80), y: w.b.y }, wijd = w.breed ? 58 : 5; G.speel(S.klank === "vlam" ? "vlam" : "zoef", { vol: 0.9, toon: S.toon });
    D.laag(620, (P, t) => {
      const u = ease(Math.min(1, t * 3.4)), dun = t > 0.7 ? (1 - t) / 0.3 : 1; P.zicht(0.35 + 0.65 * dun);
      const n = 26; for (let i = 0; i < n * u; i++) { const q = i / n, x = bron.x + (eind.x - bron.x) * q, r = (w.breed ? 6 + wijd * q : 13 + Math.sin(t * 30 + i) * 3) * dun, y = bron.y + (eind.y - bron.y) * q + Math.sin(i * 0.8 - t * 26) * (w.breed ? 8 * q : 3); for (const [j, k] of [[3, 1], [2, 0.75], [1, 0.5], [0, 0.22]]) P.lijn(x, y - r * k + (w.breed ? tussen(-5, 5) : 0), x, y + r * k, S.kl[j], 13); }
      P.zicht(1); S.teken(P, bron.x, bron.y, 2 + (t < 0.2 ? 1 : 0), dir);
    });
    await wait(200); D.strooi(w.breed ? 40 : 16, () => ({ x: eind.x - dir * tussen(0, w.breed ? 200 : 20), y: eind.y + tussen(-wijd, wijd), vx: dir * tussen(40, 170), vy: tussen(-90, 40), leef: tussen(0.3, 0.7), kleur: S.kl, wisselt: true, maat: 8 }));
  },
  // een beest van kleur rent (of duikt) dwars door hem heen; zijn eigen kop voorop
  async dier(K, S, w) {
    const { f, D, dir } = K, n = w.breed ? 3 : 1, lucht = S.kl[0] === "#ffffff", x0 = f.x - dir * 110, x1 = (w.breed ? w.x1 : w.b.x) + dir * 130, ms = 420 + Math.abs(x1 - x0) * 0.75; G.speel("grom", { vol: 0.5, toon: S.toon * 1.3 }); G.speel("ritsel", { vol: 0.6 });
    D.laag(ms, (P, t) => {
      for (let i = 0; i < n; i++) {
        const u = t * (1 + (n - 1) * 0.12) - i * 0.12; if (u < 0 || u > 1) continue; const x = x0 + (x1 - x0) * u, y = lucht ? 40 + (w.b.y - 40) * Math.sin(u * Math.PI) : S.kruipt ? GROND - 24 : GROND - 44 - Math.abs(Math.sin(u * 15 + i)) * 22 - (i % 2) * 22;
        P.zicht(Math.min(1, u * 6, (1 - u) * 6));
        // het lijf: een staart van bollen die achter de kop aan golft
        for (let j = 9; j > 0; j--) { const s = Math.sin(u * 22 - j * 0.6); P.bol(x - dir * (j * 9 + 8), y + 5 + s * 5 + (lucht ? -j * 3 * Math.cos(u * Math.PI) : 0), 21 - j * 1.6, [S.kl[3], S.kl[2], S.kl[1]], 2); if (S.kruipt) continue; if (!lucht && j % 4 === 2) P.lijn(x - dir * (j * 9), y + 14, x - dir * (j * 9) + Math.sin(u * 40 + j) * 16, y + 42, S.kl[3], 5); }
        S.teken(P, x, y, 3, dir); P.zicht(1);
      }
      if (!lucht && Math.random() < 0.5) stof(K, x0 + (x1 - x0) * t, 2, 60);
    });
    await wait(ms * (Math.abs((w.breed ? w.x0 + (w.x1 - w.x0) * 0.6 : w.b.x) - x0) / Math.abs(x1 - x0)));
  },
  // hetzelfde, maar dan zonder poten: hij kronkelt over de grond
  async slang(K, S, w) { await this.dier(K, { ...S, kruipt: true }, w); },
  // een muur die van je weg rolt, met zijn teken op de kam
  async golf(K, S, w) {
    const { f, D, dir, B } = K, x0 = f.x + dir * 30, x1 = (w.breed ? w.x1 : w.b.x) + dir * 70, hoog = w.breed ? 150 : 118; G.speel("zoef", { vol: 0.9, toon: 0.6 }); G.speel("grom", { vol: 0.6, toon: 0.7 });
    D.laag(900, (P, t) => {
      const x = x0 + (x1 - x0) * ease(t), g = Math.sin(Math.min(1, t * 1.25) * Math.PI) ** 0.6 || 0;
      for (let i = 0; i < 30; i++) { const q = i / 29, h = hoog * g * (1 - q ** 1.6) * Math.min(1, 0.3 + q * 4) * (0.9 + 0.1 * Math.sin(i * 1.3 + t * 25)), px = x - dir * q * 105; P.lijn(px, GROND + 4, px, GROND + 4 - h, S.kl[3], 5); P.lijn(px, GROND - h * 0.35, px, GROND - h, S.kl[2], 5); P.lijn(px, GROND - h * 0.75, px, GROND - h, S.kl[1], 5); P.stip(px, GROND - h, S.kl[0], 9); }
      if (g > 0.3) S.teken(P, x - dir * 22, GROND - hoog * g - 14, 2, dir);
      D.strooi(3, () => ({ x: x + tussen(-20, 20), y: GROND - hoog * g * tussen(0.4, 1.1), vx: dir * tussen(30, 160), vy: tussen(-90, 0), g: 300, leef: tussen(0.3, 0.7), kleur: S.kl, maat: 7, grond: GROND }));
    });
    await wait(380); B.schud();
  },
  // slierten die zich om hem haken en iets naar je toe trekken: zijn teken komt mee
  async trek(K, S, w) {
    const { D, dir } = K; G.speel("ritsel", { vol: 0.8, toon: S.toon }); const draden = Array.from({ length: 6 }, (_, i) => ({ fase: i * 1.1, v: tussen(-40, 40) }));
    const lijn = (P, tot, terug) => { for (const [i, z] of draden.entries()) for (let j = 0; j < 26 * tot; j++) { const u = j / 26, x = w.a.x + (w.b.x - w.a.x) * u, y = w.a.y + (w.b.y - w.a.y) * u + z.v * Math.sin(u * Math.PI) * 0.7 + Math.sin(u * 10 + z.fase - terug * 14) * 7; P.stip(x, y, S.kl[(i + (j >> 2)) % 3], 6 - u * 2); } };
    await D.laag(240, (P, t) => lijn(P, ease(t), 0));
    D.laag(520, (P, t) => { P.zicht(1 - t * t); lijn(P, 1, -t); P.zicht(1); if (w.raak) { const p = op(w.b, w.a, ease(t), 26); P.bol(p.x, p.y, 24 * (1 - t * 0.5), [S.kl[3], S.kl[2]], 3); S.teken(P, p.x, p.y, 2, -dir); } });
  },
  // hij springt van de een op de ander, in gebroken lijnen
  async keten(K, S, w) {
    const { D, dir } = K; G.speel("vlam", { vol: 0.8, toon: S.toon + w.keer * 0.2 }); G.speel("snee", { vol: 0.4, toon: 1.6 });
    D.laag(430, (P, t) => {
      P.zicht(1 - t * t); const n = 10, u = Math.min(1, t * 4); let p = w.a;
      for (let i = 1; i <= n * u; i++) { const q = { x: w.a.x + ((w.b.x - w.a.x) * i) / n + tussen(-7, 7), y: w.a.y + ((w.b.y - w.a.y) * i) / n + (i % 2 ? 15 : -15) + tussen(-6, 6) }; P.lijn(p.x, p.y, q.x, q.y, S.kl[2], 11); P.lijn(p.x, p.y, q.x, q.y, S.kl[1], 6); P.lijn(p.x, p.y, q.x, q.y, S.kl[0], 2); if (i % 3 === 0) P.ring(q.x, q.y, 9, 6, S.kl[1], 3); p = q; }
      S.teken(P, p.x, p.y, 2, dir);
    });
    await wait(130);
  },
};
