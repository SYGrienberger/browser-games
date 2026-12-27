// Het pixelwerk van de 3D-figuren: de materialen en de renderer. Een model (figuur.js, modellen.js)
// wordt klein getekend, met per kleur een paar vaste tinten, en krijgt daarna in een tweede stap een
// omtrek in een donkere tint van zijn eigen kleur, binnenlijnen en slagschaduwtjes.
//
// Daarvoor heeft elk onderdeel een nummer nodig (nummerDeel): dat reist mee in het alfakanaal. Een
// mesh zonder nummer is onzichtbaar.
import * as THREE from "three";

const TINTEN = [0.5, 0.74, 1, 1.14];                    // helderheid per band, van schaduw naar licht
const GRENZEN = [0.36, 0.58, 0.9];                      // waar de banden wisselen (0 = van het licht af, 1 = erheen)
const D = Math.PI / 180;
export const PX_PER_M = 200 / 2.3;                    // podiumpixels per meter
export const ONDER = { value: -1e3 };                          // lager dan dit (meters) tekent hij niet: onder de grond
export const FLITS = { value: 0 }, DONKER = { value: 1 };   // voor wat er nu getekend wordt: wit (geraakt), en hoe helder

// De tijd in seconden, voor de glans van episch en legendarisch spul (metGlans). 0 = er loopt geen streep licht overheen.
export const TIJD = { value: 0 };
const stil = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const zetTijd = () => { TIJD.value = stil ? 0 : (performance.now() / 1000) % 600; };

// Het licht, gedeeld door alles wat getekend wordt. van: waar het vandaan komt, vanuit de camera gezien; koel en warm: de
// tint van schaduw en licht; kleur: hoe fel de kleuren zijn; rand: het randlicht (kleur en sterkte) en zij de kant ervan.
const GEWOON = { van: [-0.2, 0.7, 0.75], koel: [0.86, 0.9, 1.22], warm: [1.04, 1.01, 0.92], kleur: 1, rand: [0, 0, 0, 0], lamprand: 1, zij: [1, 1], lampen: [] };
const LICHT = { van: { value: new THREE.Vector3() }, koel: { value: new THREE.Vector3() }, warm: { value: new THREE.Vector3() }, kleurig: { value: 1 }, rand: { value: new THREE.Vector4() }, zij: { value: new THREE.Vector2() }, lampx: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) }, lamprand: { value: 1 }, lampp: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, lampk: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, lampn: { value: 0 } };
// Wie het licht verandert, zet het na het tekenen terug: zetLicht()
export function zetLicht(l = {}) {
  const { van, koel, warm, kleur, rand, lamprand, zij, lampen } = { ...GEWOON, ...l };
  LICHT.van.value.set(...van).normalize(); LICHT.koel.value.set(...koel); LICHT.warm.value.set(...warm); LICHT.kleurig.value = kleur; LICHT.rand.value.set(...rand); LICHT.zij.value.set(...zij);
  LICHT.lamprand.value = lamprand; LICHT.lampn.value = lampen.length; lampen.forEach((q, i) => { LICHT.lampp.value[i].set(...q.p); LICHT.lampk.value[i].set(...q.k); LICHT.lampx.value[i].set(...q.x); });
}
zetLicht();
export const RANDLICHT = { rand: LICHT.rand, zij: LICHT.zij, lampx: LICHT.lampx, lampk: LICHT.lampk, lampn: LICHT.lampn, lamprand: LICHT.lamprand };   // voor een nabewerking

// ------------------------------------------------------------------ materialen

const kleurVan = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
const getal = (v) => v.toFixed(3);

const VERTEX = "varying vec3 n, plek; varying vec2 u; varying float hoog; void main(){ plek = (modelViewMatrix * vec4(position, 1.)).xyz; hoog = (modelMatrix * vec4(position, 1.)).y; n = normalize(normalMatrix * normal); u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
// schaduw wordt koeler, licht warmer
const TINT = `
  uniform vec3 kleur, van, koel, warm, glans; uniform float glanst, tijd, heeft, id, onder, flits, helder, kleurig; uniform vec2 herhaal; uniform sampler2D map; uniform vec3 lampp[4], lampk[4]; uniform int lampn; varying vec3 n, plek; varying vec2 u; varying float hoog;
  void main(){
    if (hoog < onder) discard;
    vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.);
    vec3 c = kleur; if (heeft > .5) c *= texture2D(map, u * herhaal).rgb;
    float v = dot(N, van) * .5 + .5;
    float t = v < ${getal(GRENZEN[0])} ? ${getal(TINTEN[0])} : v < ${getal(GRENZEN[1])} ? ${getal(TINTEN[1])} : v < ${getal(GRENZEN[2])} ? ${getal(TINTEN[2])} : ${getal(TINTEN[3])};
    vec3 k = t < 1. ? mix(vec3(1.), koel, 1. - t) : warm;
    c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, kleurig);
    vec3 bij = vec3(0.);                                 // de lampjes van de plaat: elk zijn eigen kleur, op de kant die ernaartoe staat
    for (int i = 0; i < 4; i++) { if (i >= lampn) break; vec3 L = lampp[i] - plek; float a = length(L), d = dot(N, L / a) * .5 + .5; bij += lampk[i] * (d > .74 ? 1. : d > .56 ? .55 : d > .4 ? .2 : .07) / (1. + floor(max(a * a, 8.)) / 9.); }
    bij /= max(1., max(bij.r, max(bij.g, bij.b)) / .95);      // vlak bij een lamp blijft hij zijn eigen kleur houden
    c = min(c * t * k + (c * .8 + .12) * bij, 1.) * helder;
    if (glanst > .5) {                                   // zeldzaam spul gloeit zacht in zijn kleur, en af en toe loopt er een streep licht overheen
      float r = N.z < .55 ? .34 : .14, s = fract(hoog * .45 + plek.x * .25 - tijd * .32); r += tijd > 0. ? .08 * sin(tijd * 2.4) : 0.; if (tijd > 0. && s > .93) r = .75;
      c = mix(c, glans, r);
    }
    gl_FragColor = vec4(mix(c, vec3(1.), flits), id);
  }`;

const mats = new Map();
export function mat(color, map, side, glans = null) {
  const key = color + (map ? map.uuid : "") + (side ?? "") + (glans ?? "");
  if (!mats.has(key)) {
    const m = new THREE.ShaderMaterial({
      side: side ?? THREE.FrontSide, blending: THREE.NoBlending, vertexShader: VERTEX, fragmentShader: TINT,
      uniforms: { kleur: { value: kleurVan(color) }, glans: { value: kleurVan(glans ?? "#ffffff") }, glanst: { value: glans ? 1 : 0 }, tijd: TIJD, map: { value: map ?? null }, heeft: { value: map ? 1 : 0 }, herhaal: { value: map ? map.repeat : new THREE.Vector2(1, 1) }, id: { value: 0 }, onder: ONDER, flits: FLITS, helder: DONKER, van: LICHT.van, koel: LICHT.koel, warm: LICHT.warm, kleurig: LICHT.kleurig, lampp: LICHT.lampp, lampk: LICHT.lampk, lampn: LICHT.lampn },
    });
    m.userData = { kleur: color, map: map ?? null, nr: mats.size % 24 };
    mats.set(key, m);
  }
  return mats.get(key);
}

// Dezelfde stof, met een glans in deze kleur.
export const metGlans = (m, glans) => mat(m.userData.kleur, m.userData.map, m.side, glans);

// Geeft alles in g het nummer van een lichaamsdeel (1 t/m 9). Samen met de stof bepaalt dat waar een
// binnenlijn komt. Roep eerst het grote deel aan en daarna wat eraan vastzit: het laatste nummer telt.
export const nummerDeel = (g, deel) => g.traverse((o) => {
  if (o.isMesh) o.onBeforeRender = (r, s, c, geo, m) => { m.uniforms.id.value = (deel * 25 + m.userData.nr) / 255; m.uniformsNeedUpdate = true; };
});

// Licht zonder tinten, omtrek of lijnen (het spoor van een wapen). Het attribuut oud (0..1) laat pixels
// in een vast patroon wegvallen: doorzichtig, zoals in echte pixel art.
export const gloed = (kleur) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, blending: THREE.NoBlending, uniforms: { kleur: { value: kleurVan(kleur) } },
  vertexShader: "attribute float oud; varying float o; void main(){ o = oud; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "uniform vec3 kleur; varying float o; void main(){ vec2 p = mod(floor(gl_FragCoord.xy), 2.); float d = p.x + p.y * 2.; d = d < .5 ? .2 : d < 1.5 ? .7 : d < 2.5 ? .95 : .45; if (o > d) discard; gl_FragColor = vec4(kleur, 254. / 255.); }",
});

// ------------------------------------------------------------------ renderer

// Z: hoe je uit de diepte (d) meters haalt. gat: wat er buiten de figuren komt. zicht < 1: pixels vallen in een vast
// patroon weg, zodat je erdoorheen kijkt.
export const nabewerking = (Z = "d * 19.9", gat = "gl_FragColor = vec4(0.)") => `
  uniform sampler2D beeld, diepte; uniform vec2 maat, zij; uniform float flits, zicht; uniform vec4 rand; uniform vec2 lampx[4]; uniform vec3 lampk[4]; uniform int lampn; uniform float lamprand;
  // het randlicht van de lampjes die aan deze kant (1 rechts, -1 links) in beeld staan; lampx: [waar in beeld (deel van de breedte), hoeveel meter dat hele beeld is]
  vec4 lamp(float kant){
    vec3 som = vec3(0.); for (int i = 0; i < 4; i++) { if (i >= lampn) break; float d = (lampx[i].x - gl_FragCoord.x / maat.x) * lampx[i].y; som += lampk[i] * smoothstep(-.15, .5, d * kant) / (1. + d * d / 9.); }
    float m = max(max(som.r, som.g), max(som.b, .001)); return vec4(som / m, min(1., m * .9) * lamprand);
  }
  vec4 K(vec2 o){ return texture2D(beeld, (gl_FragCoord.xy + o) / maat); }
  float Z(vec2 o){ float d = texture2D(diepte, (gl_FragCoord.xy + o) / maat).r; return ${Z}; }   // in meters
  void main(){
    vec2 h = mod(gl_FragCoord.xy, 2.); if (zicht < (h.x < 1. ? (h.y < 1. ? .2 : .7) : h.y < 1. ? .95 : .45)) { ${gat}; return; }
    vec4 c = K(vec2(0.)); float z = Z(vec2(0.));
    vec2 b[4]; b[0] = vec2(0., 1.); b[1] = vec2(-1., 0.); b[2] = vec2(1., 0.); b[3] = vec2(0., -1.);
    if (c.a < .01) {                                     // buiten het figuur: omtrek
      for (int i = 0; i < 4; i++) { vec4 n = K(b[i]); if (n.a > .01 && n.a < .994) {
        vec3 om = n.rgb * vec3(.34, .3, .42); if (i == (zij.x > 0. ? 1 : 2)) om = mix(om, rand.rgb * vec3(.6, .4, .3), rand.a * abs(zij.x) * .7);   // naar de zon toe is hij lichter
        if (lampn > 0 && (i == 1 || i == 2)) { vec4 q = lamp(i == 1 ? 1. : -1.); om = mix(om, q.rgb * vec3(.6, .5, .5), q.a * .7); }
        gl_FragColor = vec4(mix(om, vec3(1.), flits), 1.); return;
      } }
      ${gat}; return;
    }
    if (c.a > .994) { gl_FragColor = vec4(c.rgb, 1.); return; }                         // gloed
    float id = floor(c.a * 255. + .5), deel = floor(id / 25.); vec3 uit = c.rgb; bool lijn = false;
    for (int i = 0; i < 4; i++) {                        // binnenlijn: een buur zit ervoor
      vec4 n = K(b[i]); if (n.a < .01 || n.a > .994) continue;
      float ni = floor(n.a * 255. + .5);
      if (z - Z(b[i]) > (floor(ni / 25.) != deel ? .035 : ni != id ? .03 : .12)) lijn = true;
    }
    if (lijn) uit *= vec3(.46, .42, .56);
    else for (int i = 1; i < 4; i++) {                   // slagschaduw van wat erboven hangt
      vec2 o = vec2(-.5, 1.) * float(i); float dz = z - Z(o);
      float na = K(o).a; if (na > .01 && na < .994 && dz > .045 && dz < .6) { uit *= vec3(.68, .68, .8); break; }
    }
    if (rand.a > 0. && !lijn) {                          // randlicht: aan de kant van de zon zit niets, of iets ver erachter
      float m = 0.; vec2 s = vec2(sign(zij.x), 1.);
      for (int i = 2; i > 0; i--) {                      // twee pixels breed, de binnenste half zo sterk
        vec2 o = vec2(s.x * float(i), 0.), h = vec2(0., float(i)); float k = i == 1 ? 1. : .4;
        if (K(o).a < .01 || Z(o) - z > .4) m = max(m, k * abs(zij.x)); if (K(h).a < .01 || Z(h) - z > .4) m = max(m, k * zij.y);
      }
      uit = mix(uit, rand.rgb * (.8 + .2 * uit), rand.a * m);
    }
    if (lampn > 0 && !lijn) for (int j = 0; j < 2; j++) {
      float k = j == 0 ? 1. : -1., w = 0.; for (int i = 2; i > 0; i--) { vec2 o = vec2(k * float(i), 0.); if (K(o).a < .01 || Z(o) - z > .4) w = i == 1 ? 1. : .45; }
      if (w > 0.) { vec4 q = lamp(k); uit = mix(uit, q.rgb * (.85 + .15 * uit), q.a * w); }
    }
    gl_FragColor = vec4(mix(uit, vec3(1.), flits), 1.);
  }`;

// px × pw: hoogte en breedte in pixels; H: hoeveel meter dat hoog is; cy: hoogte van het midden;
// onder: wat lager zit (meters) blijft weg, voor wie in de grond wegzakt.
export function makeRenderer(px = 200, pw = px, H = 2.5, cy = 1.08, onder = -1e3) {
  const glCanvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(pw, px, false); renderer.setClearColor(0x000000, 0);
  const doel = new THREE.WebGLRenderTarget(pw, px, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(pw, px, THREE.UnsignedIntType) });
  const HW = (H * pw) / px, scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-HW / 2, HW / 2, H / 2, -H / 2, 0.1, 20);
  cam.position.set(0, cy + 0.6, 5); cam.lookAt(0, cy, 0);
  const na = new THREE.ShaderMaterial({
    blending: THREE.NoBlending, depthTest: false, fragmentShader: nabewerking(), vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
    uniforms: { beeld: { value: doel.texture }, diepte: { value: doel.depthTexture }, maat: { value: new THREE.Vector2(pw, px) }, flits: { value: 0 }, zicht: { value: 1 }, ...RANDLICHT },
  });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), na), tweede = new THREE.Scene(); vlak.frustumCulled = false; tweede.add(vlak);
  return {
    // flits: 0..1 wit (geraakt)
    draw(model, out, yaw = 0, flits = 0) {
      model.rotation.y = yaw * D; zetTijd();
      scene.add(model); ONDER.value = onder;
      renderer.setRenderTarget(doel); renderer.clear(); renderer.render(scene, cam);
      scene.remove(model);
      na.uniforms.flits.value = flits;
      renderer.setRenderTarget(null); renderer.render(tweede, cam);
      if (out.width !== pw || out.height !== px) { out.width = pw; out.height = px; }
      const ctx = out.getContext("2d");
      ctx.clearRect(0, 0, pw, px); ctx.drawImage(glCanvas, 0, 0);
    },
  };
}
