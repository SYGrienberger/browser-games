// Niets steekt door iets anders heen: in elke houding, slag en elk schot blijven armen, wapen en schild buiten het lijf,
// het pantser, het hoofd en de benen, en blijft een been achter zijn rok. Dat regelt src/spel/figuur/botsen.js; hier
// meten we het na aan de echte vormen (hulp/klipproef.js). De stijlen per gebied: stijlen.js. Meer zien: KLIPPEN=alles node scripts/check.js klippen
import "./hulp/scherm.js";
import { WAPENS, AFSTANDSWAPENS } from "../../src/spel/regels.js";
import { LAYERS, figuur, slagen, houdingen, schieten, uitslag } from "./hulp/klipproef.js";
import { BUIK, SPIEREN, SCHOUDERS, LENGTE } from "../../src/spel/figuur/maten.js";

const ids = (slot) => Object.entries(LAYERS[slot].items).filter(([, m]) => !m.als).map(([id]) => id);
const PROEF = ["framea", "spatha", "bijl", "knots"], RUW = { stappen: 8, zones: ["romp", "benen"] };
for (const wapen of ids("wapen").filter((w) => WAPENS[w])) for (const schild of ["geen", "rond"]) { const f = figuur({ pantser: "lorica", wapen, schild }); houdingen(f); slagen(f, wapen, schild !== "geen", { stappen: PROEF.includes(wapen) ? 12 : 5, zones: PROEF.includes(wapen) ? undefined : ["romp"] }); }
for (const pantser of ids("pantser")) for (const wapen of PROEF) { const f = figuur({ pantser, wapen, armen: "manica" }); houdingen(f); slagen(f, wapen, false, { ...RUW, rok: wapen === "framea" }); }
for (const schild of ids("schild")) for (const wapen of ["framea", "bijl"]) { const f = figuur({ pantser: "malien", wapen, schild }); houdingen(f); slagen(f, wapen, true, RUW); }
for (const [veld, L] of Object.entries({ buik: BUIK, spieren: SPIEREN, schouders: SCHOUDERS, lengte: LENGTE })) for (const i of L.keys()) for (const wapen of ["framea", "spatha"]) { const f = figuur({ ch: { [veld]: i }, pantser: "lorica", wapen }); houdingen(f); slagen(f, wapen, false, { ...RUW, stappen: 5 }); }
for (const helm of ids("helm")) { const f = figuur({ helm, wapen: "bijl" }); slagen(f, "bijl", false, RUW); }
for (const afstand of ids("afstand").filter((a) => AFSTANDSWAPENS[a])) for (const pantser of ["lorica", "gewaad"]) {
  schieten(figuur({ pantser, wapen: "framea", schild: "rond", afstand }), afstand);
}
uitslag();
