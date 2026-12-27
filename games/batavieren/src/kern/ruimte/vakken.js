// Waar in beeld staat er iets? De omtrek, het randlicht en de gloed rekenen elke pixel na, en het meeste van het beeld is
// leeg. Daarom tekenen die stappen alleen de vakken waar een figuur of een los ding in past.
import * as THREE from "three";

const RUIM = 14, MEEST = 4;                               // RUIM: pixels om iemand heen (zo ver straalt de gloed); MEEST: zoveel vakken, anders één groot
const doos = new THREE.Box3(), punt = new THREE.Vector3();

export function maakVakken(cam) {
  let vakken = [], b = 1, h = 1;                          // elk [links, onder, rechts, boven] in pixels
  const alles = () => [0, 0, b, h], raakt = (p, q) => p[0] <= q[2] && q[0] <= p[2] && p[1] <= q[3] && q[1] <= p[3];
  const samen = (p, q) => [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])];
  function zet(v) { for (let i; (i = vakken.findIndex((q) => raakt(v, q))) >= 0;) v = samen(v, vakken.splice(i, 1)[0]); vakken.push(v); if (vakken.length > MEEST) vakken = [vakken.reduce(samen)]; }
  return {
    leeg(breed, hoog) { vakken = []; b = breed; h = hoog; },
    // wat zijn vorm zelf verandert (een wapenspoor: frustumCulled uit) kan overal zijn: dan het hele beeld
    erbij(ding) {
      let overal = false; ding.traverseVisible((o) => { if (o.isMesh && !o.frustumCulled) overal = true; }); if (overal) return zet(alles());
      doos.setFromObject(ding); if (doos.isEmpty()) return;
      const v = [1e9, 1e9, -1e9, -1e9];
      for (let i = 0; i < 8; i++) {
        punt.set(i & 1 ? doos.max.x : doos.min.x, i & 2 ? doos.max.y : doos.min.y, i & 4 ? doos.max.z : doos.min.z).applyMatrix4(cam.matrixWorldInverse);
        if (punt.z > -cam.near) return zet(alles());      // (deels) achter de camera
        punt.applyMatrix4(cam.projectionMatrix); const x = (punt.x * 0.5 + 0.5) * b, y = (punt.y * 0.5 + 0.5) * h;
        v[0] = Math.min(v[0], x); v[1] = Math.min(v[1], y); v[2] = Math.max(v[2], x); v[3] = Math.max(v[3], y);
      }
      const w = [Math.max(0, Math.floor(v[0]) - RUIM), Math.max(0, Math.floor(v[1]) - RUIM), Math.min(b, Math.ceil(v[2]) + RUIM), Math.min(h, Math.ceil(v[3]) + RUIM)];
      if (w[2] > w[0] && w[3] > w[1]) zet(w);
    },
    // R tekent scene, maar alleen binnen de vakken
    teken(R, scene) {
      R.setScissorTest(true); for (const [x, y, x2, y2] of vakken) { R.setScissor(x, y, x2 - x, y2 - y); R.render(scene, cam); } R.setScissorTest(false);
    },
  };
}
