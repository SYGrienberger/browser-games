// Effecten voor het toneel van de raidbazen (baastoneel.js): spetters en vonken, een golf, een plas.
import { BOUW } from "../spel/figuur.js";
import { tussen } from "../spel/baasaanvallen.js";

const { THREE, mat, nummerDeel, cyl, ball, add } = BOUW, V = THREE.Vector3;

// Lichtpuntjes en brokjes: elk een vierkantje van een paar pixels.
export class Deeltjes {
  constructor(n = 1600) {
    this.n = n; this.lijst = []; const g = (this.g = new THREE.BufferGeometry());
    for (const [k, m] of [["position", 3], ["kl", 3], ["oud", 1], ["maat", 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * m), m));
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { korrel: { value: 1 } }, blending: THREE.NoBlending,
      vertexShader: "uniform float korrel; attribute float oud, maat; attribute vec3 kl; varying float o; varying vec3 k; void main(){ o = oud; k = kl; gl_PointSize = max(1., maat * korrel); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying float o; varying vec3 k; void main(){ vec2 p = mod(floor(gl_FragCoord.xy), 2.); float d = p.x + p.y * 2.; d = d < .5 ? .2 : d < 1.5 ? .7 : d < 2.5 ? .95 : .45; if (o > d) discard; gl_FragColor = vec4(k, 254. / 255.); }" })); this.mesh.frustumCulled = false;
  }
  bij(p, v, leven, maat, kleuren, zwaar = 0, mist = false) { if (this.lijst.length < this.n) this.lijst.push({ p: new V(p.x, p.y, p.z), v, t: 0, leven, maat, kleuren, zwaar, mist }); }
  stap(dt) { this.lijst = this.lijst.filter((d) => (d.t += dt) < d.leven); for (const d of this.lijst) { d.v.y -= d.zwaar * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < 0.02 && d.v.y < 0) { d.p.y = 0.02; d.v.multiplyScalar(0); } } }
  zet(korrel = 1) {
    this.mesh.material.uniforms.korrel.value = korrel;
    const a = this.g.attributes; this.lijst.forEach((d, i) => { const t = d.t / d.leven, k = rgb(d.kleuren[Math.min(d.kleuren.length - 1, Math.floor(t * d.kleuren.length))]); a.position.setXYZ(i, d.p.x, d.p.y, d.p.z); a.kl.setXYZ(i, ...k); a.oud.setX(i, d.mist ? 0.15 + t * 0.75 : 0); a.maat.setX(i, Math.ceil(d.maat * (d.mist ? 0.6 + t : 1 - t * 0.7))); });
    this.g.setDrawRange(0, this.lijst.length); for (const k in a) a[k].needsUpdate = true;
  }
}
const kl = {}; const rgb = (h) => (kl[h] ??= [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

// Een golf: een omkrullend profiel, langs de diepte uitgetrokken.
export function golf(diep, licht, schuim) {
  const s = new THREE.Shape(); s.moveTo(1.1, -0.1); s.bezierCurveTo(0.6, 0.2, 0.5, 1.0, -0.1, 1.35); s.bezierCurveTo(-0.5, 1.5, -0.85, 1.2, -0.75, 0.95); s.bezierCurveTo(-0.5, 1.12, -0.25, 0.9, -0.3, 0.5); s.bezierCurveTo(-0.35, 0.2, -0.6, 0, -0.9, -0.1); s.closePath();
  const g = new THREE.Group(), stuk = (k, m, z, dz) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: dz, bevelEnabled: false, curveSegments: 7 }), mat(m)); o.scale.set(k, k, 1); o.position.set((1 - k) * 0.5, 0, z); g.add(o); };
  stuk(0.8, diep, -1.1, 0.5); stuk(1, licht, -0.6, 0.7); stuk(0.9, diep, 0.1, 0.5); stuk(0.6, licht, 0.6, 0.35);
  for (let i = 0; i < 9; i++) g.add(ball(tussen(0.08, 0.15), mat(schuim), -0.72 + Math.random() * 0.4, 1.1 + Math.random() * 0.25, -0.6 + i * 0.13, 7, 5)); nummerDeel(g, 5); g.visible = false; return g;
}
export function plas(kleur, rand) { const g = new THREE.Group(); add(g, cyl(1, 1, 0.012, mat(rand), 0, 0.004, 0, 26)); add(g, cyl(0.86, 0.86, 0.02, mat(kleur), 0, 0.006, 0, 26)); nummerDeel(g, 1); g.visible = false; return g; }
