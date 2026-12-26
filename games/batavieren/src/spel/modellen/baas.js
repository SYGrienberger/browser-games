// Een raidbaas (spel/raidbazen/) in het gewone gevecht: hij staat, loopt, slaat en valt zoals elke strijder. Een
// houding van een mens (POSES) wordt hier een houding van de baas. Zijn vier grote aanvallen speelt
// kern/baastoneel.js; dit is wat je ziet als hij gewoon klauwt of op je wacht.
import { BAZEN } from "../raidbazen.js";
import { BOUW } from "../figuur.js";

const { THREE } = BOUW;
const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const meng = (a, b, t) => (typeof a === "number" ? a + ((b ?? a) - a) * t : Array.isArray(a) ? a.map((v, i) => meng(v, b?.[i], t)) : Object.fromEntries(Object.keys(a).map((k) => [k, meng(a[k], b?.[k], t)])));

// per baas: hoe hij uithaalt (op) en raakt (neer), bovenop zijn rust; schaal en val: hoe groot hij is en hoe hij valt
const armen = (p, r) => ({ lean: r.lean + p.lean * 0.7, R: [p.R[0] - 8, p.R[1] + 8, p.R[2] * 0.7, ...(r.R.length > 3 ? [0] : [])], L: [p.L[0], p.L[1] + 8, p.L[2] * 0.7, ...(r.L.length > 3 ? [0] : [])], Rl: [...p.Rl], Ll: [...p.Ll] });
const HOE = {
  moerwortel: { schaal: 0.92, schaduw: 150, houding: armen },
  magusanus: { schaal: 0.95, schaduw: 130, houding: (p, r) => ({ ...armen(p, r), w: p.w }) },
  wadworm: { schaal: 0.9, schaduw: 170, op: { b: [-16, -14, 6], kop: -6, kaak: 0.5 }, neer: { b: [14, 22, 34], kop: 30, kaak: 0.95 } },
  nidhogg: { schaal: 0.78, schaduw: 230, op: { n: [-10, 10, -10], kop: -10, kaak: 24, vouw: 0.3, til: 60, lean: -12 }, neer: { n: [30, 34, 6], kop: 14, kaak: 34, vr: [-50, 20], lean: 8 } },
};

export const SCHAAL = Object.fromEntries(Object.entries(HOE).map(([id, H]) => [id, H.schaal]));

export const baas = (id) => () => {
  const B = BAZEN[id](), H = HOE[id], root = new THREE.Group(); root.add(B.root); root.scale.setScalar(H.schaal); root.rotation.order = "YXZ";
  B.kleed?.(false);
  let t = 0;
  const rig = { root, monster: id, schaduw: H.schaduw };
  rig.zetPose = (p, dy = 0) => {
    t += 1 / 60;
    const op = klem((-p.R[0] - 100) / 65), neer = klem((-p.R[0] - 15) / 65) * (1 - op), au = klem((-p.lean - 5) / 11);
    let h = structuredClone(B.rust);
    if (H.houding) Object.assign(h, H.houding(p, B.rust));
    else { h = meng(h, H.op, op); h = meng(h, H.neer, neer); }
    if (au > 0) h = meng(h, B.raak, au);
    B.adem(h, t); B.zet(h, t);
    root.position.y = dy * 0.4; root.rotation.z = 0; root.updateMatrixWorld(true);
  };
  // vallen: opzij en een stuk door de grond (een worm en een reus van modder zakken weg)
  rig.zetVal = (v) => { root.rotation.z = v * (id === "nidhogg" ? 0.9 : 0.5); root.position.y -= v * (id === "magusanus" ? 0.5 : 1.1); };
  return rig;
};
