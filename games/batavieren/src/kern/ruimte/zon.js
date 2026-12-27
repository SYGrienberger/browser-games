// De zon van een plaat (data/rondom.js: ZON): hoe hij op de figuren schijnt, en de slagschaduw die ze op de grond werpen.
import * as THREE from "three";
import { GRAAD } from "./lens.js";

// de richting naar de zon in de wereld: 0 graden is recht vooruit, de plaat in
const naarZon = ([opzij, hoog]) => { const c = Math.cos(hoog * GRAAD); return new THREE.Vector3(Math.sin(opzij * GRAAD) * c, Math.sin(hoog * GRAAD), -Math.cos(opzij * GRAAD) * c); };

// Het licht voor zetLicht (spel/pixel.js), vanuit de camera gezien: draait de camera, dan blijft de zon waar hij is.
// Een deel komt altijd van voren, anders zie je met de zon achter hem niets meer van een gezicht.
export function lichtVan(zon, L, sterk = 1) {
  const r = naarZon(zon.zon), h = L.hoek * GRAAD, x = r.x * Math.cos(h) - r.z * Math.sin(h), voor = r.x * Math.sin(h) + r.z * Math.cos(h);
  const tegen = Math.min(1, Math.max(0, 0.55 - voor)), [ro, g, b, a] = zon.rand;      // randlicht zie je vooral met de zon achter hem
  return { van: [x * 1.1, 0.62, 0.6 + Math.max(0, voor) * 0.3], koel: zon.koel, warm: zon.warm, kleur: zon.kleur, rand: [ro, g, b, a * tegen * Math.min(1, sterk)], zij: [Math.max(-1, Math.min(1, x * 2.4)), 0.6] };
}

// stof: tekent een model plat op de grond, van de zon af; scene: legt al die schaduwen samen in één keer over het beeld,
// zodat ze niet dubbel zo donker worden waar ze elkaar raken.
export function maakSlagschaduw(doel, maat) {
  const heen = { value: new THREE.Vector2() }, straal = { value: 99 }, kleur = { value: new THREE.Vector4() };
  const stof = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, blending: THREE.NoBlending, depthTest: false, depthWrite: false, uniforms: { heen, straal, id: { value: 0 } },   // id: nummerDeel schrijft het
    vertexShader: "uniform vec2 heen; varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; float h = max(w.y, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(w.x + heen.x * h, 0., w.z + heen.y * h, 1.); w.xz += heen * h; }",
    fragmentShader: "uniform float straal; varying vec3 w; void main(){ if (w.y < -.02 || length(w.xz) > straal) discard; gl_FragColor = vec4(1.); }",
  });
  stof.userData.nr = 0;
  const leg = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { beeld: { value: doel.texture }, maat, kleur },
    vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: "uniform sampler2D beeld; uniform vec2 maat; uniform vec4 kleur; void main(){ if (texture2D(beeld, gl_FragCoord.xy / maat).a < .01) discard; gl_FragColor = kleur; }",
  });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), leg), scene = new THREE.Scene(); vlak.frustumCulled = false; scene.add(vlak);
  return {
    stof, scene,
    zon(z, ver, sterk) { const r = naarZon(z.zon), [ro, g, b, a] = z.slag; heen.value.set(-r.x / r.y, -r.z / r.y); straal.value = ver; kleur.value.set(ro, g, b, a * Math.min(1, sterk)); },
  };
}
