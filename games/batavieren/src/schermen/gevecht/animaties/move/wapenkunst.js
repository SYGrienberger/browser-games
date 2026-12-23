// Het beeld van de wapenkunsten: speerdans, bloedhaal, aardbeving en bijlworp. Momenten en K: move.js.
import { BOUW, makeRenderer } from "../../../../spel/figuur.js";
import { PX_PER_M } from "../../../../spel/pixel.js";
import { el } from "../../../../kern/dom.js";
import { maakSlag } from "../../../../kern/slag.js";
import { aanvalVan } from "../../../../spel/aanvallen.js";
import * as S from "../../../../kern/geluid.js";
import { tween, ease, naarPose, wait, GROND, plekOp, tussen, treffer, golf, spat, stof, plekVan, hand, POSES, OMHOOG } from "./hulp.js";

const STAAL = ["#ffffff", "#c3d4e4", "#7d94ac"], BLOED = ["#ff5a4a", "#c8323c", "#7a1e24"], AARDE = ["#d9b46a", "#8a6b45", "#4a3524"];
const { THREE } = BOUW, MAAT = 200;
let R = null;

// Zijn eigen bijl, los in de lucht: hetzelfde model, tollend om zijn kop.
function losseBijl(K) {
  const kopie = K.f.rig.weapon.clone(true), draai = new THREE.Group(), g = new THREE.Group(), c = el("canvas", { className: "vlucht" });
  kopie.position.set(0, -(K.f.rig.lengte ?? 0.6) * 0.6, 0); kopie.quaternion.identity(); kopie.visible = true; draai.add(kopie); g.add(draai);
  c.style.zIndex = 4; K.B.wereld.append(c); R ??= makeRenderer(MAAT, MAAT, MAAT / PX_PER_M, 0);
  return { weg: () => c.remove(), zet(x, y, hoek) { draai.rotation.z = -hoek; R.draw(g, c); c.style.left = `${Math.round(x - MAAT / 2)}px`; c.style.top = `${Math.round(y - MAAT / 2)}px`; K.plek = { x, y }; } };
}
async function vlieg(K, naar, ms, boog) {
  const van = K.plek, sporen = [];
  S.speel("zoef", { vol: 0.6, toon: 0.8 }); K.D.laag(ms + 160, (P) => sporen.forEach((p, i) => { P.zicht(i / sporen.length); P.ring(p.x, p.y, 20, 20, STAAL[i % 3], 2, p.a, p.a + 0.18); }));
  await tween(ms, (t) => {
    const x = van.x + (naar.x - van.x) * t, y = van.y + (naar.y - van.y) * t - Math.sin(t * Math.PI) * boog;
    K.tol = (K.tol ?? 0) + K.dir * 0.42; K.bijl.zet(x, y, K.tol); sporen.push({ x, y, a: K.tol / 6.28 }); if (sporen.length > 9) sporen.shift();
  });
  sporen.length = 0;
}

export const WAPENKUNST = {
  // hij tolt om zijn as, met de speer als een wiel om hem heen
  speerdans: {
    async begin(K) {
      const { f, B, D } = K, yaw = f.yaw, vast = { ...POSES.staan, R: [-84, 40, -6, 0], L: [-60, 30, -30, 0], w: 90, draai: 0, lean: 4, Rl: [-26, 30], Ll: [18, 30] };
      await naarPose(f, { ...vast, draai: 50, lean: 10 }, 220);
      f.adem = false; stof(K, f.x, 12, 90);
      for (const w of [0, 230, 460]) wait(w).then(() => S.speel("zwaai", { vol: 0.6, toon: 0.8 + w / 900 }));
      D.laag(760, (P, t) => { P.zicht(t > 0.8 ? (1 - t) * 5 : 1); const a = -K.dir * ease(t) * 2.5; STAAL.forEach((k, i) => P.ring(f.x, GROND - 98, 112 - i * 7, 26 - i * 2, k, 4 - i, a, a + K.dir * (0.34 - i * 0.06))); });
      await tween(700, (t) => { f.yaw = yaw + K.dir * 720 * ease(t); f.pose = { ...vast, hop: Math.sin(t * Math.PI) * 0.12 }; });
      f.yaw = yaw; f.pose = { ...vast, draai: -30 }; f.adem = true; stof(K, f.x, 8);
      if (B.actief()) golf(K, f.x, GROND - 4, ["#e8dcc0", "#a8875a"], 130, 360, 0.12);
    },
    async klap(K, e) { if (e.raak) K.D.laag(180, (P, t) => { const p = plekVan(K, e); P.zicht(1 - t); P.lijn(p.x - 46 * K.dir, p.y + 6, p.x + 34 * K.dir, p.y - 6, "#fff", 5 * (1 - t) + 1); }); await treffer(K, e, "snee"); },
  },
  // een rode sikkel in de lucht, en druppels die op de grond vallen
  bloedhaal: {
    raak(K, e) {
      const p = plekVan(K, e), d = K.dir; S.speel("zoef", { vol: 0.5, toon: 1.3 });
      K.D.laag(420, (P, t) => { P.zicht(1 - t ** 3); [...BLOED, "#fff"].forEach((k, i) => { const r = 62 - i * 5, eind = Math.min(1, t * 4) * 0.42; P.ring(p.x - d * 30, p.y, r, r * 1.15, k, 6 - i, d > 0 ? 0.2 : 0.3, d > 0 ? 0.2 - eind : 0.3 + eind); }); });
      if (e.raak) K.D.strooi(26, () => ({ x: p.x, y: p.y + tussen(-20, 20), vx: d * tussen(20, 190), vy: tussen(-190, 20), g: 460, leef: tussen(0.6, 1.1), kleur: BLOED, maat: 5, grond: GROND }));
    },
  },
  // recht op de grond: de aarde scheurt open, en onder iedereen schiet er een punt rots omhoog
  aardbeving: {
    async begin(K) {
      const { B, f, D, dir } = K, wie = B.g.s[K.wie], A = aanvalVan({ cat: "knots", wapen: wie.wapen, vaardigheid: "aardbeving", zone: "benen" }), slag = maakSlag(f, A, dir, f.x + dir * 90);
      f.adem = false; wait(380).then(() => S.speel("zwaai", { vol: 0.8, toon: 0.6 }));
      await tween(A.raak * 1000, (t) => slag.zet(t * A.raak));
      const x0 = f.x + dir * 50, scheur = Array.from({ length: 26 }, (_, i) => ({ x: x0 + dir * i * 14, y: GROND + tussen(-5, 9) }));
      S.speel("vuist", { vol: 1, toon: 0.45 }); S.speel("inslag", { vol: 1, toon: 0.5 }); B.schud(); wait(200).then(B.schud); stof(K, x0, 26, 150);
      golf(K, x0, GROND, ["#fff", ...AARDE], 180, 460, 0.16);
      D.laag(1500, (P, t) => { const n = Math.min(scheur.length - 1, Math.floor(t * 90)); P.zicht(t > 0.7 ? (1 - t) * 3.3 : 1); for (let i = 1; i <= n; i++) { P.lijn(scheur[i - 1].x, scheur[i - 1].y, scheur[i].x, scheur[i].y, "#1e1410", 7 - i / 6); P.lijn(scheur[i - 1].x, scheur[i - 1].y - 3, scheur[i].x, scheur[i].y - 3, "#ffb04a", 2); } });
      D.strooi(24, (i) => ({ x: scheur[i % 26].x, y: GROND, vx: tussen(-40, 40), vy: tussen(-260, -90), g: 620, wacht: i * 0.012, leef: tussen(0.6, 1), kleur: AARDE, maat: tussen(4, 10), grond: GROND }));
      await tween((A.duur - A.raak) * 1000, (t) => slag.zet(A.raak + t * (A.duur - A.raak))); slag.weg(); f.adem = true;
      const x1 = f.x; tween(260, (t) => { f.x = x1 + (K.x - x1) * ease(t); });
    },
    async klap(K, e) {
      const d = K.d, x = d.x, hoog = [58, 88, 50];
      K.D.laag(700, (P, t) => { const u = Math.min(1, t * 6) * (t > 0.6 ? (1 - t) / 0.4 : 1); hoog.forEach((h, i) => { for (let y = 0; y < h * u; y += 2) { const b = ((h * u - y) / h) * 13, m = x + (i - 1) * 20; P.lijn(m - b, GROND + 4 - y, m + b, GROND + 4 - y, AARDE[1]); P.stip(m - b, GROND + 4 - y, AARDE[0], 4); P.stip(m + b, GROND + 4 - y, AARDE[2], 4); } }); });
      S.speel("inslag", { vol: 0.8, toon: 0.7 }); if (e.raak) tween(420, (t) => { d.dy = Math.sin(t * Math.PI) * 0.28; }).then(() => { d.dy = 0; });
      await treffer(K, e);
    },
  },
  // de bijl vliegt heen, draait achter hem om en komt terug in zijn hand
  bijlworp: {
    async begin(K) {
      const { f } = K; await naarPose(f, { ...POSES.klap, draai: 40, lean: -14 }, 260);
      K.plek = plekOp(f, f.rig.R.hand); K.bijl = losseBijl(K); naarPose(f, { ...POSES.slag, w: 60, draai: -30 }, 110); f.rig.weapon.visible = false;
    },
    async klap(K, e) {
      const p = plekVan(K, e), terug = K.keer > 0, voorbij = { x: K.d.x + K.dir * 86, y: GROND - 120 };
      if (terug) await vlieg(K, voorbij, 160, 12);
      await vlieg(K, p, terug ? 170 : 120 + Math.abs(p.x - K.plek.x) * 1.1, terug ? 6 : 22);
      if (e.raak) spat(K, p.x, p.y, [...STAAL, "#ff5a4a"], 16, 170);
      const na = treffer(K, e, "snee"); await vlieg(K, terug ? { x: p.x - K.dir * 40, y: p.y - 16 } : voorbij, 150, 8); await na;
    },
    async einde(K) {
      const { f } = K; if (!K.bijl) return;
      naarPose(f, OMHOOG, 220); await vlieg(K, hand(f, false), 120 + Math.abs(f.x - K.plek.x) * 0.8, 40);
      K.bijl.weg(); f.rig.weapon.visible = true; S.speel("blok", { vol: 0.5, toon: 1.5 }); spat(K, K.plek.x, K.plek.y, STAAL, 8, 80); await wait(120);
    },
  },
};
