// Iets dat door de lucht vliegt op het podium: een pijl, een steen, een pot. Hetzelfde 3D-model als op de boog,
// elk beeld opnieuw getekend in zijn richting, met een spoor van pixels erachter. Alle plekken in podiumpixels.
import { BOUW, makeRenderer, losProjectiel, spoorVan } from "../spel/figuur.js";
import { PX_PER_M } from "../spel/pixel.js";
import { GROND } from "./podium.js";
import { el, tween } from "./dom.js";

const { THREE } = BOUW, MAAT = 120, HELLING = Math.atan(0.6 / 5);   // HELLING: hoe schuin de camera naar beneden kijkt (pixel.js)
let R = null;
const teken = () => (R ??= makeRenderer(MAAT, MAAT, MAAT / PX_PER_M, 0));

// Waar een onderdeel van een figuur nu in beeld staat.
export function plekOp(f, deel) {
  f.rig.root.rotation.y = (f.yaw * Math.PI) / 180; f.rig.root.updateMatrixWorld(true);
  const v = deel.getWorldPosition(new THREE.Vector3());
  return { x: f.x + v.x * PX_PER_M, y: GROND - (v.y * Math.cos(HELLING) - v.z * Math.sin(HELLING)) * PX_PER_M };
}
// Een projectiel als plaatje. zet(x, y, hoek): hoek in graden, 0 = naar rechts, 90 = naar beneden.
function maakPlaatje(B, look, laag = 4) {
  const model = losProjectiel(look.id, look.stof), kantel = new THREE.Group(), g = new THREE.Group(), c = el("canvas", { className: "vlucht" });
  model.rotation.y = Math.PI / 2; kantel.add(model); g.add(kantel); c.style.zIndex = laag; B.wereld.append(c);
  return { c, zet(x, y, hoek, tol = 0) { kantel.rotation.z = (-hoek * Math.PI) / 180; model.rotation.x = tol; teken().draw(g, c); c.style.left = `${Math.round(x - MAAT / 2)}px`; c.style.top = `${Math.round(y - MAAT / 2)}px`; } };
}

// Laat het vliegen van a naar b (via: een punt waar de baan langs moet). V: VLUCHT van het wapen; tol: omwentelingen;
// traag: het laatste stuk langzaam; hand: () => plek waar het touw aan vastzit. Klaar als hij er is.
export async function vlieg(B, a, b, { look, V, dir, boog = V.boog, snel = V.snel, tol = V.draai, spoor = true, traag = false, via = null, hand = null }) {
  const P = maakPlaatje(B, look), kleuren = spoorVan(look.id, look.stof), afstand = Math.hypot(b.x - a.x, b.y - a.y), ms = Math.max(90, (afstand / snel) * 1000);
  const lijn = el("canvas", { className: "vlucht", width: Math.ceil(B.BREED / 2), height: 180 }), x = lijn.getContext("2d");
  Object.assign(lijn.style, { left: "0px", top: "0px", width: `${B.BREED}px`, height: "360px", zIndex: 3 }); B.wereld.append(lijn);
  // de baan: een parabool, of (via) vlak worden boven dat punt en erachter vallen
  const k = via ? Math.max(0.2, Math.min(0.8, (via.x - a.x) / (b.x - a.x))) : 0.5, y = via
    ? (t) => (t < k ? via.y + (a.y - via.y) * (1 - t / k) ** 2 : via.y + (b.y - via.y) * ((t - k) / (1 - k)) ** 2)
    : (t) => a.y + (b.y - a.y) * t - boog * Math.min(1, afstand / 260) * 4 * t * (1 - t);
  const plek = (t) => ({ x: a.x + (b.x - a.x) * t, y: y(t) });
  const punten = [];
  const teek = (s) => {
    const p = plek(s), q = plek(Math.min(1, s + 0.02)), v = plek(Math.max(0, s - 0.02)), hoek = tol ? dir * tol * 360 * s + (dir < 0 ? 180 : 0) : (Math.atan2(q.y - v.y, q.x - v.x) * 180) / Math.PI;
    P.zet(p.x, p.y, hoek, tol ? 0 : s * 9);
    x.clearRect(0, 0, lijn.width, lijn.height);
    if (hand) { const h = hand(), n = 40; x.fillStyle = "#e8dfc4"; for (let i = 0; i <= n; i++) { const u = i / n; x.fillRect(Math.round((h.x + (p.x - h.x) * u) / 2), Math.round((h.y + (p.y - h.y) * u + Math.sin(u * Math.PI) * 14 + Math.sin(u * 14 + s * 9) * 3) / 2), 1, 1); } }
    if (!spoor) return;
    punten.push(p); if (punten.length > 14) punten.shift();
    // van de staart af steeds dunner: pixels vallen in een vast patroon weg
    for (let i = 1; i < punten.length; i++) for (let u = 0; u < 1; u += 0.08) {
      const oud = 1 - (i + u) / punten.length, px = Math.round((punten[i - 1].x + (punten[i].x - punten[i - 1].x) * u) / 2), py = Math.round((punten[i - 1].y + (punten[i].y - punten[i - 1].y) * u) / 2);
      if ((px * 3 + py * 5) % 7 < oud * 8) continue;
      x.fillStyle = kleuren[(px + i) % kleuren.length]; x.fillRect(px, py + (tol ? ((px * 7) % 3) - 1 : 0), 1, 1);
    }
  };
  if (traag) { await tween(ms * 0.7, (t) => teek(t * 0.7)); await tween(ms * 0.3 * 3, (t) => teek(0.7 + t * 0.3)); } else await tween(ms, teek);
  P.c.remove();
  tween(160, (t) => { lijn.style.opacity = 1 - t; }).then(() => lijn.remove());
}

// Hij blijft liggen of steekt in de grond (hoek naar beneden); de oudste verdwijnen als het er veel worden.
export function blijfLiggen(B, p, { look, dir, hoek }) {
  const P = maakPlaatje(B, look, 1), l = losProjectiel(look.id).lengte * PX_PER_M, r = (hoek * Math.PI) / 180, diep = hoek > 20 ? 7 : 0;
  const x = p.x - dir * Math.cos(r) * (l / 2 - diep), y = p.y - Math.sin(r) * (l / 2 - diep);
  const zet = (extra) => P.zet(x, y, dir > 0 ? hoek + extra : 180 - hoek - extra);
  if (diep) P.c.style.clipPath = `inset(0 0 ${Math.max(0, Math.round(MAAT / 2 + y - GROND))}px 0)`;   // de punt zit onder de grond
  zet(0); if (diep) tween(320, (t) => zet(Math.sin(t * 28) * 7 * (1 - t)));                          // natrillen
  const L = (B.gevallen ??= []); L.push(P.c); if (L.length > 14) L.shift().remove();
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
