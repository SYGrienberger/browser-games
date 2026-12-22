// De stropop van het kamp: een lijf van stro aan een paal, met een zak als hoofd. Hij heeft de maten van een
// mens, dus hij kan echt pantser aan (look.draagt: { pantser, helm, schild }).
import { buildFigure, applyPose, BOUW } from "../figuur.js";

const { mat, box, cyl, cone, D } = BOUW;
const STRO = "#d8b050", ARMEN = [0, 82, -4, 0], BEEN = [6, -12];

export function stropop(look) {
  const rig = buildFigure({ body: { skin: STRO, muscle: 0.15, belly: 0.45 }, haar: { id: "kaal" }, onder: { id: "rok", kleur: "#a5803a" }, ...look.draagt });
  const stro = mat("#e6c468"), donker = mat("#a5803a"), touw = mat("#6a4426"), hout = mat("#6e4622"), zak = mat("#cdb283"), draad = mat("#2b1b17");
  for (const d of rig.details) d.visible = false;         // geen spieren: het is stro
  // geen gezicht maar een zak met knoopogen en een genaaide mond
  rig.face.visible = false;
  const kop = rig.head, z = 0.135;
  kop.add(cyl(0.105, 0.09, 0.24, zak, 0, 0.0, 0.01, 9)); kop.add(cyl(0.098, 0.098, 0.035, touw, 0, -0.115, 0, 9));
  for (const s of [-1, 1]) kop.add(box(0.032, 0.032, 0.02, draad, s * 0.045, 0.025, z - 0.02));
  kop.add(box(0.1, 0.014, 0.02, draad, 0, -0.055, z - 0.025));
  // touw om zijn middel, plukken stro uit mouwen en broek
  rig.torso.add(cyl(rig.M.waistR * 1.1, rig.M.waistR * 1.1, 0.05, touw, 0, 0.06, 0, 12));
  for (const k of ["R", "L"]) for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, p = cone(0.022, 0.16, i % 2 ? stro : donker, Math.cos(a) * 0.035, -0.05, Math.sin(a) * 0.035, 4);
    p.rotation.set(Math.PI + Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35); rig[k].hand.add(p);
  }
  for (const v of [...rig.parts.foot.R, ...rig.parts.foot.L]) v.visible = false;
  // de paal waar hij aan hangt, met een dwarslat door zijn armen
  const paal = new BOUW.THREE.Group();
  paal.add(cyl(0.045, 0.055, 1.75, hout, 0, 0.87, -0.17, 7)); paal.add(box(1.25, 0.07, 0.06, hout, 0, 1.4, -0.17)); paal.add(box(0.5, 0.06, 0.4, hout, 0, 0.03, -0.1));
  rig.root.add(paal); BOUW.nummerDeel(paal, 7); BOUW.nummerDeel(rig.head, 2); BOUW.nummerDeel(rig.torso, 1);
  rig.R.hand.traverse((o) => o.isMesh && BOUW.nummerDeel(o, 3)); rig.L.hand.traverse((o) => o.isMesh && BOUW.nummerDeel(o, 4));
  // hij kan alleen wiebelen: van elke houding blijft het overhellen over
  rig.zetPose = (p, dy) => { applyPose(rig, { lean: 0, R: ARMEN, L: ARMEN, Rl: BEEN, Ll: BEEN, w: 0, s: 40 }, 0); rig.root.rotation.x = -Math.min(0, p.lean ?? 0) * -0.7 * D; rig.root.position.y = dy * 0.3; };
  rig.zetVal = (v) => { if (v) rig.root.rotation.x = -v * 1.45; };
  return rig;
}
