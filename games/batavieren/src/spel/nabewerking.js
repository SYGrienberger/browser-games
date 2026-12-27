// De tweede stap van het pixelwerk (pixel.js): omtrek, binnenlijnen, slagschaduwtjes, randlicht en de kleurfilter.
import { KLEURING_GLSL } from "./kleuring.js";

// Z: hoe je uit de diepte (d) meters haalt. gat: wat er buiten de figuren komt. zicht < 1: pixels vallen in een vast
// patroon weg, zodat je erdoorheen kijkt.
export const nabewerking = (Z = "d * 19.9", gat = "gl_FragColor = vec4(0.)") => `
  uniform sampler2D beeld, diepte; uniform vec2 maat, zij; uniform float flits, zicht; uniform vec4 rand; uniform vec2 lampx[4]; uniform vec3 lampk[4]; uniform int lampn; uniform float lamprand;${KLEURING_GLSL}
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
        gl_FragColor = vec4(kleuring(mix(om, vec3(1.), flits)), 1.); return;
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
    gl_FragColor = vec4(kleuring(mix(uit, vec3(1.), flits)), 1.);
  }`;
