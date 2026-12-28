// Niets steekt door iets anders heen: in elke houding, slag en elk schot blijven armen, wapen en schild buiten het lijf,
// het pantser, het hoofd en de benen, en blijft een been achter zijn rok. Dat regelt src/spel/figuur/botsen.js; hier
// meten we het na aan de echte vormen. Meer zien: KLIPPEN=alles node scripts/check.js klippen
import "./hulp/scherm.js";
import { Box3, Vector3 } from "three";
import { nieuw, steektIn, doorRok, zichtbaar } from "./hulp/klippen.js";
import { faal } from "./hulp.js";
import { WAPENS, WAPENSOORTEN, AFSTANDSWAPENS, ZONES } from "../../src/spel/regels.js";
const { buildFigure, LAYERS, POSES, BUIK, SPIEREN, SCHOUDERS, LENGTE, applyPose, blendPose, walkPose, pakAfstand } = await import("../../src/spel/figuur.js");
const { hangt } = await import("../../src/spel/figuur/passen.js"), { aanvalVan, houdingOp } = await import("../../src/spel/aanvallen.js"), { schotVan } = await import("../../src/spel/aanvallen/schieten.js");

const PIXEL = 1 / 87, MAG = 2.5 * PIXEL;       // wat dieper zit dan een paar beeldpixels, zie je
const ids = (slot) => Object.keys(LAYERS[slot].items), VUIST = 0.16;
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
const fout = new Map(); let gemeten = 0;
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
const figuur = ({ ch, ...o }) => { const r = buildFigure({ ch: { ...CH, ...ch }, ...LOOK, ...Object.fromEntries(Object.entries(o).map(([k, id]) => [k, { id }])) }); return [r, delen(r), Object.entries({ ...ch, ...o }).map(([k, v]) => `${k} ${v}`).join(", ")]; };
function slagen([r, D, wie], wapen, schild, { stappen = 6, zones = Object.keys(ZONES), rok = false } = {}) {
  const cat = WAPENS[wapen].cat, gezien = new Set();
  for (const a of ["snel", "normaal", "zwaar", ...WAPENSOORTEN[cat], ...(schild ? ["schildstoot"] : []), "stormram"]) for (const zone of zones) for (const keer of [0, 1]) {
    const std = ["snel", "normaal", "zwaar"].includes(a), S = aanvalVan({ cat, wapen, soort: std ? a : "zwaar", vaardigheid: std ? null : a, zone, keer, schild }), wat = `${S.id} op ${zone}`;
    if (gezien.has(wat)) continue; gezien.add(wat);
    for (let i = 1; i <= stappen; i++) { const t = (S.k.at(-1)[0] * i) / stappen; applyPose(r, houdingOp(S, t > S.raak ? t + S.stop : t, POSES.staan)); meet(r, D, wat, `${wie}, na ${t.toFixed(2)} s`); if (rok) rokken(r, D, wat, wie); }
  }
}
function houdingen([r, D, wie]) {
  for (const [naam, P] of Object.entries(POSES)) for (const t of [0.5, 1]) { applyPose(r, blendPose(POSES.staan, P, t)); const h = t < 1 ? `half ${naam}` : naam; meet(r, D, h, wie); rokken(r, D, h, wie); }
  for (let i = 0; i < 4; i++) { applyPose(r, walkPose(POSES.staan, (i * Math.PI) / 2)); meet(r, D, "lopen", wie); rokken(r, D, "lopen", wie); }
}

const PROEF = ["framea", "spatha", "bijl", "knots"], RUW = { stappen: 8, zones: ["romp", "benen"] };
for (const wapen of ids("wapen").filter((w) => WAPENS[w])) for (const schild of ["geen", "rond"]) { const f = figuur({ pantser: "lorica", wapen, schild }); houdingen(f); slagen(f, wapen, schild !== "geen", { stappen: PROEF.includes(wapen) ? 12 : 5, zones: PROEF.includes(wapen) ? undefined : ["romp"] }); }
for (const pantser of ids("pantser")) for (const wapen of PROEF) { const f = figuur({ pantser, wapen, armen: "manica" }); houdingen(f); slagen(f, wapen, false, { ...RUW, rok: wapen === "framea" }); }
for (const schild of ids("schild")) for (const wapen of ["framea", "bijl"]) { const f = figuur({ pantser: "malien", wapen, schild }); houdingen(f); slagen(f, wapen, true, RUW); }
for (const [veld, L] of Object.entries({ buik: BUIK, spieren: SPIEREN, schouders: SCHOUDERS, lengte: LENGTE })) for (const i of L.keys()) for (const wapen of ["framea", "spatha"]) { const f = figuur({ ch: { [veld]: i }, pantser: "lorica", wapen }); houdingen(f); slagen(f, wapen, false, { ...RUW, stappen: 5 }); }
for (const helm of ids("helm")) { const f = figuur({ helm, wapen: "bijl" }); slagen(f, "bijl", false, RUW); }
for (const afstand of ids("afstand").filter((a) => AFSTANDSWAPENS[a])) for (const pantser of ["lorica", "gewaad"]) {
  const f = figuur({ pantser, wapen: "framea", schild: "rond", afstand }), S = schotVan(afstand, AFSTANDSWAPENS[afstand].cat); pakAfstand(f[0], true); const D = delen(f[0]);
  for (let i = 1; i <= 10; i++) { applyPose(f[0], houdingOp(S, (S.duur * i) / 10, POSES.staan)); meet(f[0], D, S.id, `${f[2]}, na ${((S.duur * i) / 10).toFixed(2)} s`); }
}

if (process.env.KLIPPEN) console.log(`  ${gemeten} houdingen gemeten`);
for (const [wat, { diep, waar, keer }] of [...fout].sort((a, b) => b[1].diep - a[1].diep)) faal(`${wat}: ${Math.round(diep / PIXEL)} beeldpixels diep (${waar}; ${keer} keer)`);
