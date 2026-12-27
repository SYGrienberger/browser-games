// Wat voeten met de grond doen (data/lucht.js: BODEM). Wie rent of valt, laat stof opstuiven, in de modder en het water spat
// het, en voetstappen blijven staan tot het gevecht voorbij is. Kom je uit de modder, dan loop je die nog een paar passen mee.
//   B.stof(x, n, kracht, breed)   laat het opstuiven
//   B.sporen.frame()              elk beeld (camera.js): kijkt zelf wie er loopt
import { THREE } from "../../kern/ruimte/bouw.js";
import { effectdoek, tussen } from "../../kern/effectdoek.js";
import { GROND } from "../../kern/podium.js";
import { bijVertrek } from "../../kern/schermen.js";
import { stilBeeld } from "../../ui/telop.js";
import { BODEM, bodemBij } from "../../data/lucht.js";
import { plaatNaam } from "../../data/rondom.js";

const MAX = 260, PAS = 30, REN = 9;                        // stappen die blijven staan; podiumpixels per stap; px per beeld is rennen
const HIEL = [[-0.045, -0.13], [0.045, -0.13], [0.045, -0.06], [-0.045, -0.06]], ZOOL = [[-0.045, -0.03], [0.055, -0.03], [0.06, 0.14], [-0.035, 0.14]];

export function maakSporen(B) {
  const plek = new Float32Array(MAX * 24), kleur = new Float32Array(MAX * 32), rij = [], g = new THREE.BufferGeometry(), rustig = stilBeeld();
  for (let i = 0; i < MAX * 2; i++) rij.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  g.setIndex(rij); g.setAttribute("position", new THREE.BufferAttribute(plek, 3)); g.setAttribute("color", new THREE.BufferAttribute(kleur, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = -1; B.ruimte.vlek.add(m); bijVertrek(() => { m.removeFromParent(); g.dispose(); m.material.dispose(); });
  let nr = 0;
  // waar je op staat: het terrein gaat voor de plaat
  const bodem = (x) => BODEM[B.terrein?.soort(x)] ?? bodemBij(plaatNaam(B.bg.src));

  // een voetstap op x (podiumpixels) en z (meters), met de neus naar dir; groot: 1 voor een mens
  function stap(x, z, dir, groot, [verf, dekking]) {
    const c = new THREE.Color(verf), mx = B.ruimte.meter(x).x, i = nr++ % MAX;
    [...HIEL, ...ZOOL].forEach(([a, b], j) => { plek.set([mx + b * dir * groot, 0.012, z + a * groot], (i * 8 + j) * 3); kleur.set([c.r, c.g, c.b, dekking], (i * 8 + j) * 4); });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  }
  B.stof = (x, n = 8, kracht = 1, breed = 14) => {
    const b = bodem(x), v = 60 * kracht; if (rustig) return;
    const spat = b.nat ? { g: 420, wrijf: 0.5 } : { g: -14, wrijf: 2.6 };
    effectdoek(B).strooi(b.spoor || b.nat ? n : Math.ceil(n / 3), () => ({ x: x + tussen(-breed, breed), y: GROND - 2, vx: tussen(-1, 1) * v, vy: b.nat ? tussen(-2.6, -0.8) * v : tussen(-0.8, -0.1) * v, leef: b.nat ? tussen(0.25, 0.55) : tussen(0.4, 0.95), kleur: b.stof, maat: b.nat ? tussen(3, 6) : tussen(5, 11), grond: b.nat ? 0 : GROND, ...spat }));
  };
  B.sporen = {
    frame() {
      for (const f of B.figs) {
        const s = (f.voet ??= { x: f.x, ver: 0, links: 1, vies: 0, stof: 0, hoog: 0 }), dx = f.x - s.x, los = f.dy > 0.05 || f.val > 0.1; s.x = f.x;
        if (s.hoog > 0.08 && f.dy < 0.03) B.stof(f.x, 6, 0.9);                                      // hij komt neer
        s.hoog = f.dy; if (!dx || los || Math.abs(dx) > 140 || f.elders || (f.grond ?? GROND) !== GROND) continue;
        const b = bodem(f.x), groot = Math.min(2, (f.rig.schaduw ?? 70) / 70), dir = Math.sign(dx);
        s.ver += Math.abs(dx); s.stof += Math.abs(dx) > REN ? Math.abs(dx) : 0;
        if (b === BODEM.modder) s.vies = 7; else if (b === BODEM.water) s.vies = 0;
        if (s.stof > 26) { s.stof = 0; B.stof(f.x - dir * 8, 3, 0.7, 6); }
        if (s.ver < PAS * groot) continue;
        s.ver = 0; s.links = -s.links;
        const inkt = s.vies > 0 && b !== BODEM.modder ? ["#3a2414", 0.1 + s.vies-- * 0.06] : b.spoor;
        if (inkt) stap(f.x, (f.z ?? 0) + s.links * 0.13 * groot, dir, groot * 1.35, inkt); if (b.nat) B.stof(f.x, 3, 0.6, 5);
      }
    },
  };
}
