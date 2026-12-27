// Bloom: fel licht straalt uit over wat eromheen ligt. Twee soorten, want het decor staat stil en de figuren niet:
//   straling(plaat, naam)   de gloed van een geschilderde plaat, één keer uitgerekend als hij laadt: vuur, lantaarns, de maan
//   maakBloom(doel, maat)   de gloed om wat er in de figuren licht geeft (vlammen, wapensporen) en om episch en legendarisch spul
import * as THREE from "three";
import { lichtBij } from "../../data/licht.js";
import { GLANS_LAAG } from "../../spel/pixel.js";

const B = 160, H = 90, klem = (v) => Math.max(0, Math.min(1, v));
const doek = (b, h) => Object.assign(document.createElement("canvas"), { width: b, height: h });

// Alleen wat fel is én bij een lamp hoort, straalt; in het donker straalt al het felle een beetje. Zo blijft zand gewoon zand.
export function straling(plaat, naam) {
  const c = doek(B, H), x = c.getContext("2d", { willReadFrequently: true }), l = lichtBij(naam); x.drawImage(plaat, 0, 0, B, H);
  const d = x.getImageData(0, 0, B, H), p = d.data, lampen = l?.lampen ?? []; let som = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
    const q = (j * B + i) * 4, fel = Math.max(p[q], p[q + 1], p[q + 2]) / 255; let bij = l?.donker ? 0.35 : 0;
    for (const [lx, ly, , s] of lampen) bij = Math.max(bij, klem(1.25 - Math.hypot((i / B - lx) * 1.78, j / H - ly) / (0.07 + 0.03 * s)));
    const k = klem((fel - 0.5) * 2.6) * bij; p[q] *= k; p[q + 1] *= k; p[q + 2] *= k; som += fel * k;
  }
  x.putImageData(d, 0, 0);
  // uitsmeren zonder filter (Safari kent die niet): steeds kleiner tekenen, en alle maten bij elkaar op
  const uit = doek(B, H), y = uit.getContext("2d"); y.fillStyle = "#000"; y.fillRect(0, 0, B, H); y.globalCompositeOperation = "lighter"; y.imageSmoothingEnabled = true;
  // weinig lampjes: die mogen flink stralen; staat alles in brand, dan juist niet
  const extra = Math.max(0.5, Math.min(1.9, 0.07 / (som / (B * H) + 0.001)));
  let bron = c, b = B, h = H;
  for (const deel of [0.35, 0.5, 0.6, 0.5]) {
    b = Math.ceil(b / 2); h = Math.ceil(h / 2); const klein = doek(b, h), z = klein.getContext("2d"); z.drawImage(bron, 0, 0, b, h);
    for (let k = deel * extra; k > 0.01; k--) { y.globalAlpha = Math.min(1, k); y.drawImage(klein, 0, 0, B, H); } bron = klein;
  }
  return uit;
}

const STAPPEN = [[2, 1], [4, 0.75], [7, 0.45], [11, 0.22]];   // [zo ver kijken in pixels, hoe zwaar het telt]
export function maakBloom(doel, maat) {
  const kracht = { value: 1 };
  const stof = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: { beeld: { value: doel.texture }, maat, kracht }, vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `uniform sampler2D beeld; uniform vec2 maat; uniform float kracht;
      vec4 L(vec2 o){ vec4 c = texture2D(beeld, (gl_FragCoord.xy + o) / maat); return c.a > .994 ? vec4(c.rgb, 1.) : vec4(0.); }
      void main(){
        if (L(vec2(0.)).a > .5) discard; vec4 som = vec4(0.); float r = 0.;
        ${STAPPEN.map(([d, w]) => `som += (L(vec2(${d}., 0.)) + L(vec2(-${d}., 0.)) + L(vec2(0., ${d}.)) + L(vec2(0., -${d}.)) + L(vec2(${(d * 0.7).toFixed(1)})) + L(vec2(-${(d * 0.7).toFixed(1)})) + L(vec2(${(d * 0.7).toFixed(1)}, -${(d * 0.7).toFixed(1)})) + L(vec2(-${(d * 0.7).toFixed(1)}, ${(d * 0.7).toFixed(1)}))) * ${w.toFixed(2)};`).join("\n        ")}
        if (som.a <= 0.) discard; float a = floor(min(1., som.a / 9.) * 6. + .5) / 6. * kracht; gl_FragColor = vec4(som.rgb / som.a * a, a * .6);
      }`,
  });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), stof), scene = new THREE.Scene(); vlak.frustumCulled = false; scene.add(vlak);
  // al het glanzende spul van een figuur als één lichtgevend silhouet
  const silhouet = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { kleur: { value: new THREE.Color() }, id: { value: 0 } }, vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform vec3 kleur; void main(){ gl_FragColor = vec4(kleur, 1.); }" });
  silhouet.userData.nr = 0;                               // id: nummerDeel schrijft het
  return {
    scene, silhouet, laag: GLANS_LAAG,
    zet(k, kleur = null) { kracht.value = k; if (kleur) { const n = parseInt(kleur.slice(1), 16); silhouet.uniforms.kleur.value.setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, THREE.LinearSRGBColorSpace); } },
  };
}
