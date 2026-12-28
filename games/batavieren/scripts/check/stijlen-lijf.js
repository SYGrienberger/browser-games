// De stijlen per gebied die je aan je lijf draagt (spel/figuur/stijl/): pantser, armen, benen, helmen en schilden blijven in
// elke houding en slag vrij van het wapen en van elkaar. De tabel en de wapens: stijlen.js.
import "./hulp/scherm.js";
import { LAYERS, figuur, houdingen, slagen, uitslag } from "./hulp/klipproef.js";

const RUW = { stappen: 6, zones: ["romp", "benen"] }, stijl = (slot) => Object.entries(LAYERS[slot].items).filter(([, m]) => m.als).map(([id]) => id);
for (const pantser of stijl("pantser")) for (const wapen of ["framea", "spatha"]) { const f = figuur({ pantser, wapen, armen: "manica" }); houdingen(f); slagen(f, wapen, false, { ...RUW, rok: wapen === "framea" }); }
for (const schild of stijl("schild")) { const f = figuur({ pantser: "malien", wapen: "framea", schild }); houdingen(f); slagen(f, "framea", true, RUW); }
for (const slot of ["armen", "benen", "onder", "schoenen"]) for (const id of stijl(slot)) { const f = figuur({ pantser: "lorica", wapen: "bijl", [slot]: id }); houdingen(f); slagen(f, "bijl", false, { stappen: 5, zones: ["romp"] }); }
for (const helm of stijl("helm")) slagen(figuur({ helm, wapen: "bijl" }), "bijl", false, RUW);
uitslag(3.5);
