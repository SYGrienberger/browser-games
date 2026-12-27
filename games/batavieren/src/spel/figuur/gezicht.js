// Het gezicht: vorm van het hoofd, neus, ogen, uitdrukking en wat erop getekend staat. Alles is minstens één
// beeldpixel groot (e), anders zie je er in het spel niets van.
// Een keuze erbij = een regel in een van deze lijsten; de karaktermaker en de ranglijst nemen hem vanzelf over.
// De save onthoudt de plek in de lijst: alleen achteraan aanvullen.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { bouwMimiek } from "./mimiek.js";
import { tex, shade, C, mesh, box, cyl, ball, add } from "./bouw.js";

// hx, hy: breedte en hoogte van het hoofd (kapsels, baarden en helmen rekken mee); kin: hoe breed de kin is
export const GEZICHTEN = [
  { naam: "Gewoon", jaw: 0.5, nose: 0.4, ears: 0.4, hx: 1, hy: 1, kin: 0.42 },
  { naam: "Vierkant", jaw: 0.75, nose: 0.45, ears: 0.3, hx: 1.05, hy: 0.99, kin: 0.6 },
  { naam: "Smal", jaw: 0.25, nose: 0.5, ears: 0.45, hx: 0.9, hy: 1.06, kin: 0.4 },
  { naam: "Rond", jaw: 0.6, nose: 0.3, ears: 0.5, hx: 1.08, hy: 0.96, kin: 0.55, wang: 0.04 },
  { naam: "Spits", jaw: 0.4, nose: 0.55, ears: 0.6, hx: 0.96, hy: 1.03, kin: 0.24, jukbeen: true },
  { naam: "Verweerd", jaw: 0.65, nose: 0.65, ears: 0.6, hx: 1, hy: 1.01, kin: 0.46, rimpels: true, jukbeen: true },
];
// b, h, d: breedte, hoogte en hoe ver hij uitsteekt (keer wat bij het gezicht hoort)
export const NEUZEN = [
  { naam: "Gewoon" }, { naam: "Klein", b: 0.8, h: 0.7, d: 0.5 }, { naam: "Fors", b: 1.35, h: 1.15, d: 1.35 },
  { naam: "Haviksneus", b: 0.85, h: 1.25, d: 1.15, haak: true }, { naam: "Plat", b: 1.6, h: 0.8, d: 0.6 }, { naam: "Gebroken", b: 1.1, h: 1.1, d: 1, scheef: true },
];
export const OGEN = ["#3a6ea5", "#4f8a4a", "#6a4326", "#7d8a94", "#b07a24", "#6fb4d8"];
// dik: dikte van de wenkbrauw; hoek: naar de neus toe omlaag (boos) of omhoog; op: hoger; lid: zwaar ooglid; mond: hoeken omhoog of omlaag
export const BLIKKEN = [
  { naam: "Vastberaden", dik: 1.6, hoek: 0.18, op: 0, mond: 0 }, { naam: "Woest", dik: 2.2, hoek: 0.45, op: -0.3, mond: -1 },
  { naam: "Vrolijk", dik: 1.3, hoek: -0.12, op: 0.7, mond: 1 }, { naam: "Slaperig", dik: 1.3, hoek: -0.05, op: 0.4, mond: 0, lid: true }, { naam: "Borstelig", dik: 2.6, hoek: 0.08, op: 0.2, mond: 0, door: true },
];

// stukje huid op het hoofd, net iets erbuiten (hoeken in radialen: az 0 = voor, + = zijn rechterkant; el 0 = ooghoogte)
export function vlek(r, az0, az1, el0, el1, m) {
  const g = new THREE.SphereGeometry(r, 8, 4, Math.PI / 2 + az0, az1 - az0, Math.PI / 2 - el1, el1 - el0);
  const o = mesh(g, m); o.scale.set(0.92, 1.05, 1); return o;
}

export function bouwGezicht(rig, P, e) {
  const { head, face } = rig, G = P.gezicht, B = P.blik, N = P.neus;
  const skin = mat(P.skin), skinD = mat(shade(P.skin, 0.82)), skinDD = mat(shade(P.skin, 0.62)), browC = mat(shade(P.hair ?? "#5a3a24", 0.7));
  const jw = 0.11 + 0.05 * P.jaw, kz = 0.04 - Math.max(0, P.jaw - 0.5) * 0.04;   // een brede kaak zit iets naar achteren
  add(head, ball(0.12, skin, 0, 0, 0, 14, 10), 0.92, 1.05, 1);
  add(head, cyl(jw * 0.66, jw * G.kin, 0.11, skin, 0, -0.07, kz, 8), 1, 1, 0.85);
  for (const s of [-1, 1]) {
    if (G.wang) add(head, ball(G.wang, skin, s * 0.055, -0.045, 0.07, 8, 6), 1, 0.9, 0.8);
    if (G.jukbeen) head.add(box(0.03, e * 1.1, 0.012, skinD, s * 0.066, -0.042, 0.088));
    if (G.rimpels) face.add(box(0.034, e, 0.012, skinD, s * 0.049, -0.016, 0.106));
  }
  if (G.rimpels) face.add(box(0.07, e, 0.012, skinD, 0, 0.075, 0.095));
  // neus
  const nw = (0.026 + 0.02 * P.nose) * (N.b ?? 1), nh = (0.045 + 0.03 * P.nose) * (N.h ?? 1), nd = (0.03 + 0.04 * P.nose) * (N.d ?? 1);
  const n = box(nw, nh, nd, skin, 0, -0.012 - nh * 0.1, 0.1 + nd * 0.5); n.rotation.x = N.haak ? 0.05 : -0.25; face.add(n);
  if (N.haak) face.add(box(nw * 0.9, e * 1.4, nd * 0.5, skin, 0, -0.012 - nh * 0.62, 0.1 + nd * 0.62));
  if (N.scheef) { n.rotation.z = 0.32; n.position.x = 0.006; face.add(box(nw * 1.15, e, 0.012, skinDD, -0.004, 0.0, 0.1 + nd * 0.95)); }
  // ogen, wenkbrauwen, oren, mond
  const es = 0.85 + 0.3 * P.ears, D = { wit: [], iris: [], leden: [], mond: [] }, bij = (l, o) => { D[l].push(o); face.add(o); };   // wat meedoet met een stemming (mimiek.js)
  for (const s of [-1, 1]) {
    bij("wit", box(e * 3.1, e * 2.1, 0.012, mat("#f4ece0"), s * 0.047, 0.012, 0.11));
    bij("iris", box(e * 1.6, e * 2.1, 0.012, mat(shade(P.eyes, 0.7)), s * 0.043, 0.012, 0.116));
    if (B.lid) bij("leden", box(e * 3.6, e * 1.1, 0.016, skinD, s * 0.047, 0.012 + e * 0.75, 0.115));
    const br = box(0.055, e * B.dik, 0.024, browC, s * 0.049, 0.013 + e * (2.1 + B.op), 0.112); br.rotation.z = s * B.hoek; face.add(br); rig.brows.push(br);
    add(head, box(0.022, 0.05, 0.035, skinD, s * (0.108 + 0.012 * P.ears), 0, -0.005), es, es, es).rotation.y = s * (0.2 + 0.5 * P.ears);
  }
  if (B.door) { const br = box(0.05, e * 1.6, 0.02, browC, 0, 0.013 + e * 1.9, 0.115); face.add(br); rig.brows.push(br); }
  const mz = Math.max(0.098, kz + 0.002 + jw * 0.66 * 0.85);   // net buiten een brede kaak
  bij("mond", box(0.045, e, 0.012, skinDD, 0, -0.075, mz));
  if (B.mond) for (const s of [-1, 1]) bij("mond", box(e, e, 0.012, skinDD, s * 0.028, -0.075 + B.mond * e, mz - 0.002));
  bouwMimiek(rig, P, e, D, mz);
}

// ------------------------------------------------------------------ wat erop getekend staat

const WEDE = "#2c5fa0", licht = (P) => { const n = parseInt(P.skin.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1) > 120; };
const litteken = (P) => mat(licht(P) ? shade("#c05a50", 0.5 + parseInt(P.skin.slice(3, 5), 16) / 460) : shade(P.skin, 1.55));

export const TEKENS = {
  geen: { naam: "Niets", build() {} },
  oog: { naam: "Litteken oog", build(rig, P, e) { const m = litteken(P); rig.face.add(box(e * 1.1, 0.05, 0.012, m, 0.052, 0.055, 0.112)); rig.face.add(box(e * 1.1, 0.045, 0.012, m, 0.056, -0.028, 0.108)); } },
  wang: { naam: "Litteken wang", build(rig, P, e) { const b = box(0.07, e * 1.2, 0.02, litteken(P), -0.062, -0.043, 0.09); b.rotation.set(0, -0.55, -0.55); rig.face.add(b); } },
  ooglap: { naam: "Ooglap", build(rig, P, e) {
    const m = mat("#2a211f"); rig.face.add(box(e * 4.2, e * 3.6, 0.016, m, 0.048, 0.01, 0.116));
    const t = mesh(new THREE.TorusGeometry(0.1225, 0.0065, 5, 20), m); t.rotation.set(Math.PI / 2 - 0.16, 0.2, 0); t.position.y = 0.026; t.scale.set(0.93, 1, 1); rig.head.add(t);
  } },
  sproeten: { naam: "Sproeten", build(rig, P, e) { const m = mat(shade(P.skin, 0.74)); for (const s of [-1, 1]) for (const [x, y] of [[0.034, -0.02], [0.056, -0.028], [0.074, -0.014]]) rig.face.add(box(e, e, 0.01, m, s * x, y, 0.116 - x * 0.24)); } },
  oorring: { naam: "Oorring", build(rig, P) { const t = mesh(new THREE.TorusGeometry(0.017, 0.006, 5, 9), mat(C.gold)); t.position.set(-0.122 - 0.012 * P.ears, -0.04, 0); t.rotation.y = 0.5; rig.head.add(t); } },
  strepen: { naam: "Blauwe strepen", build(rig) { const m = mat(WEDE); for (const s of [-1, 1]) for (const a of [0.42, 0.74]) rig.head.add(vlek(0.1235, s * a - 0.07, s * a + 0.07, -0.5, -0.06, m)); } },
  masker: { naam: "Oorlogsmasker", build(rig) { rig.head.add(vlek(0.1225, -1.15, 1.15, -0.12, 0.27, mat("#26303f"))); } },
  half: { naam: "Half blauw", build(rig) { rig.head.add(vlek(0.1225, 0.02, 1.5, -0.62, 0.9, mat(WEDE))); } },
};
export const tekenGezicht = (rig, P, e) => (TEKENS[P.teken] ?? TEKENS.geen).build(rig, P, e);

// Op het lijf: een getekende huid, dus altijd onder de kleding.
const huidMet = (P, naam, w, h, herhaal, teken) => mat("#ffffff", tex(`${naam}${P.skin}${P.hair ?? ""}`, w, h, (x) => { x.fillStyle = P.skin; x.fillRect(0, 0, w, h); teken(x); }, herhaal));
const armen = (rig) => ["R", "L"].flatMap((k) => rig.parts.up[k]);
export const LIJFTEKENS = {
  geen: { naam: "Niets", build() {} },
  borsthaar: { naam: "Borsthaar", build(rig, P) {
    const m = huidMet(P, "haar", 4, 4, [5, 4], (x) => { x.fillStyle = shade(P.hair ?? "#5a3a24", 0.85); for (const [a, b] of [[0, 0], [2, 1], [1, 2], [3, 3]]) x.fillRect(a, b, 1, 1); });
    for (const d of rig.details.slice(0, 2)) d.material = m;
    const M = rig.M; rig.details.push(add(rig.torso, ball(0.05, m, 0, M.torsoH * 0.72, M.front(M.torsoH * 0.72) * 0.93, 8, 6), 0.8, 1.5, 0.45));
  } },
  krijgsverf: { naam: "Blauwe krijgstekens", build(rig, P) {
    const m = huidMet(P, "wede", 8, 16, [2, 1], (x) => { x.fillStyle = WEDE; for (const y of [4, 7]) x.fillRect(0, y, 8, 1); for (let i = 0; i < 8; i++) x.fillRect(i, 10 + (i < 4 ? i % 4 : 3 - (i % 4)), 1, 2); });
    for (const o of armen(rig)) o.material = m;
    const b = huidMet(P, "wedeborst", 8, 4, [2, 2], (x) => { x.fillStyle = WEDE; x.fillRect(0, 1, 8, 1); x.fillRect(0, 3, 8, 1); }); for (const d of rig.details.slice(0, 2)) d.material = b;
  } },
  slang: { naam: "Slangtatoeage", build(rig, P) {
    rig.parts.up.R[0].material = rig.parts.fo.R[0].material = huidMet(P, "slang", 12, 12, [1, 2], (x) => { x.fillStyle = shade(P.skin, licht(P) ? 0.38 : 0.5); for (let i = 0; i < 12; i++) { x.fillRect(i, i, 1, 3); x.fillRect(i, (i + 11) % 12, 1, 1); } });
  } },
  littekens: { naam: "Littekens", build(rig, P) {
    const m = litteken(P), M = rig.M, zet = (x, y, l, r) => { const b = box(l, 0.013, 0.014, m, x, y, M.front(y) * Math.sqrt(1 - Math.min(0.8, (x / M.chestR) ** 2)) + 0.012); b.rotation.set(0, x * 3, r); rig.torso.add(b); rig.details.push(b); };
    zet(0.05, M.torsoH * 0.88, 0.13, 0.6); zet(-0.06, M.torsoH * 0.5, 0.1, -0.35); zet(0.05, M.torsoH * 0.34, 0.07, 0.2);
    for (const [k, y] of [["R", 0.5], ["L", 0.62]]) { const o = cyl(M.armR * 1.14, M.armR * 1.14, 0.013, m, 0, -M.upper * y, 0, 10); o.rotation.z = 0.3; rig[k].up.add(o); rig.details.push(o); }
  } },
};
export const tekenLijf = (rig, P) => (LIJFTEKENS[P.lijf] ?? LIJFTEKENS.geen).build(rig, P);
