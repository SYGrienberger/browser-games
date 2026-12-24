// De pixelstijl van spel/pixel.js, maar dan voor een hele scène met perspectief. Verschil met het spel: een figuur krijgt
// zijn donkere omtrek nu óp de achtergrond, en het decor zelf krijgt geen lijnen.
import * as THREE from "three";

const DICHTBIJ = 0.3, VER = 80, DECOR = 254 / 255;
const kleur = (h) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
// decor: vlakke tinten met de zon op een vaste plek in de wereld (niet met de camera mee)
const VERTEX = "varying vec2 u; varying vec3 n; void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const FRAG = `uniform vec3 k; uniform sampler2D map; uniform float heeft, plat, licht; uniform vec2 maal; varying vec2 u; varying vec3 n;
  void main(){ vec4 c = vec4(k, 1.); if (heeft > .5) c *= texture2D(map, u * maal); if (c.a < .5) discard;
    float v = dot(normalize(n) * (gl_FrontFacing ? 1. : -1.), normalize(vec3(.45, .8, .4))) * .5 + .5; float t = plat > .5 ? 1. : v < .36 ? .62 : v < .58 ? .8 : v < .88 ? 1. : 1.1;
    gl_FragColor = vec4(min(c.rgb * t * licht, 1.), ${DECOR.toFixed(5)}); }`;
const NA = `uniform sampler2D beeld, diepte; uniform vec2 maat;
  vec4 K(vec2 o){ return texture2D(beeld, (gl_FragCoord.xy + o) / maat); }
  float Z(vec2 o){ float d = texture2D(diepte, (gl_FragCoord.xy + o) / maat).r; return ${(DICHTBIJ * VER).toFixed(2)} / (${VER.toFixed(1)} - ${(VER - DICHTBIJ).toFixed(1)} * d); }
  bool figuur(vec4 c){ return c.a > .01 && c.a < .99; }
  void main(){ vec4 c = K(vec2(0.)); float z = Z(vec2(0.)); vec2 b[4]; b[0] = vec2(0., 1.); b[1] = vec2(-1., 0.); b[2] = vec2(1., 0.); b[3] = vec2(0., -1.);
    if (!figuur(c)) { for (int i = 0; i < 4; i++) { vec4 m = K(b[i]); if (figuur(m) && Z(b[i]) < z) { gl_FragColor = vec4(m.rgb * vec3(.34, .3, .42), 1.); return; } } gl_FragColor = vec4(c.rgb, 1.); return; }
    float id = floor(c.a * 255. + .5), deel = floor(id / 25.); vec3 uit = c.rgb; bool lijn = false;
    for (int i = 0; i < 4; i++) { vec4 m = K(b[i]); if (!figuur(m)) continue; float ni = floor(m.a * 255. + .5); if (z - Z(b[i]) > (floor(ni / 25.) != deel ? .035 : ni != id ? .03 : .12)) lijn = true; }
    if (lijn) uit *= vec3(.46, .42, .56);
    gl_FragColor = vec4(uit, 1.); }`;

export function maakBeeld(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const doel = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType) });
  const cam = new THREE.PerspectiveCamera(32, 1, DICHTBIJ, VER), na = new THREE.ShaderMaterial({ depthTest: false, blending: THREE.NoBlending, vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: NA,
    uniforms: { beeld: { value: doel.texture }, diepte: { value: doel.depthTexture }, maat: { value: new THREE.Vector2() } } });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), na), tweede = new THREE.Scene(); vlak.frustumCulled = false; tweede.add(vlak);
  const verf = (k, { map = null, maal = [1, 1], plat = false, licht = 1 } = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: VERTEX, fragmentShader: FRAG,
    uniforms: { k: { value: kleur(k) }, map: { value: map }, heeft: { value: map ? 1 : 0 }, maal: { value: new THREE.Vector2(...maal) }, plat: { value: plat ? 1 : 0 }, licht: { value: licht } } });
  // plek en doel: [x, y, z]; lens: graden van boven naar onder; bord en naast: zoveel schermpixels bedekken de knoppen onderaan en rechts
  function tekenVanaf(scene, plek, doelwit, lens, pixel, bord = 0, naast = 0) {
    const b = Math.ceil(innerWidth / pixel), h = Math.ceil(innerHeight / pixel);
    if (canvas.width !== b || canvas.height !== h) { R.setSize(b, h, false); doel.setSize(b, h); na.uniforms.maat.value.set(b, h); }
    cam.aspect = b / h; cam.fov = lens; cam.position.set(...plek); cam.lookAt(...doelwit); cam.setViewOffset(b, h, Math.round(naast / 2 / pixel), Math.round(bord / 2 / pixel), b, h);
    R.setRenderTarget(doel); R.setClearColor("#1b110e", 1); R.clear(); R.render(scene, cam); R.setRenderTarget(null); R.render(tweede, cam);
  }
  // waar een punt in de wereld op het scherm staat (voor tekst eroverheen)
  const opScherm = (x, y, z) => { const p = new THREE.Vector3(x, y, z).project(cam); return [(p.x / 2 + 0.5) * innerWidth, (0.5 - p.y / 2) * innerHeight]; };
  return {
    verf, effen: (k, plat) => verf(k, { plat }), tekenVanaf, opScherm,
    teken(scene, { hoek, hoog, ver }, pixel, bord = 0) {
      // op een smal scherm verder weg, zodat ze er allebei op staan, maar nooit door de muur: dan een wijdere lens
      const a = (hoek * Math.PI) / 180, e = (hoog * Math.PI) / 180, H = innerHeight, wens = ver * Math.max(1, (H / (H - bord)) * 0.86, 0.98 / (innerWidth / H)), v = Math.min(8.2, wens);
      tekenVanaf(scene, [Math.sin(a) * Math.cos(e) * v, 1 + Math.sin(e) * v, Math.cos(a) * Math.cos(e) * v], [0, 1.02, 0], (Math.atan(Math.tan((16 * Math.PI) / 180) * (wens / v)) * 360) / Math.PI, pixel, bord);
    },
  };
}
