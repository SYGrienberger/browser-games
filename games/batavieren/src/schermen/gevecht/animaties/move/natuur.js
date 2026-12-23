// Het beeld van de spreuken van bos en winter: wintergreep, ravenzwerm, levenslied en wortelstrik.
// Momenten en K: move.js.
import * as S from "../../../../kern/geluid.js";
import { ease, naarPose, wait, GROND, tussen, treffer, golf, spat, stof, plekVan, LADEN, OMHOOG, VOORUIT, POSES } from "./hulp.js";

const IJS = ["#ffffff", "#d8f4ff", "#8ad0f0", "#4a90c0"], BLAD = ["#d8f0a0", "#8ac84a", "#4f9f56", "#2f6f36"], WORTEL = ["#8a6242", "#5e4028", "#34241a"], ZWART = { K: "#0e0c16", k: "#2a2638", b: "#4a4668", S: "#8a92a0", R: "#ff4a3a" };
// Een raaf in drie slagen van zijn vleugels (kijkt naar rechts).
const RAAF = [
  ["....KK..........", "...KKkK.........", "...KkkKK........", "....KkkKK...KKK.", ".KK..KkkKKKKKRKS", "KKkKKKKkkkKKKKSS", "..KKKkkkkKKKK...", "....KKKKKKK....."],
  ["................", "................", "................", "............KKK.", ".KK.KKKKKKKKKRKS", "KKkKKkkkkkbKKKSS", "..KKKkkbbkKKK...", "....KKKKKKK....."],
  ["................", "................", "............KKK.", ".KK..KKKKKKKKRKS", "KKkKKKkkkbKKKKSS", "..KKKkkkkKKKK...", "...KkkkKKKK.....", "..KkkK.........."],
];
// Een ijspunt: een spits die uit de grond groeit.
const punt = (P, x, h, b, scheef) => { for (let y = 0; y < h; y += 2) { const w = b * (1 - y / h), m = x + (scheef * y) / h; P.lijn(m - w, GROND + 4 - y, m + w, GROND + 4 - y, IJS[2]); P.stip(m - w, GROND + 4 - y, IJS[0], 4); P.stip(m + w, GROND + 4 - y, IJS[3], 4); } };

export const NATUUR = {
  // de grond bevriest naar hem toe en dan groeien er pegels om zijn benen
  wintergreep: {
    async begin(K) { const { f, D } = K; S.speel("ritsel", { vol: 0.6, toon: 1.8 }); naarPose(f, OMHOOG, 260); D.laag(1500, (P, t) => P.vlak("#a8d8f0", Math.sin(t * Math.PI) * 0.18)); D.strooi(60, () => ({ x: f.x + tussen(-160, 320) * K.dir, y: tussen(20, 160), vx: -K.dir * tussen(20, 90), vy: tussen(60, 130), wacht: tussen(0, 0.7), leef: tussen(0.7, 1.4), kleur: IJS.slice(0, 2), maat: 4 })); await wait(330); await naarPose(f, { ...VOORUIT, lean: 24, L: [-56, 4, -4, 0] }, 130); },
    async klap(K, e) {
      const { f, D, dir } = K, x0 = f.x + dir * 34, x1 = K.d.x + (e.raak ? 0 : dir * 60), n = Math.max(4, Math.round(Math.abs(x1 - x0) / 16)); S.speel("snee", { vol: 0.5, toon: 1.8 });
      D.laag(1050, (P, t) => { const u = Math.min(1, t * 4.2); P.zicht(t > 0.75 ? (1 - t) * 4 : 1); P.lijn(x0, GROND + 3, x0 + (x1 - x0) * u, GROND + 3, IJS[1], 6); for (let i = 0; i < n * u; i++) punt(P, x0 + ((x1 - x0) * i) / n, 10 + ((i * 7) % 5) * 4, 5, dir * 5); });
      await wait(240); S.speel("blok", { vol: 0.8, toon: 1.9 });
      if (e.raak) { D.laag(900, (P, t) => { const g = Math.min(1, t * 7); P.zicht(t > 0.75 ? (1 - t) * 4 : 0.92); [[-24, 62, 9, -12], [22, 74, 10, 10], [-6, 50, 9, -2], [36, 38, 7, 14], [-38, 36, 7, -14], [8, 90, 8, 4]].forEach(([x, h, b, s]) => punt(P, x1 + x, h * g, b, s)); }); spat(K, x1, GROND - 50, IJS, 26, 150, { g: 260 }); }
      await treffer(K, e, "inslag"); if (e.raak) { await wait(120); S.speel("snee", { vol: 0.5, toon: 1.6 }); spat(K, x1, GROND - 40, IJS, 22, 200, { g: 500, maat: 7 }); }
    },
  },
  // hij fluit; één voor één komen ze over zijn schouder uit de lucht
  ravenzwerm: {
    async begin(K) { const { f, D, dir } = K; naarPose(f, { ...OMHOOG, lean: -14 }, 240); S.speel("zoef", { vol: 0.4, toon: 1.9 }); wait(150).then(() => S.speel("zoef", { vol: 0.4, toon: 2.2 })); D.laag(1000, (P, t) => { for (let i = 0; i < 5; i++) { const a = t * 7 + i * 1.26; P.zicht(Math.min(1, t * 4, (1 - t) * 3)); P.plaatje(RAAF[Math.floor(t * 14 + i) % 3], f.x + Math.cos(a) * 80, 52 + Math.sin(a) * 17, ZWART, Math.sin(a) < 0 ? 1 : -1); } }); await wait(520); naarPose(f, VOORUIT, 160); await wait(100); },
    async klap(K, e) {
      const { f, D, dir } = K, a = { x: f.x - dir * 60, y: 36 }, p = plekVan(K, e), b = { x: p.x, y: p.y + [0, -26, 14][K.keer % 3] }, c = { x: b.x + dir * 190, y: 10 }; S.speel("zoef", { vol: 0.5, toon: 1.3 + K.keer * 0.15 }); S.speel("ritsel", { vol: 0.6, toon: 1.3 });
      const weg = (t) => { const v = Math.min(1, t / 0.55), w = Math.max(0, (t - 0.55) / 0.45); return t < 0.55 ? { x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v * v } : { x: b.x + (c.x - b.x) * w, y: b.y + (c.y - b.y) * w ** 1.4 }; };
      D.laag(640, (P, t) => { for (let i = 3; i >= 1; i--) { const q = weg(Math.max(0, t - i * 0.035)); P.zicht(0.35 - i * 0.08); P.plaatje(RAAF[2], q.x, q.y, ZWART, dir, 2); } P.zicht(1); const q = weg(t); P.plaatje(RAAF[t < 0.5 ? (t < 0.3 ? Math.floor(t * 20) % 3 : 0) : Math.floor(t * 16) % 3], q.x, q.y, ZWART, dir, 2); });
      await wait(350); if (e.raak) { S.speel("snee", { vol: 0.5, toon: 1.5 }); D.strooi(12, () => ({ x: b.x, y: b.y, vx: tussen(-80, 80), vy: tussen(-90, 10), g: 70, wrijf: 2, leef: tussen(0.7, 1.3), kleur: ["#0e0c16", "#2a2638", "#4a4668"], maat: 6, grond: GROND })); spat(K, b.x, b.y, ["#fff", "#c8323c"], 6, 110); }
      await treffer(K, e, "snee");
    },
  },
  // groen licht klimt in een spiraal omhoog, met blad en noten eromheen
  levenslied: {
    async begin(K) {
      const { f, B, D } = K, NOOT = ["..KK", "..K.", "..K.", "KKK.", "KKK."]; naarPose(f, { ...POSES.borst, R: [-120, 40, -30, 0], L: [-120, 40, -30, 0], lean: -8 }, 300);
      for (const [i, toon] of [1, 1.25, 1.5].entries()) wait(i * 200).then(() => S.speel("winst", { vol: 0.25, toon }));
      const wij = B.g.s[K.wie], mee = Object.values(B.g.s).filter((x) => x === wij || (x.team === wij.team && x.hp > 0 && Math.abs(x.x - wij.x) <= 3)).map((x) => B.F[x.id]);
      for (const x of mee) {
        D.laag(1300, (P, t) => { P.zicht(Math.min(1, (1 - t) * 3)); for (let j = 0; j < 54; j++) { const u = t * 1.35 - j * 0.009; if (u < 0 || u > 1) continue; for (const z of [0, Math.PI]) { const a = u * 15 + z; P.stip(x.x + Math.cos(a) * (46 - u * 16), GROND - u * 190 + Math.sin(a) * 9, BLAD[Math.min(3, Math.floor(j / 14))], 7 - j * 0.09); } } P.ring(x.x, GROND, 52 * Math.min(1, t * 4), 9 * Math.min(1, t * 4), BLAD[1], 3); });
        D.strooi(26, () => ({ x: x.x + tussen(-60, 60), y: GROND - tussen(0, 60), vx: tussen(-26, 26), vy: tussen(-120, -50), wacht: tussen(0, 0.6), leef: tussen(0.6, 1.2), kleur: BLAD, maat: 6 }));
      }
      D.laag(1200, (P, t) => { for (let i = 0; i < 4; i++) { const u = (t * 1.3 - i * 0.12); if (u < 0 || u > 1) continue; P.zicht(1 - u); P.plaatje(NOOT, f.x + (i % 2 ? 44 : -44) + Math.sin(u * 8 + i) * 12, GROND - 150 - u * 90, { K: "#fff6c0" }, 1, 2); } });
      await wait(900);
    },
  },
  // de grond barst en wortels kronkelen om hem heen omhoog
  wortelstrik: {
    async begin(K) { const { f, D, dir } = K; naarPose(f, { ...LADEN, lean: 34, L: [-34, 6, -10, 0] }, 260); await wait(200); S.speel("vuist", { vol: 0.6, toon: 0.6 }); stof(K, f.x + dir * 24, 12); const x0 = f.x + dir * 30, x1 = (K.doel ?? f).x; await D.laag(380, (P, t) => { for (let i = 0; i < 12; i++) { const u = t - i * 0.02; if (u > 0) P.bol(x0 + (x1 - x0) * u, GROND + 5, 9 - i * 0.6, [WORTEL[1], WORTEL[2]]); } if (Math.random() < 0.6) stof(K, x0 + (x1 - x0) * t, 2, 50); }); },
    async klap(K, e) {
      const { D, d } = K, x = d.x, raak = e.raak; S.speel("inslag", { vol: 0.9, toon: 0.6 }); stof(K, x, 20, 130); golf(K, x, GROND, ["#c9a77a", "#5e4028"], 70, 300, 0.16);
      const wortels = [[-34, 150, 0], [30, 165, 2], [-14, 120, 4], [14, 104, 1.2], [44, 84, 3]];
      D.laag(1250, (P, t) => { const g = t < 0.22 ? ease(t / 0.22) : t > 0.8 ? (1 - t) / 0.2 : 1; for (const [v, h, fase] of wortels) { const hoog = h * g * (raak ? 1 : 0.45); for (let y = 0; y < hoog; y += 2) { const u = y / h, wx = x + v * (1 - u) * (raak ? 1 : 1.5) + Math.sin(u * 7 + fase + t * 1.5) * (raak ? 26 * u + 5 : 12), dik = 11 * (1 - (y / Math.max(1, hoog)) * 0.75); P.stip(wx, GROND + 5 - y, WORTEL[2], dik + 3); P.stip(wx - 1, GROND + 5 - y, WORTEL[1], dik); P.stip(wx - 2, GROND + 5 - y, WORTEL[0], dik * 0.4); if (y % 26 === 12) { P.stip(wx + 8, GROND + 3 - y, BLAD[2], 7); P.stip(wx + 10, GROND + 1 - y, BLAD[1], 4); } } } });
      await wait(240); await treffer(K, e); if (raak) { S.speel("ritsel", { vol: 0.7, toon: 0.7 }); spat(K, x, GROND - 80, BLAD, 14, 90, { g: 160, leef: 0.9 }); await wait(360); }
    },
  },
};
