// Het beeld van de open hand. De slagen zelf staan in spel/aanvallen/vuist.js; hier wat je er omheen ziet.
// Momenten en K: move.js.
import * as S from "../../../../kern/geluid.js";
import { naarPose, wait, tween, GROND, tussen, golf, spat, stof, plekVan, LADEN, POSES } from "./hulp.js";

const GOUD = ["#ffffff", "#ffe9a0", "#e8b830"], ADEM = ["#ffffff", "#bfe8ff", "#7fb8e8"];
const klaar = (K) => naarPose(K.f, { ...LADEN, L: [-60, 14, -100, 0], R: [-50, 20, -100, 0], lean: 2 }, 180);

export const OPENHAND = {
  // een gouden golf dwars door hem heen
  handpalm: {
    begin: klaar,
    raak(K, e) { if (!e.raak) return; const p = plekVan(K, e), d = K.dir; S.speel("vuist", { vol: 0.9, toon: 0.7 }); K.D.laag(380, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 3; i++) { const u = Math.max(0, t - i * 0.12); P.ring(p.x + d * u * 130, p.y, 10 + u * 22, 26 + u * 62, GOUD[i], 5 - 3 * t); } }); spat(K, p.x + d * 20, p.y, GOUD, 14, 120, { vx: d * tussen(120, 260) }); },
  },
  // een wervelwind van stof rond zijn been
  wervelschop: {
    async begin(K) { await klaar(K); const { f, D } = K; S.speel("zoef", { vol: 0.7, toon: 0.9 }); D.laag(620, (P, t) => { P.zicht(Math.min(1, (1 - t) * 2.5)); for (let i = 0; i < 5; i++) { const a = t * 3.2 * K.dir + i * 0.2, r = 26 + i * 11; P.ring(f.x, GROND - 14 - i * 26, r, r * 0.24, ["#fff", "#e8dcc0", "#c9a77a"][i % 3], 3, a, a + 0.55); } }); stof(K, f.x, 16, 100); },
    raak(K, e) { if (e.raak) { const p = plekVan(K, e); spat(K, p.x, p.y, ["#fff", "#e8dcc0", "#ffd84a"], 18, 220); K.B.schud(); } },
  },
  // één punt licht, en dan kringen die naar binnen vallen
  drukpunt: {
    begin: klaar,
    raak(K, e) { if (!e.raak) return; const p = plekVan(K, e); S.speel("klik", { vol: 1, toon: 0.6 }); K.D.laag(620, (P, t) => { P.zicht(1 - t * t); for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; P.ring(p.x, p.y, 46 * (1 - u), 46 * (1 - u), ["#b86ae8", "#ffe9a0", "#fff"][i], 2); } const s = 16 * (1 - t); P.lijn(p.x - s, p.y, p.x + s, p.y, "#fff", 4); P.lijn(p.x, p.y - s, p.x, p.y + s, "#fff", 4); }); },
  },
  // elke vuist trekt strepen; de laatste laat hem schudden
  vuistenregen: {
    begin: klaar,
    raak(K, e) { const p = plekVan(K, e), d = K.dir; K.D.laag(200, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 7; i++) { const y = p.y - 34 + i * 11; P.lijn(p.x - d * (96 - t * 60), y, p.x - d * tussen(6, 26), y + tussen(-3, 3), GOUD[i % 3], 3); } }); if (e.raak) { spat(K, p.x, p.y, ["#fff", "#ffd84a", "#ff8a4a"], 9 + K.keer * 5, 150 + K.keer * 40); if (K.keer === 2) { K.B.schud(); golf(K, p.x, p.y, GOUD, 60); } } },
  },
  // de lucht stroomt langs hem naar binnen, hij wordt stil, en ademt een wolk uit
  ijzerenadem: {
    async begin(K) {
      const { f, D, dir } = K; f.adem = false; naarPose(f, { ...POSES.staan, lean: -7, R: [-30, 50, -70, 0], L: [-30, 50, -70, 0], w: 30 }, 600); S.speel("ritsel", { vol: 0.5, toon: 0.6 });
      D.strooi(54, () => { const a = Math.random() * 6.283, r = tussen(80, 130); return { x: f.x + Math.cos(a) * r, y: GROND - 110 + Math.sin(a) * r * 0.8, vx: -Math.cos(a) * r * 1.5, vy: -Math.sin(a) * r * 1.2, wacht: tussen(0, 0.4), leef: 0.62, kleur: ADEM, maat: 5 }; });
      await wait(800); golf(K, f.x, GROND - 110, ADEM, 90, 520); golf(K, f.x, GROND, ADEM, 110, 520, 0.14); S.speel("zoef", { vol: 0.5, toon: 0.5 });
      D.strooi(26, () => ({ x: f.x + dir * 14, y: GROND - 152, vx: dir * tussen(40, 150), vy: tussen(-26, 26), wrijf: 1.5, leef: tussen(0.5, 1), kleur: ADEM, maat: tussen(5, 11) })); await tween(200, (t) => { f.dy = 0.03 * Math.sin(t * Math.PI); }); f.dy = 0; f.adem = true;
    },
  },
};
