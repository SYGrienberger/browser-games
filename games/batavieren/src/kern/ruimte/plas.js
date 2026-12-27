// Plassen op natte grond (data/lucht.js: NAT), met een spiegeling erin. Twee tekenaars delen dezelfde vlekken: decor.js
// spiegelt de wand (vuur, de maan, de lucht), en hier komen de vechters erin te staan, ondersteboven en rimpelend.
import * as THREE from "three";
import { KLEURING, KLEURING_GLSL } from "../../spel/kleuring.js";
import { TIJD } from "../../spel/pixel.js";

// plas(plek op de grond in meters, hoe nat 0..1): boven 0 is het water, en hoe hoger hoe verder van de rand
export const PLAS_GLSL = `
  float hak(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  float vlek(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hak(i), hak(i + vec2(1., 0.)), f.x), mix(hak(i + vec2(0., 1.)), hak(i + 1.), f.x), f.y); }
  float plas(vec2 p, float nat){ if (nat <= 0.) return -1.; p = floor(p / .03) * .03 + 40.; return vlek(p * vec2(.62, 1.15)) * .72 + vlek(p * vec2(1.9, 3.3)) * .28 - 1. + nat; }`;

export function maakPlassen(doel, maat) {
  const nat = { value: 0 }, straal = { value: 99 };
  const stof = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...KLEURING, beeld: { value: doel.texture }, maat, nat, straal, tijd: TIJD },
    vertexShader: "uniform float straal; varying vec2 w; void main(){ vec3 p = position * straal; w = p.xz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `uniform sampler2D beeld; uniform vec2 maat; uniform float nat, tijd; varying vec2 w; ${PLAS_GLSL} ${KLEURING_GLSL}
      void main(){
        if (plas(w, nat) < .012) discard;
        float r = floor(sin(w.y * 26. + tijd * 2.2) * 1.4 + sin(w.y * 11. - tijd * 1.3 + w.x * 2.) * 1.1 + .5);
        vec4 c = texture2D(beeld, (gl_FragCoord.xy + vec2(r, 0.)) / maat); if (c.a < .01) discard;
        gl_FragColor = vec4(kleuring(c.rgb * .78), .62);
      }`,
  });
  const vlak = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), stof), scene = new THREE.Scene(); vlak.frustumCulled = false; scene.add(vlak);
  return { scene, zet(n, ver) { nat.value = n; straal.value = ver; } };
}
