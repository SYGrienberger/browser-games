// Het beeld van de krijgslisten: schildstoot, stormram, schaduwsprong, regen uit de lucht en berserkergang.
// Momenten en K: move.js.
import { pakAfstand, zetMunitie, VLUCHT } from "../../../../spel/figuur.js";
import * as S from "../../../../kern/geluid.js";
import { tween, ease, naarPose, wait, GROND, plekOp, tussen, treffer, golf, spat, stof, plekVan, POSES, LADEN, OMHOOG } from "./hulp.js";

const STAAL = ["#ffffff", "#ffe08a", "#c3cbd4"], ROOK = ["#5a4a7a", "#3a2e56", "#1e1830", "#8a72b8"], ROOD = ["#ffd84a", "#ff5a2a", "#c8323c", "#5a1218"];

export const LISTEN = {
  // een klap metaal in zijn gezicht: een witte ster en een golf
  schildstoot: {
    begin: (K) => naarPose(K.f, { ...LADEN, s: 0 }, 180),
    raak(K, e) {
      const p = { x: K.d.x - K.dir * 16, y: GROND - 124 }; S.speel("blok", { vol: 1, toon: 0.65 }); stof(K, K.f.x, 8);
      if (!e.raak) return; K.B.schud(); golf(K, p.x, p.y, STAAL, 74, 340);
      K.D.laag(260, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.2, r = i % 2 ? 34 : 62; P.lijn(p.x + Math.cos(a) * r * t * 0.6, p.y + Math.sin(a) * r * t * 0.6, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, i % 2 ? "#ffe08a" : "#fff", 5 * (1 - t) + 1); } });
      spat(K, p.x, p.y, STAAL, 18, 200, { g: 300 });
    },
  },
  // kop omlaag, stof in vlagen achter hem, en dan alles er tegelijk tegenaan
  stormram: {
    async begin(K) { const { f } = K; await naarPose(f, { ...LADEN, lean: 26 }, 240); S.speel("grom", { vol: 0.8, toon: 0.8 }); for (let i = 0; i < 2; i++) { stof(K, f.x - K.dir * 20, 8, 80); await tween(130, (t) => { f.x = K.x - K.dir * 9 * Math.sin(t * Math.PI); }); } },
    async lopen(K, e) {
      const { f, B, D, dir } = K, x0 = f.x, naar = B.plek(K.wie, e.naar), ms = 160 + Math.abs(e.naar - e.van) * 75; let vorig = 0;
      D.laag(ms + 140, (P, t) => { P.zicht(1 - t); for (let i = 0; i < 9; i++) { const y = GROND - 20 - i * 17; P.lijn(f.x - dir * (24 + (i % 3) * 16), y, f.x - dir * (90 + ((i * 37) % 60)), y, i % 2 ? "#fff" : "#e8dcc0", 2); } });
      await tween(ms, (t) => { f.x = x0 + (naar - x0) * t * t; const s = Math.sin(t * ms * 0.03); f.pose = { ...POSES.staan, lean: 34, draai: 40, s: 0, L: [-46, 34, -124, 0], R: [20, 24, -80, 0], Rl: [-10 + 44 * s, 40 - 24 * s], Ll: [-10 - 44 * s, 40 + 24 * s] }; if (t - vorig > 0.14) { vorig = t; stof(K, f.x, 5, 80); S.speel("vuist", { vol: 0.35, toon: 0.5 }); } });
      f.x = naar;
    },
    raak(K, e) {
      const x = K.d.x - K.dir * 12, y = GROND - 104; S.speel("blok", { vol: 1, toon: 0.5 }); S.speel("vuist", { vol: 1, toon: 0.6 }); K.B.schud(); stof(K, K.f.x, 16, 130);
      if (e.raak) { golf(K, x, y, ["#fff", "#ffe08a", "#d98a3a"], 96, 380); golf(K, x, GROND, ["#e8dcc0", "#a8875a"], 130, 420, 0.14); spat(K, x, y, STAAL, 24, 260, { g: 400 }); }
    },
  },
  // hij lost op in rook, staat er ineens, een kruis van licht, en weg is hij
  schaduwsprong: {
    async begin(K) { const { f, D } = K; S.speel("ritsel", { vol: 0.8, toon: 0.6 }); naarPose(f, LADEN, 200); D.strooi(34, () => ({ x: f.x + tussen(-30, 30), y: GROND - tussen(0, 170), vy: tussen(-70, -10), vx: tussen(-20, 20), leef: tussen(0.4, 0.9), kleur: ROOK, maat: tussen(5, 12) })); await tween(260, (t) => { f.canvas.style.filter = `brightness(${1 - 0.85 * t})`; f.canvas.style.opacity = 1 - 0.75 * t; }); },
    async lopen(K, e) {
      const { f, D, B } = K, x0 = f.x, naar = B.plek(K.wie, e.naar), s = f.canvas.style; S.speel("zoef", { vol: 0.8, toon: e.sprong ? 1.1 : 1.5 });
      if (e.sprong) { s.filter = "brightness(.15)"; s.opacity = 0.25; }
      await tween(190, (t) => { f.x = x0 + (naar - x0) * ease(t); f.dy = Math.sin(t * Math.PI) * (e.sprong ? 0.35 : 0.1); f.pose = { ...POSES.duik, lean: e.sprong ? -14 : 30 }; D.strooi(3, () => ({ x: f.x + tussen(-12, 12), y: GROND - tussen(10, 150) - f.dy * 87, leef: tussen(0.25, 0.55), kleur: ROOK, maat: tussen(5, 11) })); });
      f.x = naar; f.dy = 0; s.filter = ""; s.opacity = "";
    },
    raak(K, e) { const p = plekVan(K, e); K.D.laag(300, (P, t) => { P.zicht(1 - t * t); const r = 54 * Math.min(1, t * 5); for (const k of [1, -1]) { P.lijn(p.x - r, p.y - r * k, p.x + r, p.y + r * k, "#b89aff", 7 * (1 - t) + 1); P.lijn(p.x - r, p.y - r * k, p.x + r, p.y + r * k, "#fff", 3); } }); if (e.raak) spat(K, p.x, p.y, ["#fff", "#b89aff", ...ROOK], 20, 180); },
    einde(K) { const s = K.f.canvas.style; s.filter = ""; s.opacity = ""; },
  },
  // twee schoten recht omhoog; even niets; dan komt alles naar beneden
  pijlenregen: {
    async begin(K) {
      const { f, B, D, dir } = K, x = B.g.s[K.wie], W = x.schiet, id = f.look.afstand?.id ?? "boog";
      K.val = VLUCHT[id]?.val ?? "steekt"; K.kleur = K.val === "breekt" ? ["#ffd84a", "#ff8a2a", "#c8323c"] : K.val === "steekt" ? ["#f3e6cc", "#9a6a3a", "#fff"] : ["#c9cfd8", "#8a92a0", "#5a6270"];
      if (f.rig.schiet) pakAfstand(f.rig, true);
      for (let i = 0; i < 2; i++) {
        await naarPose(f, { ...POSES.staan, lean: -20, R: [-140, 14, -60, 0], L: [-150, 6, -8, 0], draai: 24, w: 170, Rl: [-20, 24], Ll: [18, 16] }, i ? 150 : 260);
        const p = f.rig.schiet ? plekOp(f, f.rig.R.hand) : { x: f.x, y: GROND - 170 }; S.speel(W.cat.includes("boog") ? "pees" : "zwaai", { vol: 0.9, toon: 1.1 }); wait(60).then(() => S.speel("zoef", { vol: 0.6, toon: 1.3 }));
        D.laag(340, (P, t) => { const y = p.y - t * 420, sx = p.x + dir * t * 90; for (let j = 0; j < 3; j++) P.lijn(sx + j * 9 - 9, y + j * 14, sx + j * 9 - 9 - dir * 8, y + 38 + j * 14, K.kleur[j], 3); });
        spat(K, p.x, p.y, K.kleur, 6, 60); f.munitie = [x.munitie + 1 - i, W.munitie]; if (f.rig.schiet) zetMunitie(f.rig, ...f.munitie); await naarPose(f, { ...POSES.staan, lean: 4, R: [-60, 20, -70, 0], L: [-96, 6, -8, 0], draai: 24, w: 90 }, 110);
      }
      naarPose(f, { ...POSES.staan, lean: -12, R: [-20, 14, -40, 0], L: [-60, 10, -30, 0] }, 300);
      D.laag(1300, (P, t) => P.vlak("#0a1020", Math.sin(t * Math.PI) * 0.3)); await wait(260);
    },
    async klap(K, e) {
      const { D, d, dir, kleur } = K, x = d.x, n = K.val === "steekt" ? 13 : 8, vallen = Array.from({ length: n }, (_, i) => ({ x: x + (e.raak ? tussen(-46, 46) : tussen(26, 100) * (i % 2 ? 1 : -1)), w: (i / n) * 0.5, raakt: e.raak && i % 3 === 0 }));
      S.speel("zoef", { vol: 0.7, toon: 0.9 });
      D.laag(620, (P, t) => vallen.forEach((v, i) => { const u = (t - v.w) / 0.4; if (u < 0) return; const eind = v.raakt ? GROND - 110 : GROND, y = Math.min(eind, eind * u), sx = v.x - dir * (eind - y) * 0.22; if (u > 1) P.zicht(Math.max(0, 1 - (u - 1) * 2)); if (K.val === "steekt") { P.lijn(sx - dir * 7, y - 32, sx, y, kleur[1], 3); P.lijn(sx - dir * 7, y - 32, sx - dir * 5, y - 24, "#d8343c", 4); P.stip(sx, y, "#fff", 4); } else P.bol(sx, y - 6, 10, [kleur[2], kleur[1], kleur[0]]); P.zicht(1); if (u > 1 && !v.klaar) { v.klaar = true; if (!v.raakt) stof(K, v.x, 3, 40); if (K.val === "breekt") spat(K, v.x, eind, kleur, 8, 110); } }));
      await wait(300); S.speel("inslag", { vol: 0.8 }); await treffer(K, e, K.val === "breekt" ? "vlam" : "inslag"); await wait(120);
    },
    einde(K) { if (K.f.rig.schiet) pakAfstand(K.f.rig, false); },
  },
  // hij brult tot zijn ogen rood zien: een gloed om hem heen en het beeld dat meeklopt
  berserkergang: {
    async begin(K) {
      const { f, B, D } = K; await naarPose(f, { ...LADEN, lean: 24 }, 260); await wait(80);
      S.speel("grom", { vol: 1, toon: 0.55 }); wait(120).then(() => S.speel("grom", { vol: 0.9, toon: 0.7 })); B.schud(); naarPose(f, { ...POSES.borst, R: [-140, 50, -40, 0], L: [-140, 50, -40, 0], lean: -18 }, 160);
      for (const w of [0, 180, 360]) wait(w).then(() => golf(K, f.x, GROND - 150, ROOD.slice(0, 3), 120, 420));
      D.laag(1500, (P, t) => { P.vlak("#8a0a10", (0.12 + 0.14 * Math.abs(Math.sin(t * 13))) * (1 - t)); });
      for (let i = 0; i < 5; i++) { D.strooi(12, () => ({ x: f.x + tussen(-34, 34), y: GROND - tussen(0, 130), vy: tussen(-170, -70), vx: tussen(-14, 14), leef: tussen(0.4, 0.8), kleur: ROOD, wisselt: true, maat: tussen(5, 10) })); await tween(130, (t) => { f.x = K.x + Math.sin(t * 25) * 2; }); }
      f.x = K.x;
    },
    async einde(K) { await naarPose(K.f, OMHOOG, 160); await wait(100); },
  },
};
