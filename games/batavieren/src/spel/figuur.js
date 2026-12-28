// Gelaagde gladiator: een basislichaam dat je helemaal instelt, en daaroverheen losse lagen (kleding,
// pantser, helm, kapsel, baard, wapen, schild). Elke laag leest de maten van het lichaam, zodat alles om
// elk postuur past. De modellen staan per soort in figuur/ (docs/architectuur.md); hier komen ze samen.
import * as THREE from "three";
import { mat, metGlans, nummerDeel, GLANS_LAAG } from "./pixel.js";
import { shade, box, cyl, ball, cone, joint, add, metStof } from "./figuur/bouw.js";
import { meetLijf } from "./figuur/botsen.js";
import { belt, snede } from "./figuur/passen.js";
import { STIJL, BODY, bodyOf } from "./figuur/maten.js";
import { POSES, applyPose } from "./figuur/houding.js";
import { buildBody } from "./figuur/lichaam.js";
import { onder, schoenen, boven, mantel, sieraad } from "./figuur/kleding.js";
import { pantser, armen, benen, helm } from "./figuur/pantser.js";
import { haar, onderHelm } from "./figuur/kapsels.js";
import { baard } from "./figuur/baarden.js";
import { wapen, schild } from "./figuur/wapens.js";
import { afstand, pakAfstand } from "./figuur/afstand.js";
import { projectiel } from "./figuur/projectielen.js";
import { STIJLEN } from "./figuur/stijl/index.js";
import { stijlVan, streekVan, streekVanLook } from "../data/stijlen.js";

export { makeRenderer, gloed } from "./pixel.js";
export { shade } from "./figuur/bouw.js";
export { PATTERNS } from "./kleuren.js";
export * from "./figuur/maten.js";
export * from "./figuur/houding.js";
export { pakAfstand, zetMunitie } from "./figuur/afstand.js";
export { VLUCHT, spoorVan } from "./figuur/projectielen.js";

// Elke laag: { label, kleur, items: { id: { naam, build(rig, M, o) } } }. De gewone modellen (een per klasse) staan in hun
// eigen bestand; de stijlen (figuur/stijl/) komen erbij, met als: de klasse waar ze bij horen.
export const LAYERS = { onder, schoenen, boven, pantser, armen, benen, mantel, sieraad, helm, haar, baard, wapen, schild, afstand };
for (const [slot, items] of Object.entries(STIJLEN)) for (const [id, m] of Object.entries(items)) { if (LAYERS[slot].items[id]) throw new Error(`stijl ${slot} ${id} bestaat al`); LAYERS[slot].items[id] = m; }
// Volgorde: van binnen naar buiten.
export const ORDER = ["onder", "schoenen", "benen", "boven", "pantser", "armen", "mantel", "sieraad", "helm", "haar", "baard", "wapen", "schild", "afstand"];

const meshes = (root) => { const l = []; root.traverse((o) => o.isMesh && l.push(o)); return l; };
// Gehavend pantser (schade 0..1): vanaf de helft donkerder en wat scheef, bij driekwart vallen er stukjes af.
function beschadig(lijst, k) {
  if (k < 0.5) return;
  const donker = (m) => mat(shade(m.userData.kleur, 1 - 0.45 * k), m.userData.map, m.side);
  lijst.forEach((m, i) => {
    m.material = Array.isArray(m.material) ? m.material.map(donker) : donker(m.material);
    if (i % 3 === 1) m.rotation.z += (i % 2 ? 1 : -1) * 0.12 * k;
    if (k >= 0.75 && lijst.length > 4 && i % 4 === 2) m.visible = false;
  });
}

// Het model van één look: zijn eigen stijl, anders die van de streek (data/stijlen.js), anders het gewone model van zijn klasse.
const modelVan = (slot, sel, streek) => { const I = LAYERS[slot].items; return I[sel.stijl] ?? I[stijlVan(slot, sel, streekVan(sel.stof) ?? streek)] ?? I[sel.id] ?? Object.values(I)[0]; };
const kleurenVan = (L, sel) => ({ kleur: sel.kleur ?? L.kleur, kleur2: sel.kleur2 ?? L.kleur2, trim: sel.trim ?? "#d9b44a", steen: sel.steen, patroon: sel.patroon });

// De nummers voor de binnenlijnen (zie pixel.js).
function nummer(rig) {
  [[rig.hips, 9], [rig.torso, 1], [rig.head, 2], [rig.R.sh, 3], [rig.L.sh, 4], [rig.Rl.hip, 5], [rig.Ll.hip, 6], [rig.weapon, 7], [rig.shield, 8], [rig.ver, 7], [rig.koker, 8]].forEach(([g, nr]) => nummerDeel(g, nr));
  return rig;
}

export function buildFigure(look) {
  const P = { ...BODY, ...(look.ch ? bodyOf(look.ch) : look.body), hair: look.haar?.kleur };
  const rig = buildBody(P), streek = streekVanLook(look);
  for (const slot of ORDER) {
    const L = LAYERS[slot], sel = look[slot] ?? {};
    const item = modelVan(slot, sel, streek), o = kleurenVan(L, sel);
    if (slot === "baard") o.kleur = look.haar?.kleur ?? LAYERS.haar.kleur;
    if (slot === "helm") rig.flags.kop = item.als ?? sel.id;
    const voor = sel.schade > 0 || sel.glans ? new Set(meshes(rig.root)) : null;
    if (slot === "haar" && rig.flags.helm) onderHelm(rig, item, o); else metStof(sel.stof, () => item.build(rig, rig.M, o));
    if (voor) {
      const nieuw = meshes(rig.root).filter((m) => !voor.has(m)); if (sel.schade > 0) beschadig(nieuw, sel.schade);
      const glim = (m) => (m.userData.kleur ? metGlans(m, sel.glans, sel.gloei) : m), straalt = (sel.gloei ?? 1) >= 1;
      if (sel.glans) { if (straalt) rig.glans = sel.glans; for (const m of nieuw) { if (straalt) m.layers.enable(GLANS_LAAG); m.material = Array.isArray(m.material) ? m.material.map(glim) : glim(m.material); } }   // episch, legendarisch, en ver verbeterd
    }
    if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);   // riem altijd buitenop
  }
  if (["gladius", "spatha", "seax", "pugio"].includes(look.wapen?.id)) snede(rig);
  rig.root.updateMatrixWorld(true);
  const W = rig.weapon.children.length ? new THREE.Box3().setFromObject(rig.weapon).max.y - rig.weapon.getWorldPosition(new THREE.Vector3()).y : 0;
  rig.lengte = W / (STIJL.wapen * STIJL.schaal);          // van de hand tot de punt, voor de aanvallen
  pakAfstand(rig, false); if (rig.rokken.some((r) => r.userData.dekt)) for (const r of rig.rokken) r.visible = !!r.userData.dekt;      // onder een lang gewaad zie je de tuniek niet
  rig.lijf = meetLijf(rig);      // hoe breed en diep hij is, met alles aan
  return nummer(rig);
}

// Een los projectiel (voor in de lucht, of vast in wat het raakte): langs +z, met nummers voor de lijnen.
export function losProjectiel(id, stof) {
  const g = metStof(stof, () => projectiel(id)); nummerDeel(g, 7);
  return g;
}

// Alleen het ding zelf (voor de winkel): het lichaam wordt gebouwd om het item op maat te maken,
// en daarna onzichtbaar. Geeft een groep terug die om het midden draait, ongeveer 1 hoog.
export function buildItem(slot, sel = {}) {
  const P = { ...BODY }, rig = buildBody(P);
  applyPose(rig, POSES.staan);
  const lichaam = new Set(meshes(rig.root));
  const L = LAYERS[slot], item = modelVan(slot, sel), o = kleurenVan(L, sel);
  if (slot === "baard") o.kleur = sel.kleur ?? LAYERS.haar.kleur;
  metStof(sel.stof, () => item.build(rig, rig.M, o));
  if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);
  nummer(rig);
  for (const m of lichaam) m.visible = false;
  // wapens en schilden recht overeind, niet zoals ze in de hand hangen
  if (slot === "wapen" || slot === "schild") { const g = slot === "wapen" ? rig.weapon : rig.shield; g.removeFromParent(); g.rotation.set(0, slot === "schild" ? Math.PI : 0, 0); g.position.set(0, 0, 0); const r = new THREE.Group(); r.add(g); rig.root = r; }
  // een afstandswapen geladen en van opzij
  if (slot === "afstand" && rig.schiet) {
    const g = rig.ver, r = new THREE.Group(), soort = item.als ?? sel.id; pakAfstand(rig, true); rig.schiet.lading.visible = true; rig.schiet.zet({ trek: g.children.length && soort.endsWith("boog") && soort !== "kruisboog" ? 0.35 : 0 });
    g.removeFromParent(); g.position.set(0, 0, 0); g.rotation.set(...(soort === "kruisboog" ? [0.6, -0.9, 0] : [0, Math.PI / 2, 0]), "YXZ"); r.add(g); rig.root = r;
  }
  const doos = () => {
    rig.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    rig.root.traverse((m) => { if (m.isMesh && m.visible) { let zicht = true; for (let p = m; p; p = p.parent) if (!p.visible) zicht = false; if (zicht) box.expandByObject(m); } });
    return box;
  };
  let box = doos(), maat = box.getSize(new THREE.Vector3()), vul = 1;
  // lange, slanke wapens (speren, zwaarden) schuin, zoals een icoon: zo vullen ze hun vierkante
  // plaatje in plaats van een smal streepje in het midden. Heel slanke (speren) ook wat dikker, anders
  // is de schacht in een klein plaatje dunner dan een pixel en zie je bij sommige hoeken alleen de punt.
  if ((slot === "wapen" || (slot === "afstand" && rig.schiet)) && maat.y > 2.2 * Math.max(maat.x, maat.z)) {
    const g = slot === "wapen" ? rig.weapon : rig.ver, breed = Math.max(maat.x, maat.z), dik = maat.y > 6 * breed ? Math.min(2.2, maat.y / (6 * breed)) : 1;
    g.scale.set(dik, 1, dik); g.rotation.z = -Math.PI / 4;
    box = doos(); maat = box.getSize(new THREE.Vector3()); vul = 1.18;
  }
  const midden = box.getCenter(new THREE.Vector3());
  const k = vul / Math.max(0.25, maat.y, Math.hypot(maat.x, maat.z) * 0.9);
  const draai = new THREE.Group(), houder = new THREE.Group();
  houder.add(rig.root); rig.root.position.sub(midden); houder.scale.setScalar(k); draai.add(houder);
  return draai;
}

// Uitrusting die je in het spel verdient; in de maker alleen om te passen.
export const OUTFITS = {
  ondergoed: { naam: "Ondergoed" },
  batavier: { naam: "Batavier: tuniek, ruitbroek, mantel", haar: { id: "knot", kleur: "#c0581e" }, baard: { id: "kort" }, boven: { id: "tuniek", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#d9b44a" }, schoenen: { id: "laarzen" }, sieraad: { id: "torques" }, mantel: { id: "mantel", kleur: "#7a4a26" } },
  lorica: { naam: "Legionair: lorica + galea", boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, pantser: { id: "lorica" }, helm: { id: "galea" } },
  malien: { naam: "Maliënkolder + wolfskop", baard: { id: "vlecht" }, haar: { kleur: "#2e2624" }, helm: { id: "wolf" }, boven: { id: "lang", kleur: "#2f5d8a", trim: "#e4dcc6" }, pantser: { id: "malien" }, onder: { id: "broek", kleur: "#7a4a26" }, schoenen: { id: "windsels" }, mantel: { id: "vel" } },
  leer: { naam: "Leren borststuk + kap", haar: { kleur: "#e8c060" }, baard: { id: "snor" }, helm: { id: "kap" }, boven: { id: "bloot" }, pantser: { id: "leer" }, onder: { id: "korte", kleur: "#6a3f8a" }, schoenen: { id: "sandalen" }, sieraad: { id: "armbanden" } },
};

// Bouwstenen voor andere modellen (monsters, zie spel/modellen.js): dezelfde materialen en stijl.
export const BOUW = { THREE, mat, nummerDeel, box, cyl, ball, cone, joint, add, D: Math.PI / 180 };
