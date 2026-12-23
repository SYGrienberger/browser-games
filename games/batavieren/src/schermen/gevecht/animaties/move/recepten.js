// Het beeld van de spreuken uit een recept (spel/vaardigheden/spreuken/). Elke spreuk tekent zich uit vier dingen, en die
// combinatie heeft geen andere: beeld: "vorm kleuren gebaar", en zijn eigen icoon, dat groot meedoet in de vorm.
//   vorm     VORMEN (vormen/): (K, S, w) speelt tot het moment dat hij raakt. w = { a: de hand, b: waar hij raakt, x0, x1:
//            van waar tot waar op de grond, raak, breed: iedereen tegelijk, keer: de hoeveelste klap }
//   kleuren  KLEUREN: van licht naar donker         gebaar   GEBAREN: wat de strijder doet als hij hem oproept
// S = { id, kl, nacht (de donkere lucht), rijen (het icoon), klank, toon, teken(P, x, y, k, dir) }. Momenten en K: move.js.
import * as G from "../../../../kern/geluid.js";
import { ICON, PAL } from "../../../../ui/pixel.js";
import { VAARDIGHEDEN } from "../../../../spel/vaardigheden.js";
import { naarPose, wait, GROND, treffer, golf, spat, stof, plekVan, hand, LADEN, OMHOOG, VOORUIT, POSES, tussen } from "./hulp.js";
import { SCHOTEN } from "./vormen/schoten.js";
import { GRONDEN } from "./vormen/gronden.js";
import { LUCHTEN } from "./vormen/luchten.js";
import { RONDOM } from "./vormen/rondom.js";

export const VORMEN = { ...SCHOTEN, ...GRONDEN, ...LUCHTEN, ...RONDOM };
export const KLEUREN = {
  vuur: ["#fff6c0", "#ffd84a", "#ff8a2a", "#c8323c"],
  bloedvuur: ["#ffd84a", "#ff5a3a", "#c8323c", "#5a1020"],
  zon: ["#ffffff", "#fff2a0", "#ffd84a", "#e89a20"],
  goud: ["#fff2a0", "#f2c84a", "#b07a1c", "#6a4426"],
  honing: ["#fff2a0", "#ffc040", "#d88a20", "#3a2418"],
  ster: ["#ffffff", "#c8d8ff", "#8a9aff", "#3a3a9a"],
  bliksem: ["#ffffff", "#bfe8ff", "#6aa8ff", "#2a4aa0"],
  ijs: ["#ffffff", "#d8f4ff", "#8ad0f0", "#4a90c0"],
  zee: ["#e8fff8", "#7fd8e8", "#3f86b0", "#1a4a78"],
  wit: ["#ffffff", "#eef2f4", "#c8d0d8", "#8a949e"],
  staal: ["#ffffff", "#c9cfd8", "#8a92a0", "#4a5260"],
  steen: ["#d8d0c4", "#a89e90", "#766c60", "#463e38"],
  as: ["#ff9a4a", "#a8a09a", "#6a625e", "#3a3432"],
  roest: ["#f0b070", "#c8703a", "#8a4424", "#4a2418"],
  grijs: ["#f0f4f8", "#a8b4c0", "#6a7684", "#3a424c"],
  been: ["#fffbe8", "#e4dcc6", "#b0a484", "#6a604a"],
  bruin: ["#e0b888", "#a87848", "#74502e", "#42301e"],
  hout: ["#d8b080", "#9a6a3a", "#6a4426", "#3a2418"],
  modder: ["#c0a070", "#8a6b45", "#5e4a30", "#362a1c"],
  bos: ["#d8f0a0", "#8ac84a", "#4f9f56", "#2f6f36"],
  gif: ["#e8ffa0", "#a8e040", "#5fa82a", "#2a5a24"],
  veen: ["#f0ffd0", "#a8f0b0", "#4aa88a", "#1e4a44"],
  geest: ["#e8fff8", "#7fe8d0", "#2fa08a", "#1a5a58"],
  maan: ["#fffbe0", "#d8d8a8", "#8a90b0", "#3a4070"],
  paars: ["#f4e0ff", "#c890ff", "#8a4ad8", "#4a2080"],
  roze: ["#ffffff", "#ffc8dc", "#f0809c", "#a83a68"],
  bloed: ["#ffb0a0", "#e84a4a", "#a81e2c", "#54101c"],
  schaduw: ["#c8a8ff", "#6a4ab0", "#2e1e58", "#120a24"],
};
export const GEBAREN = {
  omhoog: { houding: OMHOOG, ms: 260 },
  vooruit: { houding: VOORUIT, ms: 240 },
  laden: { houding: LADEN, ms: 260, los: VOORUIT },
  borst: { houding: { ...POSES.borst, lean: -6 }, ms: 260 },
  grond: { houding: { ...LADEN, lean: 32, L: [-34, 6, -10, 0] }, ms: 260 },
  stamp: { houding: OMHOOG, ms: 240, los: { ...LADEN, lean: 26 }, na: (K) => { G.speel("inslag", { vol: 0.7, toon: 0.8 }); stof(K, K.f.x, 14, 110); golf(K, K.f.x, GROND, ["#c9a77a", "#5e4028"], 60, 260, 0.16); } },
  draai: { houding: VOORUIT, ms: 180, los: OMHOOG, na: (K) => { G.speel("zoef", { vol: 0.6 }); K.D.laag(300, (P, t) => { for (let i = 0; i < 3; i++) P.ring(K.f.x, GROND - 50 - i * 34, 56, 10, "#ffffff", 3, t * 2 + i * 0.3, t * 2 + i * 0.3 + 0.3); }); } },
};
// de lucht wordt even bijna zwart, met een zweem van de kleur
const nacht = (hex) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.28).toString(16).padStart(2, "0")).join("")}`;
const TOON = { ijs: 1.7, bliksem: 1.6, zon: 1.4, ster: 1.8, staal: 1.2, wit: 1.3, schaduw: 0.6, geest: 0.7, bloed: 0.8, steen: 0.6, modder: 0.7, paars: 0.9 };
const KLANK = { vuur: "vlam", snij: "snee", doorboor: "snee", stomp: "inslag" };

function beeldVan(id, R) {
  const [vorm, kleur, gebaar] = R.beeld.split(" "), kl = KLEUREN[kleur], rijen = ICON[VAARDIGHEDEN[id].icoon], H = GEBAREN[gebaar], breed = R.treft === "allen", keten = R.treft === "keten";
  const S = { id, kl, rijen, nacht: nacht(kl[3]), toon: TOON[kleur] ?? 1, klank: KLANK[R.d] ?? "winst", teken: (P, x, y, k = 2, dir = 1) => P.plaatje(rijen, x, y, PAL, dir, k) };
  return {
    async begin(K) {
      const { f, D } = K, h = hand(f); K.van = f.x; naarPose(f, H.houding, H.ms); G.speel("zoef", { vol: 0.35, toon: S.toon });
      // zijn kleuren trekken samen in de hand
      D.strooi(22, (i) => { const a = Math.random() * 6.283, r = tussen(34, 74); return { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, wacht: i * 0.009, leef: 0.34, kleur: kl.slice(0, 3), maat: 5 }; });
      await wait(H.ms + 100);
      if (H.los) { naarPose(f, H.los, 110); await wait(90); }
      H.na?.(K);
      if (R.treft === "zelf") { const p = { x: f.x, y: GROND - 100 }; await VORMEN[vorm](K, S, { a: p, b: p, x0: f.x - 40, x1: f.x + 40, raak: true, breed: false, zelf: true, keer: 0 }); }
    },
    async klap(K, e) {
      const { f, B, dir } = K, b = plekVan(K, e), zij = Object.values(B.g.s).filter((x) => x.team !== B.g.s[K.wie].team && !x.neer).map((x) => B.F[x.id].x), ver = zij.length ? zij.reduce((v, x) => (Math.abs(x - f.x) > Math.abs(v - f.x) ? x : v)) : b.x;
      const w = { a: hand(f), b, x0: breed ? f.x + dir * 40 : b.x, x1: breed ? ver + dir * 40 : b.x, raak: e.raak, breed, keer: K.keer };
      if (keten && K.keer) w.a = K.vorig;
      if (!breed || !K.gezien) await VORMEN[vorm](K, S, w);       // iedereen tegelijk: de vorm één keer, daarna alleen de treffers
      if (!breed || K.keer % (R.keer ?? 1) === (R.keer ?? 1) - 1) K.gezien = true;
      K.vorig = b;
      if (e.raak) { spat(K, b.x, b.y, kl, 22, 190, { maat: 7 }); golf(K, b.x, b.y, kl.slice(0, 3), 48, 280); } else spat(K, b.x, b.y, kl.slice(1), 8, 70);
      await treffer(K, e, S.klank);
    },
  };
}
export const RECEPTBEELD = Object.fromEntries(Object.entries(VAARDIGHEDEN).filter(([, V]) => V.recept).map(([id, V]) => [id, beeldVan(id, V.recept)]));
