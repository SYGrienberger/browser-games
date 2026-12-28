// Struiken, bomen, stenen, water en grond die iets doen. Elk stuk: maker(o) → { g, plat?, leef?(t, a) }.
//   t  de tijd in seconden       a  hoe ver het "gebeurt" is: 0 = staat er alleen, dan 0..1 terwijl het gebeurt, daarna 1
import { THREE, groep, mesh, doos, staaf, bol, kegel, schijf, licht, lichtbol, los, loof } from "../bouw.js";

const { sin, cos, PI, min, max, abs } = Math;
export const piek = (a) => sin(min(1, max(0, a)) * PI);         // 0 → 1 → 0
export const zacht = (a) => a * a * (3 - 2 * a);
const GROEN = { bos: ["#2a4a20", "#466c28", "#86a23a"], riet: ["#6a7a3a", "#8a9a4a", "#b0a860"], droog: ["#6a5a3a", "#8a7a4a", "#a89a60"] };

export const NATUUR = {
  // hij ritselt en buigt open terwijl het gebeurt; ogen: iemand kijkt mee
  struik({ soort = "bos", maat = 1, ogen = false } = {}) {
    const g = groep(), K = GROEN[soort], takken = [];
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = 0.62 * Math.sqrt(i / 11), T = groep(g), k = los(i, 5);
      loof(T, [K[0], K[1], K[2], K[1]], cos(a) * r, 0.1 + (0.62 - r) * 0.8 + los(i, 3) * 0.12, sin(a) * r * 0.65, 0.19 + los(i, 4) * 0.12, { n: 40, blad: 0.07 + los(i, 6) * 0.03, deel: 1 + (i % 4), zaad: i }); takken.push({ T, a, k });
    }
    for (let i = 0; i < 9; i++) { const a = los(i, 7) * PI * 2, b = kegel(groep(g), K[2], 0.035, 0.35 + los(i, 8) * 0.35, cos(a) * 0.62, 0.16, sin(a) * 0.45, 5, 4); b.rotation.set(sin(a) * 0.5, 0, -cos(a) * 0.5); }
    const kijk = ogen ? [-0.07, 0.07].map((x) => lichtbol(g, "#fff3b0", 0.035, x, 0.62, 0.36)) : [];
    g.scale.set(maat * 1.2, maat * 1.6, maat * 1.2);
    return { g, leef(t, a) { const p = a > 0 && a < 1 ? piek(a) : 0; for (const { T, a: h, k } of takken) { T.rotation.z = sin(t * 1.3 + k * 6) * 0.02 + p * (sin(t * 34 + k * 9) * 0.12 - cos(h) * 0.45); T.rotation.x = p * sin(t * 29 + k * 7) * 0.12; } for (const o of kijk) o.visible = a > 0 && sin(t * 1.7) > -0.96; } };
  },
  riet() {
    const g = groep(), H = [];
    for (let i = 0; i < 26; i++) { const T = groep(g, (los(i) - 0.5) * 1.3, 0, (los(i, 2) - 0.5) * 0.5), h = 0.8 + los(i, 3) * 0.7; staaf(T, GROEN.riet[i % 3], 0.018, h, 0, h / 2, 0, 1 + (i % 3)); if (i % 3 === 0) staaf(T, "#5a3a22", 0.035, 0.16, 0, h, 0, 5); H.push(T); }
    return { g, leef(t, a) { const p = a < 1 ? piek(a) : 0; H.forEach((T, i) => { T.rotation.z = sin(t * 1.5 + i) * 0.05 + p * ((i / 13 - 1) * -0.9 + sin(t * 30 + i) * 0.15); }); } };
  },
  boom({ soort = "bos", hoog = 3.2, honing = false, linten = false } = {}) {
    const g = groep(), S = groep(g); staaf(S, "#4a3222", 0.3, hoog, 0, hoog / 2, 0, 1, 0.2); for (let i = 0; i < 4; i++) { const w = staaf(S, "#5a3f2a", 0.12, 0.6, cos(i * 1.6) * 0.28, 0.1, sin(i * 1.6) * 0.28, 2, 0.04); w.rotation.set(sin(i * 1.6) * 1.1, 0, -cos(i * 1.6) * 1.1); }
    const K = GROEN[soort]; for (let i = 0; i < 8; i++) loof(S, [K[0], K[1], K[2], K[1]], cos(i * 2.4) * (0.4 + i * 0.08), hoog - 0.25 + los(i, 3) * 0.8, sin(i * 2.4) * (0.3 + i * 0.05), 0.42 + los(i) * 0.2, { n: 64, blad: 0.13, deel: 3 + (i % 3), zaad: i });
    if (honing) for (let i = 0; i < 4; i++) staaf(S, "#e8a020", 0.03, 0.4, (i - 1.5) * 0.08, 1.35 - i * 0.06, 0.24, 7);
    if (linten) for (let i = 0; i < 6; i++) doos(S, ["#c8323c", "#e8d8a8", "#4a7ab0"][i % 3], 0.05, 0.4, 0.02, (i - 2.5) * 0.24, hoog - 0.75, 0.55, 8);
    return { g, leef(t, a) { S.rotation.z = sin(t * 0.7) * 0.01 + (a < 1 ? piek(a) * sin(t * 24) * 0.03 : 0); } };
  },
  // hij valt om, dwars over het pad (a), of ligt er al
  boomstam({ ligt = false } = {}) {
    const g = groep(), S = groep(g); staaf(S, "#5a3f2a", 0.24, 3.6, 0, 1.8, 0, 1, 0.18); mesh(S, new THREE.CylinderGeometry(0.17, 0.17, 0.02, 9), "#c9a070", 0, 3.61, 0, 2); for (const [y, a] of [[1.2, 1], [2.3, -1], [2.9, 1]]) { const t = staaf(S, "#4a3222", 0.06, 0.6, a * 0.3, y, 0, 3, 0.03); t.rotation.z = -a; }
    g.rotation.y = 0.25; g.userData.lang = true;
    return { g, leef(t, a) { const v = ligt ? 1 : min(1, a * 1.3); S.rotation.z = -(PI / 2) * v * v; S.position.y = 0.2 * v; } };
  },
  // iets om op te zitten bij het vuur
  zitplek({ soort = "stronk" } = {}) {
    const g = groep();
    if (soort === "steen") bol(g, "#6e7583", 0.36, 0, 0.14, 0, 1, 0.82); else if (soort === "kist") { doos(g, "#6a4426", 0.62, 0.4, 0.5, 0, 0.2, 0, 1); for (const x of [-0.22, 0.22]) doos(g, "#3a3a42", 0.05, 0.42, 0.52, x, 0.2, 0, 2); }
    else if (soort === "stro") { doos(g, "#c9a040", 0.72, 0.4, 0.5, 0, 0.2, 0, 1); for (const x of [-0.2, 0.2]) doos(g, "#8a5a32", 0.04, 0.42, 0.52, x, 0.2, 0, 2); }
    else { staaf(g, "#5a3f2a", 0.31, 0.4, 0, 0.2, 0, 1, 0.28); staaf(g, "#c9a070", 0.25, 0.03, 0, 0.4, 0, 2); }
    return { g };
  },
  // een steen rolt van achteren (van) naar voren
  rolsteen({ groot = 0.4, van = -4 } = {}) {
    const g = groep(), m = mesh(g, new THREE.DodecahedronGeometry(groot, 0), "#6e7583", 0, groot, 0, 1);
    return { g, leef(t, a) { g.visible = a > 0; m.position.z = van * (1 - a); m.position.y = groot + abs(sin(a * PI * 4)) * (1 - a) * 0.7; m.rotation.set(a * 14, a * 2, 0); } };
  },
  stenen({ staand = true } = {}) {
    const g = groep(); for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.15, z = -abs(i - 2) * -0.35, h = 1.5 + los(i) * 0.8; const m = mesh(g, new THREE.CylinderGeometry(0.2, 0.34, h, 6), i % 2 ? "#4e5563" : "#5b6270", x, staand ? h / 2 - 0.08 : 0.2, z, 1 + (i % 3)); m.scale.z = 0.7; m.rotation.set(0, los(i, 2) - 0.5, staand ? (los(i, 3) - 0.5) * 0.14 : 1.35); for (let j = 0; j < 4; j++) bol(g, j % 2 ? "#466c28" : "#6a8a38", 0.09, x + (los(i, j) - 0.5) * 0.4, (staand ? h - 0.12 : 0.42) - los(j, i) * 0.15, z + (los(j, 3) - 0.5) * 0.25, 5, 0.5); }
    return { g };
  },
  // tekens die gaan gloeien
  runen() {
    const g = groep(); doos(g, "#565d6b", 0.7, 1.7, 0.4, 0, 0.8, 0, 1); const L = [];
    for (const [x, y, w, h] of [[-0.12, 1.2, 0.05, 0.4], [-0.02, 1.3, 0.2, 0.05], [0.16, 0.95, 0.05, 0.42], [0.06, 0.8, 0.2, 0.05], [-0.14, 0.55, 0.05, 0.3], [0, 0.5, 0.25, 0.05]]) L.push(licht(g, new THREE.BoxGeometry(w, h, 0.03), "#8af0d0", x, y, 0.21));
    return { g, leef(t, a) { L.forEach((m, i) => { m.visible = a * 7 > i && (a < 1 || sin(t * 3 + i) > -0.8); }); } };
  },
  // de grond bobbelt op: hier komt iets uit
  bobbel({ kleur = "#5a3d26", rand = "#3a2618", maat = 1 } = {}) {
    const g = groep(), B = []; schijf(g, rand, 1.05 * maat, 0.75 * maat, 0, 0.006, 0);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.8 * maat * Math.sqrt(i / 12); B.push({ m: bol(g, i % 3 ? kleur : rand, 0.22 * maat, cos(a) * r, 0, sin(a) * r * 0.7, 1 + (i % 4), 0.7), i }); }
    return { g, leef(t, a) { for (const { m, i } of B) { const k = max(0.05, piek(((t * 0.7 + los(i)) % 1))) * (0.35 + 0.9 * piek(a) + 0.2 * a); m.scale.set(k, k * 0.8, k); m.position.y = k * 0.05; } } };
  },
  // een plas of poel; plons: kringen terwijl het gebeurt
  poel({ kleur = "#2a4a3a", glans = "#6a9a7a", breed = 1.6 } = {}) {
    const g = groep(); schijf(g, "#1e2a1c", breed * 1.08, breed * 0.62, 0, 0.004, 0, 20); schijf(g, kleur, breed, breed * 0.56, 0, 0.007, 0, 20, 2);
    const K = [0, 1, 2].map(() => mesh(g, new THREE.RingGeometry(0.92, 1, 24).rotateX(-PI / 2), glans, 0, 0.012, 0, 3));
    return { g, plat: true, leef(t, a) { K.forEach((m, i) => { const u = a > 0 && a < 1 ? (a * 2 + i / 3) % 1 : (t * 0.2 + i / 3) % 1, r = breed * (0.1 + 0.8 * u); m.scale.set(r, 1, r * 0.56); }); } };
  },
  // het water komt op over het hele veld, tot aan je knieën (hoog, in meters)
  vloed({ hoog = 0.42, kleur = "#2a5670" } = {}) {
    const g = groep(), v = licht(g, new THREE.CircleGeometry(7.3, 40).rotateX(-PI / 2), kleur), R = [];
    for (let i = 0; i < 70; i++) R.push(licht(g, new THREE.PlaneGeometry(0.5, 0.05).rotateX(-PI / 2), i % 3 ? "#4f8aa4" : "#a8d8e8", (los(i) - 0.5) * 12, 0, (los(i, 2) - 0.5) * 9));
    return { g, leef(t, a) { g.visible = a > 0; const y = -0.05 + (hoog + 0.05) * zacht(a) + sin(t) * 0.02; v.position.y = y; R.forEach((m, i) => { m.position.y = y + 0.02; m.scale.x = 0.4 + 0.6 * sin(t * 1.5 + i) ** 2; }); } };
  },
  // een golf spoelt aan en trekt terug
  golf() {
    const g = groep(), W = groep(g), rand = (x) => sin(x * 1.3) * 0.22 + sin(x * 2.9 + 1) * 0.1;
    const strook = (kleur, van, tot, y) => { const v = new THREE.PlaneGeometry(9.6, 1, 32, 1).rotateX(-PI / 2), p = v.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, rand(p.getX(i)) + (p.getZ(i) > 0 ? tot : van)); licht(W, v, kleur, 0, y, 0); };
    strook("#2f7a9c", -5, 0, 0.01); strook("#5fb0cc", -0.42, -0.1, 0.015); strook("#f0fbff", -0.1, 0.05, 0.02); strook("#9fd8e8", -1.5, -1.42, 0.015); strook("#9fd8e8", -2.7, -2.63, 0.015);
    return { g, plat: true, leef(t, a) { g.visible = a > 0 && a < 1; W.position.z = -2.6 + piek(a) * 2.9; W.scale.y = 1; } };
  },
  // een muur (of een berg) waar een oog in opengaat
  oog({ kleur = "#4a5a48", iris = "#e8a020", maat = 1.5 } = {}) {
    const g = groep(), bal = groep(g, 0, 1.5, 0); bol(bal, "#e8dfa8", 0.55 * maat, 0, 0, 0, 1); const I = groep(bal); schijf(I, iris, 0.3 * maat, 0.3 * maat, 0, 0, 0, 16, 2).rotation.x = PI / 2; I.position.z = 0.53 * maat; schijf(I, "#140c10", 0.07 * maat, 0.25 * maat, 0, 0, 0, 10, 3).rotation.x = PI / 2; I.children[1].position.z = 0.03;
    const lid = [1, -1].map((k) => { const L = groep(bal), m = mesh(L, new THREE.SphereGeometry(0.62 * maat, 12, 6, 0, PI * 2, 0, PI / 2), kleur, 0, 0, 0, 4); if (k < 0) m.rotation.x = PI; return { L, k }; });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; mesh(bal, new THREE.DodecahedronGeometry(0.24 * maat, 0), i % 2 ? kleur : "#5f7258", cos(a) * 0.72 * maat, sin(a) * 0.66 * maat, -0.1, 5 + (i % 3)); }
    return { g, leef(t, a) { const open = a > 0.999 && sin(t * 1.1) > 0.985 ? 0.2 : zacht(min(1, a * 1.4)); for (const { L, k } of lid) L.rotation.x = -k * open * 0.95; I.position.x = a >= 1 ? sin(t * 0.8) * 0.14 * maat : 0; } };
  },
};
