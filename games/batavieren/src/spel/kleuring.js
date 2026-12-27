// De kleurfilter over het hele beeld (data/kleuring.js), voor het decor en de figuren allebei: dezelfde waarden, dezelfde
// som. Zet hem met zetKleuring(k) voor het tekenen en erna weer terug met zetKleuring().
import * as THREE from "three";
import { GEWOON } from "../data/kleuring.js";

export const KLEURING = { diep: { value: new THREE.Vector3(1, 1, 1) }, hoog: { value: new THREE.Vector3(1, 1, 1) }, graad: { value: new THREE.Vector2(1, 1) } };
export function zetKleuring({ diep, hoog, fel, hard } = GEWOON) { KLEURING.diep.value.set(...diep); KLEURING.hoog.value.set(...hoog); KLEURING.graad.value.set(fel, hard); }
export const KLEURING_GLSL = `
  uniform vec3 diep, hoog; uniform vec2 graad;
  vec3 kleuring(vec3 c){
    float l = dot(c, vec3(.3, .59, .11)); c = (mix(vec3(l), c, graad.x) - .3) * graad.y + .3;
    return clamp(c * mix(diep, hoog, smoothstep(.12, .75, l)), 0., 1.);
  }`;
