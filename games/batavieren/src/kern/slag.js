// Laat een figuur op het podium een beweging uit spel/aanvallen.js maken: zijn houding, een stap naar
// zijn doelwit tot het wapen precies raakt, en het spoor dat het wapen door de lucht trekt.
import { applyPose, BOUW, gloed } from "../spel/figuur.js";
import { houdingOp } from "../spel/aanvallen.js";
import { PX_PER_M } from "../spel/pixel.js";

const { THREE } = BOUW, N = 18, UITHAAL = 26;            // N: punten in het spoor; UITHAAL: px terug bij stap -1 (minstens)
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const SPOREN = {}, spoorstof = (kleur = "#f4f0e0") => (SPOREN[kleur] ??= gloed(kleur));   // een zeldzaam wapen trekt een spoor in zijn eigen kleur

// Waar begin en punt van het wapen (of de vuist) zijn, in de maten van het figuur zelf.
function meet(rig, a, houding) {
  applyPose(rig, houding);
  const naar = (o, y) => { const v = rig.root.worldToLocal(o.localToWorld(new THREE.Vector3(0, y, 0))).multiplyScalar(rig.root.scale.y); v.y += rig.root.position.y; return v; };
  if (a.soort === "stoot" || !rig.lengte) { const p = naar(rig[a.hand ?? "R"].hand, -0.05); return [p, p.clone()]; }
  return [naar(rig.weapon, rig.lengte * 0.5), naar(rig.weapon, rig.lengte)];
}

// a: uit aanvalVan; dir: 1 of -1; doelX: waar de klap moet vallen (podiumpixels). Geeft { zet(t), x0, weg() }.
export function maakSlag(f, a, dir, doelX) {
  const rig = f.rig, van = f.pose, x0 = f.x, mens = !rig.monster && a.soort !== "trap";
  let sprong = UITHAAL, uithaal = UITHAAL, spoor = null;
  if (mens) {
    const [m, p] = meet(rig, a, houdingOp(a, a.raak, van)), raakt = a.soort === "slag" ? m.clone().lerp(p, 0.6) : p;
    // zo ver stappen dat het wapen raakt; een speer op korte afstand stapt juist iets terug
    sprong = klem(Math.abs(doelX - x0) - raakt.z * PX_PER_M * Math.abs(Math.sin((f.yaw * Math.PI) / 180)), a.soort === "steek" ? -30 : 6, 110);
    uithaal = Math.max(UITHAAL, (30 - sprong) / 0.3);      // staat hij al dichtbij, dan haalt hij verder uit
    if (rig.lengte && a.soort !== "stoot") spoor = maakSpoor(rig, a, van, f.look.wapen?.spoor);
  }
  const zet = (t) => {
    const p = houdingOp(a, t, van), s = p.stap ?? 0;
    f.pose = p; f.x = x0 + dir * (s > 0 ? s * sprong : s * uithaal); spoor?.zet(t);
  };
  return { zet, x0, weg() { spoor?.weg(); } };
}

// Het spoor: een lint langs de weg van het wapen, dat van achteren af verdwijnt.
function maakSpoor(rig, a, van, kleur) {
  const t0 = a.k[0][0], na = a.k.find(([t]) => t > a.raak)?.[0] ?? a.raak, leeft = (a.soort === "steek" ? 0.1 : 0.13) * (kleur ? 1.9 : 1);
  const tijden = Array.from({ length: N }, (_, i) => { const t = t0 + ((na - t0) * i) / (N - 1); return t > a.raak ? t + a.stop : t; });
  const plek = new Float32Array(N * 6), oud = new Float32Array(N * 2).fill(2), rij = [];
  tijden.forEach((t, i) => {
    const [o, p] = meet(rig, a, houdingOp(a, t, van));
    if (a.soort === "steek") { o.copy(p); o.y -= 0.03; p.y += 0.03; }
    o.toArray(plek, i * 6); p.toArray(plek, i * 6 + 3);
    if (i) rij.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  const g = new THREE.BufferGeometry(); g.setIndex(rij);
  g.setAttribute("position", new THREE.BufferAttribute(plek, 3)); g.setAttribute("oud", new THREE.BufferAttribute(oud, 1));
  const m = new THREE.Mesh(g, spoorstof(kleur)); m.frustumCulled = false; m.scale.setScalar(1 / rig.root.scale.y); rig.root.add(m);
  return {
    zet(t) {
      m.position.y = -rig.root.position.y / rig.root.scale.y;
      tijden.forEach((st, i) => { const k = t < st ? 2 : (t - st) / leeft; oud[i * 2] = k * 0.8 + 0.35; oud[i * 2 + 1] = k; });
      g.attributes.oud.needsUpdate = true;
    },
    weg() { m.removeFromParent(); g.dispose(); },
  };
}
