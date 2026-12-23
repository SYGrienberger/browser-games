// Het beeld van de spreuken van vuur, storm en ziel: vuurbal, bliksemschicht en zielendief. De spreuken van bos en
// winter: natuur.js. Momenten en K: move.js.
import * as S from "../../../../kern/geluid.js";
import { tween, ease, naarPose, wait, GROND, tussen, treffer, golf, spat, stof, plekVan, hand, LADEN, OMHOOG, VOORUIT } from "./hulp.js";

const VUUR = ["#fff6c0", "#ffd84a", "#ff8a2a", "#c8323c", "#4a2420"], VLAM = ["#c8323c", "#ff8a2a", "#ffd84a", "#fff6c0"], LICHT = ["#ffffff", "#bfe8ff", "#6aa8ff"], ZIEL = ["#e8fff8", "#7fe8d0", "#2fa08a", "#1a5a58"];

// Een bliksem van a naar b: gebroken lijnen die elk beeld anders lopen.
function schicht(P, a, b, dik = 1) {
  const n = 9, punten = [a]; for (let i = 1; i < n; i++) punten.push({ x: a.x + ((b.x - a.x) * i) / n + tussen(-17, 17), y: a.y + ((b.y - a.y) * i) / n + tussen(-9, 9) }); punten.push(b);
  for (const [k, w] of [["#6aa8ff", 10], ["#bfe8ff", 6], ["#ffffff", 3]]) for (let i = 1; i < punten.length; i++) P.lijn(punten[i - 1].x, punten[i - 1].y, punten[i].x, punten[i].y, k, w * dik);
  for (const i of [3, 5, 7]) { const p = punten[i], z = i % 2 ? 1 : -1; P.lijn(p.x, p.y, p.x + z * tussen(20, 44), p.y + tussen(10, 34), "#bfe8ff", 2); }
}

export const SPREUKEN = {
  // vonken trekken samen in zijn hand, groeien tot een bal, en die rolt brandend door de lucht
  vuurbal: {
    async begin(K) {
      const { f, D } = K; naarPose(f, LADEN, 260); await wait(120); S.speel("vlam", { vol: 0.5, toon: 1.5 });
      D.laag(620, (P, t) => { const h = hand(f); P.bol(h.x, h.y, 4 + 15 * ease(t), VLAM, 3); });
      D.strooi(30, (i) => { const h = hand(f), a = Math.random() * 6.283, r = tussen(40, 80); return { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, wacht: i * 0.008, leef: 0.34, kleur: VUUR.slice(0, 3), maat: 5 }; });
      await wait(560); naarPose(f, VOORUIT, 110); await wait(80);
    },
    async klap(K, e) {
      const { f, D, dir } = K, a = hand(f), b = plekVan(K, e), ms = 170 + Math.abs(b.x - a.x) * 1.15; S.speel("vlam", { vol: 0.9 }); S.speel("zoef", { vol: 0.5, toon: 0.7 });
      const plek = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 22 });
      const los = D.laag(ms, (P, t) => { const p = plek(t); P.bol(p.x, p.y, 22, VLAM, 4); for (let i = 0; i < 2; i++) D.strooi(2, () => ({ x: p.x - dir * tussen(6, 20), y: p.y + tussen(-12, 12), vx: -dir * tussen(20, 90), vy: tussen(-60, 10), leef: tussen(0.3, 0.7), kleur: VUUR, wisselt: true, maat: tussen(5, 12) })); });
      await los;
      if (e.raak) { K.B.schud(); golf(K, b.x, b.y, VUUR.slice(0, 4), 92, 420); D.laag(300, (P, t) => { P.zicht(1 - t); P.bol(b.x, b.y, 20 + 46 * ease(t), VLAM, 8); }); spat(K, b.x, b.y, VUUR, 44, 260, { wisselt: true, maat: 10, g: -60, leef: 0.8 }); }
      else { const g = { x: b.x + dir * 70, y: GROND }; spat(K, g.x, g.y - 6, VUUR, 24, 130, { wisselt: true, maat: 8 }); stof(K, g.x, 8); }
      await treffer(K, e, "vlam");
    },
  },
  // de lucht wordt donker; hij wijst omhoog, en de hemel antwoordt
  bliksemschicht: {
    async begin(K) {
      const { f, B, D } = K; K.donker = true; naarPose(f, OMHOOG, 280);
      D.laag(1700, (P, t) => { P.vlak("#060a1c", Math.min(1, t * 6, (1 - t) * 4) * 0.55); if (K.wit > 0) { P.vlak("#e8f4ff", K.wit); K.wit -= 0.07; } });
      S.speel("grom", { vol: 0.7, toon: 0.4 }); await wait(200);
      for (let i = 0; i < 9; i++) { D.laag(70, (P) => { const h = hand(f, false); schicht(P, h, { x: h.x + tussen(-46, 46), y: h.y + tussen(-46, 30) }, 0.3); }); await wait(52); if (!B.actief()) return; }
    },
    async klap(K, e) {
      const { D, B } = K, b = { x: K.d.x + (e.raak ? 0 : 44 * K.dir), y: GROND - (e.raak ? 60 : 0) }, a = K.keer ? K.vorig : { x: b.x - K.dir * 70, y: -10 };
      S.speel("vlam", { vol: 1, toon: K.keer ? 1.9 : 1.5 }); S.speel("inslag", { vol: 1, toon: 0.5 }); K.wit = K.keer ? 0.2 : 0.42; if (!K.keer) B.schud();
      D.laag(300, (P, t) => { if (Math.floor(t * 9) % 3 !== 2) schicht(P, a, b, K.keer > 1 ? 0.7 : 1.3); });
      if (e.raak) { D.laag(520, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 3; i++) { const p = { x: K.d.x + tussen(-30, 30), y: GROND - tussen(10, 170) }; schicht(P, p, { x: p.x + tussen(-26, 26), y: p.y + tussen(-20, 20) }, 0.25); } }); }
      golf(K, b.x, GROND, LICHT, 100, 380, 0.15); spat(K, b.x, GROND - 8, LICHT, 26, 230, { g: 380 }); K.vorig = { x: K.d.x, y: GROND - 110 };
      await wait(90); await treffer(K, e, "vlam");
    },
  },
  // slierten ziel die uit hem getrokken worden, kronkelend naar jouw hand
  zielendief: {
    async begin(K) { const { f, D } = K; S.speel("ooh", { vol: 0.35, toon: 0.6 }); naarPose(f, VOORUIT, 280); D.laag(1500, (P, t) => P.vlak("#04201e", Math.sin(t * Math.PI) * 0.4)); for (let i = 0; i < 3; i++) { const h = hand(f); D.laag(300, (P, t) => { P.zicht(t); P.ring(h.x, h.y, 34 * (1 - t), 34 * (1 - t), ZIEL[i], 3); }); await wait(110); } },
    async klap(K, e) {
      const { f, D, d } = K, bron = { x: d.x, y: GROND - 116 }, h = hand(f), afst = Math.abs(bron.x - h.x);
      if (e.raak) {
        const gedaan = treffer(K, e, "vuist"); S.speel("ritsel", { vol: 0.8, toon: 0.5 });
        const s = Array.from({ length: 7 }, (_, i) => ({ fase: i * 0.9, y: tussen(-46, 46), w: i * 0.05 }));
        await D.laag(820, (P, t) => { for (const [i, z] of s.entries()) for (let j = 0; j < 16; j++) { const u = (t - z.w) * 1.7 - j * 0.02; if (u < 0 || u > 1) continue; const g = 1 - u; P.stip(bron.x + (h.x - bron.x) * u, bron.y + z.y * g + (h.y - bron.y) * u + Math.sin(u * 9 + z.fase) * 17 * Math.sin(u * Math.PI), ZIEL[Math.min(3, Math.floor(j / 4) + (i % 2))], j ? 7 - j * 0.35 : 12); } });
        // het gezicht van de ziel, even, voor hij oplost in je borst
        spat(K, f.x, GROND - 110, ZIEL, 22, 90, { g: -120, leef: 0.8 }); golf(K, f.x, GROND - 110, ZIEL, 50, 360); await gedaan;
      } else { D.laag(420, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 24; i++) P.stip(h.x + K.dir * afst * (i / 24) * ease(t), h.y + Math.sin(i * 0.7 + t * 9) * 10, ZIEL[i % 3], 4); }); await wait(200); await treffer(K, e); }
    },
    async einde(K) { await tween(80, () => {}); },
  },
};
