// Gezichten die reageren: hoe ogen, wenkbrauwen en mond staan bij een stemming. Alleen beeld; wie wanneer welke stemming
// heeft, staat in schermen/gevecht/mimiek.js. Knipperen doet iedereen (kern/podium.js: poseer).
// Alles in beeldpixels (e, zie gezicht.js), anders zie je er niets van.
//   ogen     hoe hoog ze zijn (1 = gewoon, 0 = dicht)
//   brauw    [hoek (naar de neus omlaag = boos), hoger]; weg: zijn eigen blik
//   mond     [breed, hoog, tanden (0 = geen, 1 = boven, 2 = op elkaar)]; weg: zijn eigen mond, dicht
import { mat } from "../pixel.js";
import { shade, box } from "./bouw.js";

export const STEMMING = {
  gewoon: { ogen: 1 },
  pijn: { ogen: 0, brauw: [0.5, -0.5], mond: [4, 2.6, 2] },
  inspanning: { ogen: 0.75, brauw: [0.42, -0.5], mond: [3.6, 2.2, 2] },
  bang: { ogen: 1.4, brauw: [-0.42, 0.9], mond: [2.2, 2, 0] },
  juich: { ogen: 1, brauw: [-0.15, 0.9], mond: [4.4, 2.8, 1] },
  brul: { ogen: 1.25, brauw: [0.5, -0.4], mond: [4.8, 4.2, 1] },
  neer: { ogen: 0, brauw: [0, 0.2], mond: [2.2, 1.4, 0] },
};

// gezicht.js roept dit aan met zijn eigen delen: { wit, iris, leden, mond } (lijsten) en mz, hoe ver de mond naar voren zit
export function bouwMimiek(rig, P, e, delen, mz) {
  const dicht = [-1, 1].map((s) => box(e * 3.4, e * 0.95, 0.014, mat(shade(P.skin, 0.5)), s * 0.047, 0.008, 0.115));
  const open = box(1, 1, 0.012, mat("#4a1618"), 0, -0.078, mz + 0.006), tanden = box(1, 1, 0.012, mat("#f4ece0"), 0, -0.078, mz + 0.011);
  for (const o of [...dicht, open, tanden]) { o.visible = false; rig.face.add(o); }
  rig.mimiek = { ...delen, dicht, open, tanden, e, mz, brauwen: rig.brows.map((b) => ({ b, y: b.position.y, r: b.rotation.z, s: Math.sign(b.position.x) })), nu: "" };
}

export function zetMimiek(rig, stemming = "gewoon", knippert = false) {
  const M = rig.mimiek; if (!M) return;
  const sleutel = stemming + knippert; if (M.nu === sleutel) return; M.nu = sleutel;
  const { ogen, brauw, mond } = STEMMING[stemming] ?? STEMMING.gewoon, e = M.e, toe = knippert || !ogen;
  for (const o of [...M.wit, ...M.iris]) { o.visible = !toe; o.scale.y = ogen || 1; }
  for (const o of M.leden) o.visible = !toe && ogen <= 1;
  for (const o of M.dicht) o.visible = toe;
  for (const { b, y, r, s } of M.brauwen) { b.rotation.z = brauw ? s * brauw[0] : r; b.position.y = y + (brauw ? brauw[1] * e : 0); }
  for (const o of M.mond) o.visible = !mond;
  M.open.visible = !!mond; M.tanden.visible = !!mond?.[2]; if (!mond) return;
  const [breed, hoog, tand] = mond, voor = rig.flags.baard ? Math.max(M.mz, 0.13) : M.mz;    // over een baard heen
  M.open.scale.set(breed * e, hoog * e, 1); M.open.position.z = voor + 0.006;
  M.tanden.scale.set((breed - 0.9) * e, (tand === 2 ? hoog - 1.1 : 1) * e, 1); M.tanden.position.set(0, -0.078 + (tand === 2 ? 0 : (hoog / 2 - 0.7) * e), voor + 0.011);
}
