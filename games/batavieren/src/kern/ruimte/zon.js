// Het licht van de platen (data/licht.js): hoe het op de figuren schijnt, en de slagschaduw die ze op de grond werpen.
// Elke wand rondom heeft zijn eigen zon en lampjes, precies waar ze geschilderd zijn (dus gespiegeld als de plaat dat is).
// Het licht van de wand waar je naar kijkt doet mee; draait de camera door, dan schuift het naar dat van de volgende.
import * as THREE from "three";
import { rondom, KIM } from "../../data/rondom.js";
import { lichtBij } from "../../data/licht.js";
import { PX_PER_M } from "../../spel/pixel.js";
import { GRAAD } from "./lens.js";

const { sin, cos, max, min, hypot } = Math, klem = (v, a, b) => max(a, min(b, v));
const VER = [4.2, 6.4], LUCHT = 0.12;                     // zo ver van het midden hangt een lamp: dichterbij dan de wand, anders haalt zijn licht niemand.
                                                          // Aan de korte kanten verder weg: daar staan de vechters zelf al
const TINTEN = ["warm", "koel", "rand", "slag"];

// de richting naar de zon: 0 graden is recht vooruit, de voorste plaat in
const naarZon = (opzij, hoog) => [sin(opzij * GRAAD) * cos(hoog * GRAAD), sin(hoog * GRAAD), -cos(opzij * GRAAD) * cos(hoog * GRAAD)];
const kleurVan = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// een beetje flakkeren; de maan niet
const flakker = (q, nu) => (q.lucht ? q.s : q.s * (0.92 + 0.08 * sin(nu / 90 + q.i * 2) * sin(nu / 230 + q.i)));

// De vier wanden met hun licht. null: van een van de platen weten we het niet, dan het gewone licht.
export function lichtRondom(url) {
  const W = rondom(url).map(({ naam, kim, spiegel }, w) => {
    const l = lichtBij(naam); if (!l) return null;
    const lampen = l.lampen.map(([x, y, kleur, s], i) => {
      const r = VER[w % 2], a = (w * 90 + ((spiegel ? 1 - x : x) - 0.5) * 90) * GRAAD;
      return { x: sin(a) * r, y: max(0.35, (kim - y) * 0.88 * r), z: -cos(a) * r, r, k: kleurVan(kleur), s, i: w * 4 + i, lucht: y <= LUCHT };
    });
    return { ...l, zon: naarZon(w * 90 + (spiegel ? -1 : 1) * l.zon[0], l.zon[1]), lampen };
  });
  return W.every(Boolean) ? W : null;
}

// Het licht van nu, bij deze stand van de camera: { zon, dag (0..1: hoeveel de zon telt), lampen, warm, koel, kleur, rand, slag }.
export function lichtNu(W, hoek, nu) {
  const a = ((-hoek / 90) % 4 + 4) % 4, i = Math.floor(a), t = klem((a - i - 0.3) / 0.4, 0, 1), v = t * t * (3 - 2 * t);
  const A = W[i % 4], B = W[(i + 1) % 4], mix = (p, q) => p + (q - p) * v, uit = { kleur: mix(A.kleur, B.kleur), dag: mix(A.donker ? 0 : 1, B.donker ? 0 : 1), zon: A.zon.map((p, j) => mix(p, B.zon[j])) };
  for (const naam of TINTEN) uit[naam] = A[naam].map((p, j) => mix(p, B[naam][j]));
  uit.lampen = [[A, 1 - v], [B, v]].flatMap(([w, deel]) => (deel > 0.02 ? w.lampen.map((q) => ({ ...q, s: flakker(q, nu) * deel })) : [])).sort((p, q) => q.s - p.s).slice(0, 4);
  return uit;
}

// Voor zetLicht (spel/pixel.js), vanuit de camera gezien. Een deel komt altijd van voren, anders zie je met de zon achter
// hem niets meer van een gezicht. sterk: hoe licht het nu is; bij(q): waar een lamp voor de camera is en waar in beeld.
function voorFiguren(N, hoek, sterk, bij) {
  const h = hoek * GRAAD, x = N.zon[0] * cos(h) - N.zon[2] * sin(h), voor = N.zon[0] * sin(h) + N.zon[2] * cos(h), s = min(1, sterk);
  const tegen = klem(0.55 - voor, 0, 1), [r, g, b, a] = N.rand;      // randlicht zie je vooral met de zon achter hem
  return {
    van: [x * 1.1, 0.62, 0.6 + max(0, voor) * 0.3], koel: N.koel, warm: N.warm, kleur: N.kleur, rand: [r, g, b, a * tegen * s], zij: [klem(x * 2.4, -1, 1), 0.6],
    lamprand: s, lampen: N.lampen.map((q) => ({ k: q.k.map((v) => v * q.s * 2), ...bij(q) })),
  };
}
const plek = new THREE.Vector3();
export const lichtVan = (N, L, sterk, cam) => voorFiguren(N, L.hoek, sterk, (q) => ({ p: plek.set(q.x, q.y, q.z).applyMatrix4(cam.matrixWorldInverse).toArray(), x: [L.punt(q.x, q.y, q.z).x / L.breed, L.breed / PX_PER_M] }));

// Hetzelfde licht op een plat podium, voor een figuur op x (podiumpixels) in een doek van breed pixels.
export function lichtPlat(naam, x, breed, nu) {
  const l = lichtBij(naam); if (!l) return null;
  const lampen = l.lampen.map(([lx, y, kleur, s], i) => { const lucht = y <= LUCHT; return { dx: (lx * 640 - x) / PX_PER_M, y: ((KIM[naam] - y) * 360) / PX_PER_M, k: kleurVan(kleur), s: flakker({ s, i, lucht }, nu) }; });
  return voorFiguren({ ...l, zon: naarZon(...l.zon), lampen }, 0, 1, (q) => ({ p: [q.dx, q.y - 1, -6.5], x: [0.5 + (q.dx * PX_PER_M) / breed, breed / PX_PER_M] }));
}

// Welke schaduwen iets op (x, z) krijgt: van de zon, en in het donker van de sterkste lamp en de tweede als die in de
// buurt komt. Hoogstens zoveel → [{ heen: meters opzij per meter hoogte, kracht }]
export function schaduwenVan(N, x, z, hoogstens = 2) {
  const [zx, zy, zz] = N.zon, S = N.dag > 0.05 ? [{ heen: [-zx / zy, -zz / zy], kracht: N.dag }] : [];
  if (N.dag < 0.95) {
    const lampen = N.lampen.map((q) => { const vx = x - q.x, vz = z - q.z, d = max(0.01, hypot(vx, vz)), f = klem(d / max(1, q.y * 1.7), 0.5, 1.1); return { heen: [(vx / d) * f, (vz / d) * f], kracht: q.s / (1 + (d * d) / 9) }; });
    const m = max(0.001, ...lampen.map((s) => s.kracht)); for (const s of lampen) S.push({ ...s, kracht: (s.kracht / m) * (1 - N.dag) });
  }
  return S.sort((p, q) => q.kracht - p.kracht).filter((s, i) => !i || s.kracht > 0.4).slice(0, hoogstens);
}

const HEEL = "void main(){ gl_Position = vec4(position.xy, 0., 1.); }";
// stof: tekent een model plat op de grond, van het licht af; scene: legt al die schaduwen samen in één keer over het beeld,
// zodat ze niet dubbel zo donker worden waar ze elkaar raken.
export function maakSlagschaduw(doel, maat) {
  const heen = { value: new THREE.Vector2() }, straal = { value: 99 }, kracht = { value: 1 }, kleur = { value: new THREE.Vector4() };
  const stof = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, uniforms: { heen, straal, kracht, id: { value: 0 } },   // id: nummerDeel schrijft het
    vertexShader: "uniform vec2 heen; varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; float h = max(w.y, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(w.x + heen.x * h, 0., w.z + heen.y * h, 1.); w.xz += heen * h; }",
    fragmentShader: "uniform float straal, kracht; varying vec3 w; void main(){ if (w.y < -.02 || length(w.xz) > straal) discard; gl_FragColor = vec4(kracht); }",
  });
  stof.userData.nr = 0;
  const leg = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { beeld: { value: doel.texture }, maat, kleur }, vertexShader: HEEL,
    fragmentShader: "uniform sampler2D beeld; uniform vec2 maat; uniform vec4 kleur; void main(){ float a = texture2D(beeld, gl_FragCoord.xy / maat).a; if (a < .01) discard; gl_FragColor = vec4(kleur.rgb, kleur.a * a); }",
  });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), leg), scene = new THREE.Scene(); vlak.frustumCulled = false; scene.add(vlak);
  return {
    stof, scene, werp(s) { heen.value.set(...s.heen); kracht.value = s.kracht; },
    zet(N, ver, sterk) { const [r, g, b, a] = N.slag; straal.value = ver; kleur.value.set(r, g, b, a * min(1, sterk)); },
  };
}

// De gloed van vuur en lampen op de grond: ringen in een pixelpatroon, die met de vlam mee flakkeren.
export function maakGloed() {
  const scene = new THREE.Scene(), vorm = new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), straal = { value: 99 };
  const vlekken = [0, 1, 2, 3].map(() => {
    const m = new THREE.Mesh(vorm, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { kleur: { value: new THREE.Vector4() }, straal },
      vertexShader: "varying vec2 u, w; void main(){ u = position.xz; vec4 p = modelMatrix * vec4(position, 1.); w = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }",
      fragmentShader: "uniform vec4 kleur; uniform float straal; varying vec2 u, w; void main(){ if (length(w) > straal) discard; vec2 q = mod(floor(gl_FragCoord.xy), 2.); float r = q.x == q.y ? q.x * .5 : .75 - q.x * .5; float t = floor((1. - length(u)) * 4. + r) / 4.; if (t <= 0.) discard; gl_FragColor = vec4(kleur.rgb, kleur.a * t); }",
    }));
    m.frustumCulled = false; scene.add(m); return m;
  });
  return {
    scene,
    zet(N, ver, sterk) {
      straal.value = ver; const vuur = N.lampen.filter((q) => !q.lucht);
      vlekken.forEach((m, i) => { const q = vuur[i]; if (!(m.visible = !!q)) return; const k = (ver * 0.8) / q.r, r = 1.8 + min(2.5, q.s) * 0.7; m.position.set(q.x * k, 0, q.z * k); m.scale.set(r, 1, r); m.material.uniforms.kleur.value.set(...q.k, min(0.3, 0.13 * q.s) * (1 - N.dag * 0.6) * min(1, sterk)); });
      return vuur.length > 0;
    },
  };
}
