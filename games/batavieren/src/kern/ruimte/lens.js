// De lens van de 3D-ruimte: waar een punt in de wereld op het podium staat. Alleen rekenwerk, zodat de twee tekenaars
// (decor.js, figuren.js), de HUD en de effecten precies hetzelfde beeld hebben.
//
// Wereld in meters: x naar rechts, y omhoog, z naar je toe; (0, 0, 0) is het midden van het veld, op de grond.
// De camera draait om een punt op de grond (tx, tz): hoek 0 is recht van voren, hoog is hoeveel hij van boven kijkt.
import { PX_PER_M } from "../../spel/pixel.js";

export const GRAAD = Math.PI / 180;
export const VOET_Y = 318, HOOG = 360;                   // de voeten staan hier op het podium (podium.js: GROND)
export const BRAND = 957;                                // brandpunt in podiumpixels: hoe kleiner, hoe sterker de diepte
export const DICHTBIJ = 0.5, VER = 140;
export const AFSTAND = BRAND / PX_PER_M;                 // zo ver staat hij als een strijder op ware grootte is
export const SCHUIN = 13;                                // zo ver kijkt hij standaard van boven

export function maakLens() {
  const L = { breed: 640, hoek: 0, hoog: SCHUIN, ver: AFSTAND, tx: 0, tz: 0, voet: VOET_Y, schuif: 0 };   // voet, schuif: waar in beeld het draaipunt staat (schuif: opzij van het midden)
  let sh = 0, ch = 1, sv = 0, cv = 1;
  return Object.assign(L, {
    // na elke verandering van hoek of hoog
    stel() { sh = Math.sin(L.hoek * GRAAD); ch = Math.cos(L.hoek * GRAAD); sv = Math.sin(L.hoog * GRAAD); cv = Math.cos(L.hoog * GRAAD); return L; },
    // punt in de wereld → { x, y (podium), s (podiumpixels per gewone podiumpixel), diep (meters van de camera) }
    punt(x, y, z) {
      const dx = x - L.tx, dz = z - L.tz, voor = dx * sh + dz * ch, diep = Math.max(DICHTBIJ, L.ver - y * sv - voor * cv), k = BRAND / diep;
      return { x: L.breed / 2 + L.schuif + (dx * ch - dz * sh) * k, y: L.voet - (y * cv - voor * sv) * k, s: k / PX_PER_M, diep };
    },
    // hoe ver iets opzij (rechts in beeld) en naar voren (naar de camera) staat, in meters
    opzij: (x, z) => (x - L.tx) * ch - (z - L.tz) * sh,
    voor: (x, z) => (x - L.tx) * sh + (z - L.tz) * ch,
    plek: () => [L.tx + sh * cv * L.ver, sv * L.ver, L.tz + ch * cv * L.ver],
    // voor een three-camera: dezelfde lens, met het draaipunt laag in beeld
    zet(cam) {
      const n = DICHTBIJ / BRAND;
      cam.position.set(...L.plek()); cam.lookAt(L.tx, 0, L.tz); cam.updateMatrixWorld(true);
      cam.projectionMatrix.makePerspective((-L.breed / 2 - L.schuif) * n, (L.breed / 2 - L.schuif) * n, L.voet * n, (L.voet - HOOG) * n, DICHTBIJ, VER);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    },
  });
}
