// Afstandswapens: je tweede wapen. In rust hangt het op je rug of aan je riem (met een koker of buidel); schiet je,
// dan komt het in je hand en verhuizen je gewone wapen en je schild naar je rug (pakAfstand).
//
// Een model bouwt in rig.ver (het wapen) en rig.koker (wat je bij je houdt) en zet rig.schiet:
//   hand       welke hand hem vasthoudt; de andere spant, laadt of steunt
//   rust       [plek, draaiing] op de romp als je hem niet gebruikt
//   lading     het projectiel dat erop ligt (alleen te zien als het geladen is)
//   greep(p)   waar de andere hand naartoe gaat bij houding p (in de maten van rig.ver)
//   zet(p)     wat er aan het wapen zelf beweegt: de pees, de armen van de boog, het koord
// Richting: bogen schieten langs +z, een slinger hangt langs −y, wat je gooit ligt langs +y.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { C, box, cyl, ball, cone } from "./bouw.js";
import { projectiel } from "./projectielen.js";

const D = Math.PI / 180, PEES = "#efe6cf";
const groep = (...kids) => { const g = new THREE.Group(); g.add(...kids); return g; };
// een staafje tussen twee punten dat elk beeld verlegd kan worden (een pees, een koord)
function koord(dik, kleur) {
  const m = cyl(dik, dik, 1, mat(kleur), 0, 0, 0, 4), a = new THREE.Vector3(), b = new THREE.Vector3(), OP = new THREE.Vector3(0, 1, 0);
  m.span = (x, y) => { a.set(...x); b.set(...y); m.position.copy(a).add(b).multiplyScalar(0.5); b.sub(a); m.scale.y = Math.max(0.001, b.length()); m.quaternion.setFromUnitVectors(OP, b.normalize()); };
  return m;
}
const rug = (M, extra = 0) => -(M.chestR * M.depth + 0.075 + extra);

// een koker op de rug met n projectielen waarvan je de staart ziet; ze raken op (zetMunitie)
function koker(rig, M, id, { n = 5, h = 0.42, r = 0.06, steek = 0.2 } = {}) {
  const k = groep(cyl(r, r * 0.8, h, mat(C.leather), 0, 0, 0, 8), cyl(r * 1.12, r * 1.12, 0.035, mat(C.gold), 0, h / 2 - 0.02, 0, 8), cyl(r * 0.95, r * 0.95, 0.03, mat(C.leatherD), 0, -h * 0.3, 0, 8));
  rig.pijlen = Array.from({ length: n }, (_, i) => {
    const p = projectiel(id), hoek = (i / n) * Math.PI * 2; p.rotation.x = 90 * D;       // punt naar beneden
    const g = groep(p); g.position.set(Math.cos(hoek) * r * 0.5, h / 2 + steek - p.lengte / 2 + (i % 2) * 0.03, Math.sin(hoek) * r * 0.5); k.add(g); return g;
  });
  k.position.set(-M.chestR * 0.45, M.torsoH * 0.72, rug(M, 0.02)); k.rotation.z = 24 * D;
  // de riem schuin over de borst
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 4, 20), mat(C.leatherD)); band.scale.set(M.chestR * 1.12, M.torsoH * 0.56, 0.5); band.rotation.set(90 * D, 0, 0);
  const b = groep(band); b.scale.set(1, 1, M.depth * 1.18); b.rotation.z = -38 * D; band.scale.set(M.chestR * 1.2, M.chestR * 1.1, 0.45); b.position.set(0, M.torsoH * 0.62, 0);
  rig.koker.add(k, b);
}
// een buidel aan de riem, met wat losse stenen of een pot
function buidel(rig, M, id, n = 3) {
  const k = groep(ball(0.075, mat(C.leather), 0, 0, 0, 9, 7), box(0.11, 0.04, 0.09, mat(C.leatherD), 0, 0.055, 0));
  rig.pijlen = Array.from({ length: n }, (_, i) => { const p = groep(projectiel(id)); p.scale.setScalar(0.75); p.position.set((i - (n - 1) / 2) * 0.045, 0.085, (i % 2) * 0.03); k.add(p); return p; });
  k.position.set(-M.waistR * 1.12, 0.0, 0.03); rig.koker.add(k);
}

const NAAST = -0.045;                     // de pijl ligt naast je hand, aan de kant van het beeld
// Een boog: twee gebogen armen in het yz-vlak. h: halve lengte; bocht: hoe ver de punten naar achteren staan;
// terug: de punten krullen naar voren (composiet).
// hout, hout2, eind: de kleuren; geeft { w, armen, dik } terug, dan hangt een stijl er het zijne aan (stijl/schieters.js)
export function boog(rig, M, { h, bocht, terug = 0, dik = 0.017, trek = 0.42, hout = C.wood, hout2 = C.woodD, eind = C.gold }) {
  const w = rig.ver, armen = [1, -1].map((s) => {
    const arm = new THREE.Group(), N = 6, pt = (t) => new THREE.Vector3(0, s * h * t, -bocht * t * t + terug * Math.max(0, t - 0.7) * 3.3);
    for (let i = 0; i < N; i++) {
      const a = pt(i / N), b = pt((i + 1) / N), r = dik * (1.15 - 0.6 * (i / N)), c = koord(r, i >= N - 1 && terug ? eind : i % 3 === 2 ? hout2 : hout);
      c.span(a.toArray(), b.toArray()); c.scale.x = 1.35; arm.add(c);
    }
    arm.punt = pt(1); arm.add(ball(dik * 0.9, mat(C.metal), ...arm.punt.toArray(), 5, 4)); w.add(arm); return arm;
  });
  w.add(cyl(dik * 1.5, dik * 1.5, 0.12, mat(C.leatherD), 0, 0, 0, 6), cyl(dik * 1.7, dik * 1.7, 0.02, mat(C.gold), 0, 0.065, 0, 6), cyl(dik * 1.7, dik * 1.7, 0.02, mat(C.gold), 0, -0.065, 0, 6));
  const pezen = [koord(0.0055, PEES), koord(0.0055, PEES)]; w.add(...pezen);
  const lading = groep(projectiel("boog")); w.add(lading);
  const v = new THREE.Vector3(), nok = (t) => armen[0].punt.z - 0.02 - t * trek;
  rig.schiet = {
    hand: "L", lading, rust: [[M.chestR * 0.25, M.torsoH * 0.62, rug(M, 0.05)], [0, 90, -34]],
    greep: (p) => [NAAST, 0.03, nok(Math.max(0, p.trek ?? 0))],
    zet(p) {
      const t = p.trek ?? 0;
      armen.forEach((arm, i) => {
        arm.rotation.x = (i ? 1 : -1) * Math.max(0, t) * 15 * D;                    // de armen buigen mee
        v.copy(arm.punt).applyEuler(arm.rotation); pezen[i].span(v.toArray(), [NAAST * Math.min(1, Math.abs(t) * 3), 0.03 * Math.min(1, Math.abs(t) * 3), nok(0) - t * trek]);
      });
      const l = projectiel.LENGTE.boog; lading.position.set(NAAST, 0.03, nok(t) + l / 2);
    },
  };
  koker(rig, M, "boog"); return { w, armen };
}

// Een kruisboog: kolf langs +z, de boog dwars voorop. trek 0 = gespannen, 1 = de pees is los.
export function kruisboog(rig, M, { lang = 0.72, breed = 0.36, hout = C.wood, hout2 = C.woodD, boogje = C.metal, eind = C.gold, dik = 0.02 } = {}) {
  const w = rig.ver, voor = lang * 0.62;
  w.add(box(0.05, 0.06, lang, mat(hout), 0, 0, voor - lang / 2), box(0.055, 0.1, 0.16, mat(hout2), 0, -0.03, voor - lang + 0.06), box(0.022, 0.012, lang * 0.62, mat(C.metalD), 0, 0.035, voor - lang * 0.32));
  w.add(box(0.06, 0.05, 0.05, mat(C.metal), 0, 0.03, 0.04), box(0.014, 0.075, 0.02, mat(C.metalD), 0, -0.06, 0.0));                    // noot en trekker
  const beugel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 4, 12), mat(C.metalD)); beugel.rotation.x = 90 * D; beugel.position.set(0, 0, voor + 0.05); w.add(beugel);
  const armen = [1, -1].map((s) => {
    const arm = new THREE.Group(), pt = (t) => [s * breed * t, 0, -0.09 * t * t];
    for (let i = 0; i < 4; i++) { const c = koord(dik - i * 0.003, i === 3 ? eind : boogje); c.span(pt(i / 4), pt((i + 1) / 4)); arm.add(c); }
    arm.position.set(0, 0.025, voor - 0.03); arm.punt = new THREE.Vector3(...pt(1)); w.add(arm); return arm;
  });
  w.add(box(0.075, 0.075, 0.05, mat(C.leatherD), 0, 0.01, voor - 0.03));
  const pezen = [koord(0.007, PEES), koord(0.007, PEES)]; w.add(...pezen);
  const lading = groep(projectiel("kruisboog")); lading.position.set(0, 0.055, 0.06 + projectiel.LENGTE.kruisboog / 2); w.add(lading);
  const v = new THREE.Vector3(), nok = (t) => 0.05 + t * (voor - 0.2);
  rig.schiet = {
    hand: "R", lading, rust: [[M.chestR * 0.1, M.torsoH * 0.55, rug(M, 0.06)], [-118, 0, 0], "yz"],
    greep: (p) => (p.pees > 0.5 ? [-0.03, 0.05, nok(Math.max(0, p.trek ?? 0))] : [-0.02, -0.045, voor * 0.55]),
    zet(p) {
      const t = Math.max(0, p.trek ?? 0);
      armen.forEach((arm, i) => { arm.rotation.y = (i ? -1 : 1) * (1 - t) * 16 * D; v.copy(arm.punt).applyEuler(arm.rotation).add(arm.position); pezen[i].span(v.toArray(), [0, 0.045, nok(t)]); });
    },
  };
  koker(rig, M, "kruisboog", { h: 0.24, r: 0.055, steek: 0.1 }); return { w, armen, voor };
}

// Een slinger: twee koorden met een leren lap; hangt langs −y uit de hand.
export function slinger(rig, M, { kleur = C.leather, kleur2 = C.leatherD } = {}) {
  const w = rig.ver, L = 0.5, koorden = [koord(0.009, kleur), koord(0.009, kleur2)], lap = groep(add2(ball(0.05, mat(kleur), 0, 0, 0, 8, 6), 1.3, 0.55, 1));
  const lading = groep(projectiel("slinger")); lading.position.y = 0.015; lap.add(lading); w.add(...koorden, lap, cyl(0.016, 0.016, 0.06, mat(C.gold), 0, 0, 0, 6));
  rig.schiet = {
    hand: "R", lading, rust: [[M.waistR * 0.95, 0.03, -M.waistR * 0.35], [8, 0, 10], "kort"], greep: () => [0, -L + 0.03, 0],
    zet(p) {
      // los: één koord schiet uit de hand, de lap klapt open
      const los = Math.max(0, p.los ?? 0);
      lap.position.set(0, -L, 0); koorden[0].span([0.012, 0, 0], [0.045, -L, 0]); koorden[1].span([-0.012 - los * 0.05, -los * L * 1.7, los * 0.12], [-0.045, -L, 0]);
      lap.rotation.z = los * 1.2;
    },
  };
  buidel(rig, M, "slinger"); return { w, lap };
}
const add2 = (o, x, y, z) => { o.scale.set(x, y, z); return o; };

// Een stokslinger: een lange stok (langs +y) met een slinger aan de punt, die met kv los zwaait.
function stokslinger(rig, M) {
  const w = rig.ver, L = 0.34, top = 0.82, stok = cyl(0.017, 0.021, 1.15, mat(C.wood), 0, top - 0.575, 0, 6), sch = new THREE.Group(); sch.position.y = top;
  const koorden = [koord(0.009, C.leather), koord(0.009, C.leatherD)], lap = groep(add2(ball(0.055, mat(C.leather), 0, 0, 0, 8, 6), 1.3, 0.55, 1)), lading = groep(projectiel("stokslinger"));
  lap.position.y = -L; koorden[0].span([0.01, 0, 0], [0.05, -L, 0]); koorden[1].span([-0.01, 0, 0], [-0.05, -L, 0]); lading.position.y = 0.02; lap.add(lading); sch.add(...koorden, lap);
  for (const y of [0.12, -0.12, top - 0.03]) w.add(cyl(0.026, 0.026, 0.05, mat(y > 0.5 ? C.metalD : C.leatherD), 0, y, 0, 6));
  w.add(stok, sch);
  rig.schiet = { hand: "R", lading, sch, rust: [[-M.chestR * 0.1, M.torsoH * 0.35, rug(M, 0.05)], [0, 0, -30]], greep: () => [0, -0.2, 0], zet() {} };
  buidel(rig, M, "stokslinger", 2);
}

// Wat je uit de hand gooit: ver is alleen het projectiel zelf.
function werp(id, { lang = false } = {}) {
  return (rig, M) => {
    const p = projectiel(id), lading = groep(p); if (lang) p.rotation.x = -90 * D;        // punt omhoog (+y)
    if (!lang) lading.position.set(0, -0.06, 0.04);
    rig.ver.add(lading);
    rig.schiet = { hand: "R", lading, werp: true, rust: null, greep: () => [0, 0.1, 0], zet() {} };
    if (lang) koker(rig, M, id, id === "plumbata" ? { n: 5, h: 0.3, r: 0.065, steek: 0.24 } : { n: 3, h: 0.5, r: 0.055, steek: 0.45 }); else buidel(rig, M, id, id === "brandpot" ? 2 : 3);
  };
}

export const afstand = {
  label: "Afstandswapen",
  items: {
    geen: { naam: "Geen", build() {} },
    boog: { naam: "Boog", build: (rig, M) => boog(rig, M, { h: 0.62, bocht: 0.17 }) },
    hoornboog: { naam: "Hoornboog", build: (rig, M) => boog(rig, M, { h: 0.47, bocht: 0.24, terug: 0.17, dik: 0.021 }) },
    kruisboog: { naam: "Kruisboog", build: (rig, M) => kruisboog(rig, M) },
    slinger: { naam: "Slinger", build: (rig, M) => { slinger(rig, M); } },
    stokslinger: { naam: "Stokslinger", build: stokslinger },
    plumbata: { naam: "Plumbata", build: werp("plumbata", { lang: true }) },
    werpspies: { naam: "Werpspies", build: werp("werpspies", { lang: true }) },
    harpoen: { naam: "Harpoen", build: werp("harpoen", { lang: true }) },
    werpsteen: { naam: "Werpsteen", build: werp("werpsteen") },
    brandpot: { naam: "Brandpot", build: werp("brandpot") },
  },
};

// Het afstandswapen in de hand (aan) of terug op de rug. Je gewone wapen en je schild ruilen mee.
export function pakAfstand(rig, aan) {
  const S = rig.schiet; if (!S) return;
  const M = rig.M, v = rig.ver, plak = (o, ouder, [x, y, z], [a, b, c]) => { o.removeFromParent(); ouder.add(o); o.position.set(x, y, z); o.rotation.set(a * D, b * D, c * D); };
  S.inHand = aan;
  v.scale.setScalar(!aan && S.rust?.[2] === "kort" ? 0.55 : 1.08);
  if (aan) {
    plak(v, rig[S.hand].hand, [0, 0, 0], [0, 0, 0]);
    const lang = rig.lengte > 0.8;
    plak(rig.weapon, rig.torso, lang ? [M.chestR * 0.3, M.torsoH * 0.35, rug(M, 0.09)] : [-M.waistR * 1.05, 0.02, 0], lang ? [0, 0, -28] : [-152, 0, 0]);
    plak(rig.shield, rig.torso, [0, M.torsoH * 0.55, rug(M, 0.04)], [0, 180, 0]);
  } else {
    if (S.rust) plak(v, rig.torso, S.rust[0], S.rust[1]);
    plak(rig.weapon, rig.R.hand, [0, 0, 0], [0, 0, 0]); plak(rig.shield, rig.L.hand, [0, 0, 0], [0, 0, 0]);
  }
  v.visible = aan || !!S.rust; S.lading.visible = false; S.zet({});
}
// Hoeveel pijlen er nog uit de koker steken: n van max.
export function zetMunitie(rig, n, max) {
  const P = rig.pijlen ?? [], zie = n <= 0 ? 0 : Math.max(1, Math.round((n / max) * P.length));
  P.forEach((p, i) => { p.visible = i < zie; });
}
