// De twee vechters van de spikes: het model uit het spel, een schaduw, en een pijl op de grond die laat zien waar iemand kijkt.
import * as THREE from "three";
import { bouwModel } from "../../src/spel/modellen.js";
import { POSES } from "../../src/spel/figuur.js";
import { PERSONEN } from "../../src/data/logboek/mensen.js";

function vechter(beeld, scene, look, kleur) {
  const rig = bouwModel(look), plek = new THREE.Group(); plek.add(rig.root); scene.add(plek);
  const schaduw = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), beeld.effen("#5a3f24", true)); schaduw.rotation.x = -Math.PI / 2; schaduw.position.y = 0.04; plek.add(schaduw);
  const pijl = new THREE.Mesh(new THREE.CircleGeometry(0.27, 3), beeld.effen(kleur, true)); pijl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); pijl.position.set(0, 0.05, 0.6); plek.add(pijl);
  return { rig, plek, look, pose: POSES.staan, draai: 0, stap: 0 };
}
const lookVan = (T, extra = {}) => ({ ...T.uitrusting, ch: T.ch, haar: T.haar, baard: T.baard, ...extra });
export const maakVechters = (beeld, scene) => ({
  jij: vechter(beeld, scene, lookVan(PERSONEN.brinno, { wapen: { id: "spatha" }, mantel: { id: "geen" } }), "#7fdc6a"),
  hij: vechter(beeld, scene, lookVan(PERSONEN.ursus), "#ff6a5a"),
});
