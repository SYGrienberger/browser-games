// Iets dat door de lucht vliegt in een gevecht: een pijl, een steen, een pot. Hetzelfde 3D-model als op de boog, los in de
// ruimte tussen de strijders, met een spoor van pixels erachter. Alle plekken in podiumpixels (z: meters naar voren).
import { BOUW, losProjectiel, spoorVan } from "../spel/figuur.js";
import { PX_PER_M } from "../spel/pixel.js";
import { GROND } from "./podium.js";
import { effectdoek } from "./effectdoek.js";
import { tween } from "./dom.js";

const { THREE } = BOUW;

// Waar een onderdeel van een figuur nu is.
export function plekOp(f, deel) {
  f.rig.root.rotation.y = (f.yaw * Math.PI) / 180; f.rig.root.updateMatrixWorld(true);
  const v = deel.getWorldPosition(new THREE.Vector3());
  return { x: f.x + v.x * PX_PER_M, y: (f.grond ?? GROND) - v.y * PX_PER_M, z: (f.z ?? 0) + v.z };
}
// Een los ding in de ruimte. zet(x, y, z, hoek): hoek in graden, 0 = naar rechts, 90 = naar beneden.
export function losDing(B, ding) {
  const g = new THREE.Group(); g.add(ding); B.ruimte.los.add(g);
  return { weg: () => g.removeFromParent(), zet(x, y, z, hoek) { const p = B.ruimte.meter(x, y); g.position.set(p.x, p.y, z); g.rotation.z = (-hoek * Math.PI) / 180; } };
}
function projectiel(B, look) {
  const model = losProjectiel(look.id, look.stof); model.rotation.y = Math.PI / 2;
  const L = losDing(B, model); return { ...L, zet(x, y, z, hoek, tol = 0) { model.rotation.x = tol; L.zet(x, y, z, hoek); } };
}

// Laat het vliegen van a naar b (via: een punt waar de baan langs moet). V: VLUCHT van het wapen; tol: omwentelingen;
// traag: het laatste stuk langzaam; hand: () => plek waar het touw aan vastzit. Klaar als hij er is.
export async function vlieg(B, a, b, { look, V, dir, boog = V.boog, snel = V.snel, tol = V.draai, spoor = true, traag = false, via = null, hand = null }) {
  const P3 = projectiel(B, look), kleuren = spoorVan(look.id, look.stof), afstand = Math.hypot(b.x - a.x, b.y - a.y), ms = Math.max(90, (afstand / snel) * 1000);
  const za = a.z ?? B.ruimte.diepte(a.x), zb = b.z ?? B.ruimte.diepte(b.x);
  // de baan: een parabool, of (via) vlak worden boven dat punt en erachter vallen
  const k = via ? Math.max(0.2, Math.min(0.8, (via.x - a.x) / (b.x - a.x))) : 0.5, y = via
    ? (t) => (t < k ? via.y + (a.y - via.y) * (1 - t / k) ** 2 : via.y + (b.y - via.y) * ((t - k) / (1 - k)) ** 2)
    : (t) => a.y + (b.y - a.y) * t - boog * Math.min(1, afstand / 260) * 4 * t * (1 - t);
  const plek = (t) => ({ x: a.x + (b.x - a.x) * t, y: y(t), z: za + (zb - za) * t });
  const punten = []; let klaar = false, nu = 0;
  const teek = (s) => {
    const p = plek(s), q = plek(Math.min(1, s + 0.02)), v = plek(Math.max(0, s - 0.02)), hoek = tol ? dir * tol * 360 * s + (dir < 0 ? 180 : 0) : (Math.atan2(q.y - v.y, q.x - v.x) * 180) / Math.PI;
    P3.zet(p.x, p.y, p.z, hoek, tol ? 0 : s * 9); nu = s;
    if (spoor) { punten.push(p); if (punten.length > 14) punten.shift(); }
  };
  // het spoor en het touw; na de inslag dooft het nog even uit
  effectdoek(B).laag(ms * (traag ? 1.6 : 1) + 160, (P) => {
    if (klaar && punten.length) punten.shift();
    if (hand && !klaar) { const h = hand(), p = plek(nu), n = 40; for (let i = 0; i <= n; i++) { const u = i / n; P.ruimte(h.x + (p.x - h.x) * u, h.y + (p.y - h.y) * u + Math.sin(u * Math.PI) * 14 + Math.sin(u * 14 + nu * 9) * 3, h.z + (p.z - h.z) * u, "#e8dfc4"); } }
    // van de staart af steeds dunner: pixels vallen in een vast patroon weg
    for (let i = 1; i < punten.length; i++) for (let u = 0; u < 1; u += 0.08) {
      const v = punten[i - 1], p = punten[i], px = v.x + (p.x - v.x) * u, py = v.y + (p.y - v.y) * u, oud = 1 - (i + u) / punten.length, k = Math.round(px / 2) * 3 + Math.round(py / 2) * 5;
      if (k % 7 >= oud * 8) P.ruimte(px, py, v.z + (p.z - v.z) * u, kleuren[(Math.round(px / 2) + i) % kleuren.length]);
    }
  });
  if (traag) { await tween(ms * 0.7, (t) => teek(t * 0.7)); await tween(ms * 0.3 * 3, (t) => teek(0.7 + t * 0.3)); } else await tween(ms, teek);
  klaar = true; P3.weg();
}

// Hij blijft liggen of steekt in de grond (hoek naar beneden); de oudste verdwijnen als het er veel worden.
export function blijfLiggen(B, p, { look, dir, hoek }) {
  const P = projectiel(B, look), l = losProjectiel(look.id).lengte * PX_PER_M, r = (hoek * Math.PI) / 180, diep = hoek > 20 ? 7 : 0;      // de punt zit in de grond
  const x = p.x - dir * Math.cos(r) * (l / 2 - diep), y = p.y - Math.sin(r) * (l / 2 - diep), z = p.z ?? B.ruimte.diepte(p.x);
  const zet = (extra) => P.zet(x, y, z, dir > 0 ? hoek + extra : 180 - hoek - extra);
  zet(0); if (diep) tween(320, (t) => zet(Math.sin(t * 28) * 7 * (1 - t)));                          // natrillen
  const L = (B.gevallen ??= []); L.push(P); if (L.length > 14) L.shift().weg();
}

// Hij blijft in de ander steken (of in zijn schild) en beweegt met hem mee.
const DEEL = { benen: (r) => r.Ll?.hip, schild: (r) => r.shield, romp: (r) => r.torso };
export function steekIn(d, { look, dir, zone, schild }) {
  const naam = schild && d.rig.shield?.children.length ? "schild" : zone === "benen" ? "benen" : "romp", deel = DEEL[naam], G = deel(d.rig); if (!G || d.rig.monster) return;
  const o = losProjectiel(look.id, look.stof), M = d.rig.M;
  d.rig.root.rotation.y = (d.yaw * Math.PI) / 180; d.rig.root.updateMatrixWorld(true);
  const p = G.getWorldPosition(new THREE.Vector3()), r = Math.random;
  if (naam === "romp") p.y += M.torsoH * (0.5 + r() * 0.35); else if (naam === "benen") p.y -= M.thigh * (0.4 + r() * 0.3); else p.y += (r() - 0.5) * 0.25;
  const voor = naam === "schild" ? 0.06 : naam === "romp" ? M.chestR * M.depth : M.legR;
  p.x -= dir * (voor + o.lengte / 2 - 0.1); p.z += 0.05 + r() * 0.06; o.position.copy(p);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dir, -0.12 - r() * 0.2, -0.1).normalize());
  G.attach(o);
  const L = (d.vast ??= []); L.push({ deel, o }); if (L.length > 5) L.shift().o.removeFromParent();
}
