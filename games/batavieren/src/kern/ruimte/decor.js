// Het decor van de 3D-ruimte: een ronde wand van vier platen (data/rondom.js) om een vloer heen. Getekend op dubbele
// fijnheid, net zo scherp als de losse plaat, en alleen opnieuw als de camera beweegt of het licht verandert.
//
// De vloer is de grond van de voorste plaat, van bovenaf teruggerekend: recht van voren ziet het er dus uit als de
// plaat zelf. Waar twee platen of wand en vloer elkaar raken, lopen ze in een pixelpatroon in elkaar over.
import * as THREE from "three";
import { rondom, plaatNaam, KIM, VLOER } from "../../data/rondom.js";
import { straling } from "./bloom.js";
import { KLEURING, KLEURING_GLSL } from "../../spel/kleuring.js";
import { PLAS_GLSL } from "./plas.js";
import { AFSTAND, BRAND, DICHTBIJ, VER, GRAAD, SCHUIN, HOOG, VOET_Y } from "./lens.js";

export const STRAAL = 7.5;                                // van de wand, in een gewone arena
export const straalVan = (B) => (STRAAL * (B.ruim ?? B.BREED)) / 640;
const FIJN = 2, TEGEL = 3.2, HALF = 2.4;                  // TEGEL × 2·HALF meter: het stuk grond dat zich (gespiegeld) herhaalt
const HOOGTE = 16;

const VERTEX = "uniform float groei; varying vec3 w; void main(){ w = position * groei; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }";
const FRAG = `
  ${KLEURING_GLSL} ${PLAS_GLSL}
  uniform sampler2D vel, grond; uniform float nat; uniform vec4 kim, spiegel; uniform float straal, licht, vloer; uniform vec3 tint; uniform vec4 sluier; uniform vec2 juich; varying vec3 w;
  float ruis(){ vec2 q = mod(floor(gl_FragCoord.xy / 2.), 4.); vec2 h = floor(q / 2.), l = mod(q, 2.); float a = l.x < l.y ? 3. : l.x > l.y ? 2. : l.x + l.y > 1. ? 1. : 0., b = h.x < h.y ? 3. : h.x > h.y ? 2. : h.x + h.y > 1. ? 1. : 0.; return (a * 4. + b + .5) / 16.; }
  float heen(float v){ v = mod(v, 2.); return v > 1. ? 2. - v : v; }
  // plaat i op u (0..1 over een kwart rond) en h: hoeveel plaathoogtes boven de kim
  vec3 plaat(int i, float u, float h){
    float k = i == 0 ? kim.x : i == 1 ? kim.y : i == 2 ? kim.z : kim.w, s = i == 0 ? spiegel.x : i == 1 ? spiegel.y : i == 2 ? spiegel.z : spiegel.w;
    float a = k * .62; if (h > a) h = a + (k - a) * (1. - exp((a - h) / (k - a)));      // hoger dan de plaat: de lucht rekt uit
    // het geschilderde publiek springt: elk smal strookje van de tribune in zijn eigen maat
    float y = k - h; if (juich.x > 0. && y > .235 && y < .485) { float c = floor(u * 58.) + floor(y * 13.) * 7.; y += abs(sin(juich.y * 7. + c * 2.4)) * .009 * juich.x * smoothstep(.235, .26, y) * smoothstep(.485, .46, y); }
    vec2 q = vec2(heen(s > .5 ? 1. - u : u), 1. - heen(y));
    return texture2D(vel, (clamp(q, vec2(.0004, .0007), vec2(.9996, .9993)) + vec2(i == 1 || i == 3 ? 1. : 0., i < 2 ? 1. : 0.)) * .5).rgb;
  }
  void main(){
    float a = atan(w.x, -w.z) / 1.5707963 + .5, r = length(w.xz), hoog = straal * 1.5707963 * .5625, rs = ruis(); if (a < 0.) a += 4.;
    int i = int(mod(floor(a), 4.)); float u = fract(a), naad = .022; int buur = i; float bu = u;
    if (u < naad) { buur = i == 0 ? 3 : i - 1; bu = 1. + u; } else if (u > 1. - naad) { buur = i == 3 ? 0 : i + 1; bu = u - 1.; }
    if (buur != i && rs < .5 - .5 * min(u, 1. - u) / naad) { i = buur; u = bu; }
    vec3 c;
    if (vloer < .5) c = plaat(i, u, w.y / hoog);
    else {
      vec2 g = vec2(heen((w.x + ${HALF.toFixed(2)}) / ${(HALF * 2).toFixed(2)}), heen(-w.z / ${TEGEL.toFixed(2)}));
      c = texture2D(grond, g).rgb;
      float rand = (straal - r) / straal; if (rand < .2 * (1. - rs)) c = plaat(i, u, -rand * .16);
      float diep = plas(w.xz, nat) - max(0., .2 - rand);
      if (diep > 0.) {                                   // een plas: wat je ziet als je blik op het water terugkaatst en de wand raakt
        vec3 k = normalize(w - cameraPosition); float b = dot(w.xz, k.xz), q = dot(k.xz, k.xz), t = (-b + sqrt(max(0., b * b - q * (r * r - straal * straal)))) / q;
        vec2 z = w.xz + k.xz * t; float a2 = atan(z.x, -z.y) / 1.5707963 + .5; if (a2 < 0.) a2 += 4.; float rimpel = sin(w.z * 21. + w.x * 3.) * .004;
        vec3 s = plaat(int(mod(floor(a2), 4.)), fract(a2), -k.y * t / hoog + rimpel);
        c = diep < .012 ? c * .5 : mix(c * .5, s, .62);
      } else if (diep > -.04 && nat > 0.) c *= .78;       // natte rand
    }
    gl_FragColor = vec4(kleuring(mix(c * tint * licht, sluier.rgb, sluier.a)), 1.);
  }`;

const laders = new Map();
const plaatjes = (url) => {
  if (!laders.has(url)) laders.set(url, new Promise((klaar) => { const i = new Image(); i.onload = () => klaar(i); i.onerror = () => klaar(null); i.src = url; }));
  return laders.get(url);
};
const textuur = (bron) => Object.assign(new THREE.Texture(bron), { minFilter: THREE.LinearFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, needsUpdate: true });

// Alle vier de platen op één vel (2 bij 2), met hun gloed er al in (bloom.js): zo hoeft elke pixel maar op één plek te kijken.
function velVan(W, beelden, bloom) {
  const c = document.createElement("canvas"), b = 1280, h = 720, gloed = new Map(); c.width = b * 2; c.height = h * 2;
  const x = c.getContext("2d"), plek = (i) => [(i % 2) * b, i < 2 ? 0 : h, b, h]; x.imageSmoothingEnabled = false;
  W.forEach((w, i) => x.drawImage(beelden[i] ?? beelden[0], ...plek(i)));
  if (!bloom) return c;
  x.globalCompositeOperation = "screen"; x.imageSmoothingEnabled = true;
  W.forEach((w, i) => { const e = beelden[i] ? i : 0, k = beelden[e]; if (!gloed.has(k)) gloed.set(k, straling(k, W[e].naam)); x.drawImage(gloed.get(k), ...plek(i)); });
  return c;
}

// De grond van de plaat van bovenaf: voor elk stukje vloer het punt waar de gewone camera het op de plaat zou zien.
function vloerVan(plaat, naam) {
  const b = 256, h = 160, uit = document.createElement("canvas"), bron = document.createElement("canvas"); uit.width = b; uit.height = h; bron.width = 1280; bron.height = 720;
  const x = uit.getContext("2d"), y = bron.getContext("2d", { willReadFrequently: true }); y.drawImage(plaat, 0, 0, 1280, 720);
  const van = y.getImageData(0, 0, 1280, 720).data, naar = x.createImageData(b, h), sv = Math.sin(SCHUIN * GRAAD), cv = Math.cos(SCHUIN * GRAAD);
  const laag = Math.min(VOET_Y / HOOG, VLOER[naam] ?? 0.88), kim = KIM[naam] ?? 0.63, zak = (z) => (z * sv) / (AFSTAND + z * cv), heel = zak(STRAAL);
  for (let j = 0; j < h; j++) {
    const z = ((j + 0.5) / h) * TEGEL, rij = Math.round((laag - (zak(z) / heel) * (laag - kim)) * 720), k = (BRAND / (AFSTAND + z * cv)) * 2;
    for (let i = 0; i < b; i++) { const p = (rij * 1280 + Math.round(640 + (((i + 0.5) / b) * 2 - 1) * HALF * k)) * 4, q = ((h - 1 - j) * b + i) * 4; naar.data.set([van[p], van[p + 1], van[p + 2], 255], q); }
  }
  x.putImageData(naar, 0, 0);
  return uit;
}

let D = null;                                             // één tekenaar voor alle gevechten: browsers geven er maar een paar
function tekenaar() {
  const canvas = document.createElement("canvas"); canvas.className = "decor";
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true }); R.setPixelRatio(1);
  const leeg = textuur(Object.assign(document.createElement("canvas"), { width: 2, height: 2 })), cam = new THREE.PerspectiveCamera(30, 1, DICHTBIJ, VER), scene = new THREE.Scene();
  const gedeeld = { ...KLEURING, nat: { value: 0 }, vel: { value: leeg }, grond: { value: leeg }, kim: { value: new THREE.Vector4() }, spiegel: { value: new THREE.Vector4() }, straal: { value: STRAAL }, groei: { value: 1 }, licht: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, sluier: { value: new THREE.Vector4() }, juich: { value: new THREE.Vector2() } };
  const verf = (vloer, side) => new THREE.ShaderMaterial({ side, vertexShader: VERTEX, fragmentShader: FRAG, uniforms: { ...gedeeld, vloer: { value: vloer } } });
  const wand = new THREE.Mesh(new THREE.BufferGeometry(), verf(0, THREE.BackSide)), vloer = new THREE.Mesh(new THREE.BufferGeometry(), verf(1, THREE.DoubleSide));
  wand.frustumCulled = vloer.frustumCulled = false; scene.add(wand, vloer);
  return { canvas, R, cam, scene, gedeeld, wand, vloer, leeg };
}

export function maakDecor(straal = STRAAL) {
  D ??= tekenaar();
  const { canvas, R, cam, scene, gedeeld: G, wand, vloer } = D;
  let vorig = "", beurt = 0, maakVel = null, gebloemd = null; const licht = { sterk: 1, tint: [1, 1, 1], sluier: [0, 0, 0, 0], juich: 0, bloom: 0, nat: 0 };      // sluier: een kleur over alles, en hoe dicht; juich: hoe hard de tribunes springen
  G.straal.value = straal; wand.geometry.dispose(); vloer.geometry.dispose();
  wand.geometry = new THREE.CylinderGeometry(straal, straal, HOOGTE, 96, 1, true).translate(0, HOOGTE / 2, 0);
  vloer.geometry = new THREE.CircleGeometry(straal * 1.002, 96).rotateX(-Math.PI / 2);
  const hang = (naam, bron) => { if (G[naam].value !== D.leeg) G[naam].value.dispose(); G[naam].value = textuur(bron); };
  return {
    canvas, licht,
    // een andere plek: de platen laden en omhangen (klaar als ze er allemaal zijn)
    async zet(url) {
      const mijn = ++beurt, W = rondom(url), beelden = await Promise.all(W.map((w) => plaatjes(w.url)));
      if (mijn !== beurt || !beelden[0]) return;
      W.forEach((w, i) => { const er = !!beelden[i]; G.kim.value.setComponent(i, er ? w.kim : W[0].kim); G.spiegel.value.setComponent(i, er && !w.spiegel ? 0 : 1); });
      hang("grond", vloerVan(beelden[0], plaatNaam(url)));
      maakVel = (bloom) => hang("vel", velVan(W, beelden, bloom)); gebloemd = null;
      vorig = "";
    },
    teken(L) {
      const nu = [L.breed, L.hoek.toFixed(2), L.hoog.toFixed(2), L.ver.toFixed(3), L.voet.toFixed(1), L.tx.toFixed(3), L.tz.toFixed(3), L.schuif.toFixed(1), licht.sterk.toFixed(2), [...licht.tint, ...licht.sluier, licht.bloom, licht.nat, ...KLEURING.diep.value.toArray(), ...KLEURING.hoog.value.toArray(), ...KLEURING.graad.value.toArray()].map((v) => v.toFixed(2)), licht.juich > 0.01 ? performance.now() : 0].join();
      if (nu === vorig) return; vorig = nu;
      if (maakVel && gebloemd !== licht.bloom) { gebloemd = licht.bloom; maakVel(gebloemd); }
      const b = L.breed * FIJN, h = HOOG * FIJN; if (canvas.width !== b || canvas.height !== h) R.setSize(b, h, false);
      // kijkt de camera van ver (een groot monster), dan groeit de wand mee: anders kijk je er aan de zijkant langs
      const half = L.breed / 2 + Math.abs(L.schuif), groei = Math.max(1, (1.04 * (L.ver * (half / Math.hypot(half, BRAND)) + Math.hypot(L.tx, L.tz))) / straal);
      G.groei.value = groei; G.straal.value = straal * groei; G.licht.value = licht.sterk; G.nat.value = licht.nat; G.tint.value.set(...licht.tint); G.sluier.value.set(...licht.sluier); G.juich.value.set(licht.juich > 0.01 ? licht.juich : 0, performance.now() / 1000); L.zet(cam); R.render(scene, cam);
    },
  };
}
