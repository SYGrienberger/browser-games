// De proef van klippen.js en stijlen.js: zet een figuur in elke houding en slag, en meet of er iets door iets anders steekt.
import "./scherm.js";
import { Box3, Vector3 } from "three";
import { nieuw, steektIn, doorRok, zichtbaar } from "./klippen.js";
import { faal } from "../hulp.js";
import { WAPENS, WAPENSOORTEN, AFSTANDSWAPENS, ZONES } from "../../../src/spel/regels.js";
export const { buildFigure, LAYERS, POSES, applyPose, blendPose, walkPose, pakAfstand } = await import("../../../src/spel/figuur.js");
const { hangt } = await import("../../../src/spel/figuur/passen.js"), { aanvalVan, houdingOp } = await import("../../../src/spel/aanvallen.js"), { schotVan } = await import("../../../src/spel/aanvallen/schieten.js");

const VUIST = 0.16, PIXEL = 1 / 87, MAG = 2.5 * PIXEL;       // wat dieper zit dan een paar beeldpixels, zie je

const PAREN = [["wapen", ["romp", "hoofd", "benen", "armL", "bovenL", "armR", "bovenR", "schild"]], ["armR", ["romp", "hoofd", "benen", "armL", "schild"]], ["armL", ["romp", "hoofd", "benen"]],
  ["schild", ["romp", "hoofd", "benen", "bovenL", "bovenR"]], ["bovenR", ["hoofd"]], ["bovenL", ["hoofd"]]];

// de delen van een figuur; doek (mantel, rok) buigt mee en telt niet als pantser
function delen(r) {
  const los = new Set([r.weapon, r.shield, r.ver, r.koker, ...r.rokken, ...r.doeken.map((d) => d.o)]), met = (...o) => new Set([...los, ...o]);
  return {
    wapen: zichtbaar(r.weapon), schild: zichtbaar(r.shield), armR: zichtbaar(r.R.fo, los), armL: zichtbaar(r.L.fo, los), bovenR: zichtbaar(r.R.up, met(r.R.fo)), bovenL: zichtbaar(r.L.up, met(r.L.fo)),
    romp: zichtbaar(r.torso, met(r.R.sh, r.L.sh, r.head)), hoofd: zichtbaar(r.head, met(r.losHaar)), benen: [...zichtbaar(r.Rl.hip), ...zichtbaar(r.Ll.hip)],
  };
}
export const fout = new Map(); let gemeten = 0;
const meld = (wat, x, waar) => { if (x.diep <= MAG) return; const o = fout.get(wat); if (!o || o.diep < x.diep) fout.set(wat, { diep: x.diep, waar, keer: (o?.keer ?? 0) + 1 }); else o.keer++; };
function meet(r, D, houding, wie) {
  gemeten++; nieuw();
  if (!r.schiet?.inHand) for (const m of D.wapen) { const y = new Box3().setFromObject(m).min.y; meld(`wapen in de grond: ${houding}`, { diep: -y }, wie); }
  const vuist = [r.R, r.L].map((a) => a.hand.getWorldPosition(new Vector3())), mag = (q, a) => { const p = a.localToWorld(q.clone()); return vuist.every((h) => p.distanceTo(h) > VUIST); };       // in de vuist raakt een wapen de arm
  for (const [a, om] of r.schiet?.inHand ? PAREN.slice(1, 3) : PAREN) for (const b of om) if (D[a].length) meld(`${a} door ${b}: ${houding}`, steektIn(D[a], D[b], a === "wapen" && /^(arm|boven)/.test(b) ? { mag } : {}), wie);
}
// kuiten die onder de rok uit steken: naar achteren altijd, naar voren als het been gestrekt is
const kuiten = (r) => new Map([r.Rl, r.Ll].flatMap((l) => { const [a, b] = [l.knee, l.foot].map((o) => o.getWorldPosition(new Vector3())), recht = hangt(a, b) < 1; return zichtbaar(l.knee).map((m) => [m, recht]); }));
const rokken = (r, D, houding, wie) => { for (const o of r.rokken) if (o.geometry.type === "CylinderGeometry" && o.geometry.parameters.height > 0.1) meld(`been door rok: ${houding}`, doorRok(o, D.benen, r.hips, kuiten(r)), wie); };

const LOOK = { boven: { id: "tuniek" }, onder: { id: "broek" }, schoenen: { id: "laarzen" }, helm: { id: "galea" } }, CH = { huid: 2, lengte: 1, buik: 1, schouders: 1, spieren: 1 };
// { pantser: "lorica", wapen: "framea", ch: { buik: 2 } } wordt een figuur; een stijl telt als de klasse waar hij bij hoort
export const looks = (o) => Object.fromEntries(Object.entries(o).map(([k, id]) => { const als = LAYERS[k].items[id]?.als; return [k, als ? { id: als, stijl: id } : { id }]; }));
export const figuur = ({ ch, ...o }) => { const r = buildFigure({ ch: { ...CH, ...ch }, ...LOOK, ...looks(o) }); return [r, delen(r), Object.entries({ ...ch, ...o }).map(([k, v]) => `${k} ${v}`).join(", ")]; };
export function slagen([r, D, wie], wapen, schild, { stappen = 6, zones = Object.keys(ZONES), rok = false } = {}) {
  const cat = WAPENS[wapen].cat, gezien = new Set();
  for (const a of ["snel", "normaal", "zwaar", ...WAPENSOORTEN[cat], ...(schild ? ["schildstoot"] : []), "stormram"]) for (const zone of zones) for (const keer of [0, 1]) {
    const std = ["snel", "normaal", "zwaar"].includes(a), S = aanvalVan({ cat, wapen, soort: std ? a : "zwaar", vaardigheid: std ? null : a, zone, keer, schild }), wat = `${S.id} op ${zone}`;
    if (gezien.has(wat)) continue; gezien.add(wat);
    for (let i = 1; i <= stappen; i++) { const t = (S.k.at(-1)[0] * i) / stappen; applyPose(r, houdingOp(S, t > S.raak ? t + S.stop : t, POSES.staan)); meet(r, D, wat, `${wie}, na ${t.toFixed(2)} s`); if (rok) rokken(r, D, wat, wie); }
  }
}
export function houdingen([r, D, wie]) {
  for (const [naam, P] of Object.entries(POSES)) for (const t of [0.5, 1]) { applyPose(r, blendPose(POSES.staan, P, t)); const h = t < 1 ? `half ${naam}` : naam; meet(r, D, h, wie); rokken(r, D, h, wie); }
  for (let i = 0; i < 4; i++) { applyPose(r, walkPose(POSES.staan, (i * Math.PI) / 2)); meet(r, D, "lopen", wie); rokken(r, D, "lopen", wie); }
}
// een afstandswapen: door het hele schot heen
export function schieten(f, klasse) {
  const S = schotVan(klasse, AFSTANDSWAPENS[klasse].cat); pakAfstand(f[0], true); const D = delen(f[0]);
  for (let i = 1; i <= 10; i++) { applyPose(f[0], houdingOp(S, (S.duur * i) / 10, POSES.staan)); meet(f[0], D, S.id, `${f[2]}, na ${((S.duur * i) / 10).toFixed(2)} s`); }
}
// mag: zoveel beeldpixels mag een enkele stand ernaast zitten (de stijlen: iets ruimer, want er zit versiering op)
export function uitslag(mag = 0) {
  if (process.env.KLIPPEN) console.log(`  ${gemeten} houdingen gemeten`);
  for (const [wat, { diep, waar, keer }] of [...fout].filter(([, o]) => o.diep > mag * PIXEL).sort((a, b) => b[1].diep - a[1].diep)) faal(`${wat}: ${Math.round(diep / PIXEL)} beeldpixels diep (${waar}; ${keer} keer)`);
}
