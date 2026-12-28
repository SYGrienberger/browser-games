// De kring om het vuur in 3D: jij en je makkers op een stronk, met het kamp van dit gebied eromheen (data/vuurplek.js).
// Links de Romein, in het midden Decimus, rechts de Germaan; jij zit vooraan links.
//   maakKring({ stage, zicht, gebied, K, wie, bij })  →  { jij, plek: { id: figuur }, boven(id), kijkNaar(id), praat(id), stop() }
import { wait } from "../../kern/dom.js";
import { lookSpeler, lookTegen, figuur, naarPose } from "../../kern/podium.js";
import { AFSTAND, VOET_Y } from "../../kern/ruimte/lens.js";
import { PX_PER_M } from "../../spel/pixel.js";
import { POSES } from "../../spel/figuur.js";
import { MAKKERS } from "../../data/makkers.js";
import { VUURPLEK } from "../../data/vuurplek.js";
import { maakToneelruimte } from "../gevecht/toneelruimte.js";

const JIJ = [-1.95, 0.5], ZIT = [[-1.0, -1.0], [0.55, -1.25], [1.85, -0.2]];
const X = (m) => 320 + m * PX_PER_M;
// wie zit, legt zijn wapen en schild weg, en zet zijn helm af
export const zittend = ({ wapen, schild, helm, afstand, ...look }) => look;
// naar het vuur, maar met zijn gezicht half naar jou toe
const naarVuur = ([x, z]) => { const h = (Math.atan2(-x, -z) * 180) / Math.PI; return Math.max(-68, Math.min(68, h)); };

export function maakKring({ stage, zicht, gebied, wie, bij }) {
  const V = VUURPLEK[gebied], heel = { mx: 0, mz: -0.3, ver: AFSTAND * 0.86, voet: VOET_Y - 26 }, kader = { ...heel };
  const jij = figuur(stage, zittend(lookSpeler()), X(JIJ[0]), naarVuur(JIJ));
  const B = maakToneelruimte({ stage, zicht, F: { a: jij }, plek: () => X(JIJ[0]), kader, bij });
  jij.vast_z = jij.z = JIJ[1];
  const F = { jij }, los = (e) => B.script.doe({ stil: true, ms: 1, ...e });
  const stronk = ([x, z], i) => los({ ding: "zitplek", id: `zit${i}`, x: x * PX_PER_M, z: z - 0.02, o: { soort: V.zit } });
  stronk(JIJ, "jij");
  wie.forEach((id, i) => {
    const f = B.figuur(zittend(lookTegen(MAKKERS[id])), X(ZIT[i][0]), naarVuur(ZIT[i])); f.vast_z = f.z = ZIT[i][1]; F[id] = f; stronk(ZIT[i], i);
  });
  for (const f of Object.values(F)) f.pose = structuredClone(POSES.zit);
  los({ ding: "kampvuur", x: 0, z: 0, o: { pan: !!V.pan } });
  V.dingen.forEach((d, i) => los({ ...d, id: `plek${i}` }));
  B.script.doe({ licht: V.licht, tint: V.tint });

  let nu = null;
  // zolang hij praat, beweegt zijn hand mee; daarna zit hij weer stil
  async function praat(id) {
    const vorige = nu; nu = id;
    if (vorige && vorige !== id && F[vorige]) naarPose(F[vorige], "zit", 350);
    const f = F[id]; if (!f || vorige === id) return;
    for (let i = 0; nu === id && f.schaduw.isConnected; i++) { await naarPose(f, i % 2 ? "zit" : "zit_praat", 420); await wait(260 + (i % 3) * 220); }
    if (nu !== id) naarPose(f, "zit", 300);
  }
  return {
    F, praat,
    boven: (id, hoog = 150) => B.ruimte.boven(F[id], hoog),
    // de camera schuift naar wie er praat; zonder id zie je weer de hele kring
    kijkNaar(id) {
      const f = F[id];
      Object.assign(kader, f ? { mx: ((f.x - 320) / PX_PER_M) * 0.72, mz: f.vast_z * 0.6, ver: AFSTAND * 0.6, voet: VOET_Y - 8 } : heel);
      if (f) B.regie.kijk(-Math.sign(f.x - 320) * 13, 11, 60000); else B.regie.kijk(0, 13, 1);
    },
    stop: () => praat(null),
  };
}
