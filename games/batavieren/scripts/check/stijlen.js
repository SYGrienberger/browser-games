// De stijlen per gebied (data/stijlen.js, spel/figuur/stijl/): van elke soort zijn er minstens twintig echt verschillende
// modellen, elke stijl uit de tabel bestaat, elk model wordt ergens gedragen, en elk item en elke mens heeft zijn stijl. De
// wapens steken nergens doorheen; het pantser, de helmen en de schilden: stijlen-lijf.js.
import "./hulp/scherm.js";
import { faal } from "./hulp.js";
import { LAYERS, buildFigure, figuur, houdingen, slagen, schieten, uitslag } from "./hulp/klipproef.js";
import { STREEK, EIGEN, stijlUit, stijlVan } from "../../src/data/stijlen.js";
import { ITEMS } from "../../src/data/items.js";
import { WAPENS } from "../../src/spel/regels.js";

const MIN = 20, SMID = { speer: "wapen", zwaard: "wapen", knots: "wapen", bijl: "wapen", helm: "helm", borst: "pantser", armen: "armen", benen: "benen", schild: "schild" };
const model = (slot, id) => LAYERS[slot].items[id], NIETS = ["geen", "bloot", "blootsvoets"];

// hoeveel modellen per soort (gewoon + stijl); twee modellen met precies dezelfde vorm tellen als één
{
  const vorm = (slot, id, m) => { const r = buildFigure({ [slot]: m.als ? { id: m.als, stijl: id } : { id } }); let t = ""; r.root.traverse((o) => { if (o.isMesh) { const p = o.geometry.attributes.position; o.updateWorldMatrix(true, false); let s = 0; for (let i = 0; i < p.array.length; i++) s += p.array[i] * ((i % 7) + 1); if (!Number.isFinite(s)) faal(`stijl ${slot} ${id}: kapotte vorm`); t += `${o.material.userData?.map ? "m" : ""}${p.count}:${s.toFixed(4)}:${o.matrixWorld.elements.map((e) => e.toFixed(3)).join()};`; } }); return t; };
  const per = {};
  for (const [slot, L] of Object.entries(LAYERS)) if (slot !== "haar" && slot !== "baard") for (const [id, m] of Object.entries(L.items)) if (!NIETS.includes(id)) {
    const klasse = m.als ?? id, soort = slot === "wapen" ? WAPENS[klasse]?.cat : slot === "pantser" && klasse === "gewaad" ? null : slot; if (!soort) continue;
    const v = vorm(slot, id, m), al = (per[soort] ??= new Map()).get(v); if (al) faal(`stijlen: ${soort} ${id} ziet er net zo uit als ${al}`); per[soort].set(v, id);
  }
  for (const [soort, m] of Object.entries(per)) if (m.size < MIN) faal(`stijlen: maar ${m.size} modellen voor ${soort}, het moeten er ${MIN} zijn`);
}
// de tabel
const gebruikt = new Set(), noteer = (slot, id, wat) => { if (!model(slot, id)) faal(`stijlen: ${wat} noemt ${slot} "${id}", dat model bestaat niet`); gebruikt.add(`${slot}/${id}`); };
for (const [gebied, G] of Object.entries(STREEK)) for (const [soort, rij] of Object.entries(G)) {
  if (soort === "mens") { for (const [klasse, id] of Object.entries(rij)) if (!Object.keys(LAYERS).some((s) => model(s, klasse) && model(s, id))) faal(`stijlen: ${gebied}.mens.${klasse} "${id}" is geen model in dezelfde laag`); continue; }
  if (SMID[soort] && rij.length !== 3) faal(`stijlen: ${gebied}.${soort} moet er drie hebben (A, B, C)`);
  for (const id of Object.values(rij).flat()) noteer(SMID[soort] ?? soort, id, `STREEK.${gebied}.${soort}`);
}
for (const id of Object.keys(EIGEN)) if (!ITEMS.some((i) => i.id === id)) faal(`stijlen: EIGEN noemt item "${id}", dat bestaat niet`);
for (const i of ITEMS) { if (!i.look.stijl) faal(`item ${i.id} heeft geen stijl`); noteer(i.slot, i.look.stijl, `item ${i.id}`); }
for (const [slot, L] of Object.entries(LAYERS)) for (const [id, m] of Object.entries(L.items)) if (m.als && !gebruikt.has(`${slot}/${id}`)) faal(`stijlen: niemand draagt ${slot} ${id} (data/stijlen.js)`);
// kiezen: een persoon houdt zijn klasse, en vrij spel blijft bij de modellen van het gebied
if (stijlVan("helm", { id: "galea" }, "venen") !== "dwarskam" || stijlVan("helm", { id: "galea" }, "venen", true) !== "reigerhelm") faal("stijlen: een Romein in de Venen hoort zijn eigen galea te houden, een item niet");
if (stijlVan("boven", { id: "bloot" }, "kust") || stijlVan("helm", { id: "brons" }, undefined)) faal("stijlen: zonder kleren of zonder streek hoort er geen stijl te zijn");
for (const g of Object.keys(STREEK)) for (const [slot, id] of [["wapen", "gladius"], ["helm", "kap"], ["mantel", "mantel"], ["schoenen", "laarzen"]]) for (let r = 0; r < 1; r += 0.1) { const s = stijlUit(slot, { id }, g, r); if (s && !model(slot, s)) faal(`stijlen: vrij spel kiest ${slot} "${s}" in ${g}, dat bestaat niet`); }

// elk wapen in elke houding en slag
for (const [id, m] of Object.entries(LAYERS.wapen.items)) if (m.als) { const f = figuur({ pantser: "lorica", wapen: id }); houdingen(f); slagen(f, m.als, false, { stappen: 5, zones: ["romp"] }); }
for (const [id, m] of Object.entries(LAYERS.afstand.items)) if (m.als) schieten(figuur({ pantser: "lorica", wapen: "framea", schild: "rond", afstand: id }), m.als);
uitslag(3.5);
