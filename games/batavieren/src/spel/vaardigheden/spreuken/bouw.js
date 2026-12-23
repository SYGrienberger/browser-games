// Een spreuk bouwen uit een recept. Een recept (de bestanden hiernaast, een per school) is alleen data:
//
//   naam, kort, tekst   zoals bij elke vaardigheid; wat hij doet, komt vanzelf achter de tekst (werking)
//   eis        wat je moet dragen (VOORWAARDEN, spel/kenmerken.js)
//   treft      "een" (standaard), "allen" (iedereen binnen r), "keten" (hij, en wie vlak bij hem staat), "strooi" (elke keer
//              een ander) of "zelf" (geen doelwit)
//   r, keer    tot hoeveel vakken ver; hoeveel klappen (samen even sterk als één)
//   d          schadesoort (SOORTEN); zone: waar hij valt; kans: trefkans (0.78)
//   heen, dwars, sloop, krit    om een schild heen; dwars door pantser; sloopt pantser; extra kans op kritiek
//   eerst      wat er gebeurt voor de klap        na    bij wie geraakt is        zelf    daarna, bij jezelf, raak of mis
//   mits       [voorwaarde, factor]   zoveel keer de schade als het klopt (MITS)
//   kost, af   uithouding (20) en afkoelen (4)
//   beeld      "vorm kleuren gebaar" (schermen/gevecht/animaties/move/vormen.js)
//   leer       waar je hem leert: { n } { missie } { vrij } { raid } of { rol: prijs } (data/moves.js)
//
// Hoe hard hij is, staat niet in het recept maar in kracht.js: dat meet scripts/balans/stel.js, zodat elke spreuk
// evenveel scheelt. Twee spreuken met dezelfde werking mag niet (scripts/check/spreuken.js).
import { EFFECT, MITS } from "./effecten.js";
import { KRACHT } from "./kracht.js";

const geest = (ik) => 1 + 0.02 * Math.min(10, Math.max(0, ik.charisma - 4));
const wapen = (m, R) => ({ ...m.ik.W, soort: "adem", delen: { [R.d]: 1 }, door: R.dwars ? 0.85 : 0.3, breek: R.sloop ? 2.5 : 0.5, schild: 0.4, krit: 0.06 + (R.krit ?? 0), verdoof: 0 });
const delen = (regel) => { const [naam, n] = regel.split(":"); return [naam, n === undefined ? undefined : +n]; };
const pas = (m, regels, doel, e, k = 1) => { for (const r of regels ?? []) { const [naam, n] = delen(r); if (m.ik.hp > 0 && (!doel || doel.hp > 0)) EFFECT[naam].doe(m, n, doel, e, k); } };

function doelen(m, R) {
  if (R.treft === "allen") return m.vijanden(R.r);
  if (R.treft === "keten") return [m.hij, ...m.vijanden().filter((v) => v !== m.hij && Math.abs(v.x - m.hij.x) <= 2)];
  return [m.hij];
}
function voerUit(m, R, kracht) {
  pas(m, R.eerst);
  if (R.treft !== "zelf") {
    const W = wapen(m, R), keer = R.keer ?? 1, stand = { focus: m.ik.focus ?? 0, reeks: m.ik.reeks ?? 0 };
    const raak = (doel, deel) => {
      if (doel.hp <= 0 || m.ik.hp <= 0) return;
      const f = !R.mits ? 1 : R.mits[0] === "gok" ? (m.R() < 0.5 ? R.mits[1] : 0.5) : MITS[R.mits[0]].als({ g: m.g, ik: m.ik, doel, stand, ver: m.afstand(doel) }) ? R.mits[1] : 1;
      const e = m.klap(doel, { W, maal: (kracht * f * deel * geest(m.ik)) / keer, kans: R.kans ?? 0.78, ...(R.zone ? { zone: R.zone } : {}), ...(R.heen ? { geenBlok: true } : {}) });
      if (e.raak) pas(m, R.na, doel, e);
    };
    if (R.treft === "strooi") for (let i = 0; i < keer; i++) { const wie = m.vijanden(R.r); if (wie.length) raak(wie[Math.floor(m.R() * wie.length)], 1); }
    else doelen(m, R).forEach((doel, i) => { for (let k = 0; k < keer; k++) raak(doel, R.treft === "keten" && i ? 0.6 : 1); });
  }
  pas(m, R.zelf, null, null, R.treft === "zelf" ? kracht : 1);
}
// Hoe graag de computer hem kiest: als hij nu iets oplevert.
function zin(m, R) {
  const { ik, hij, g } = m, zelf = (R.zelf ?? []).map((r) => r.split(":")[0]), leeg = 1 - ik.hp / ik.maxHp, moe = 1 - ik.sta / ik.maxSta;
  if (R.treft === "zelf") {
    if (zelf.includes("lading")) return ik.lading || (R.eerst && leeg > 0.7) ? 0 : 3.5;
    if (zelf.includes("hp")) return leeg > 0.25 ? 2 + leeg * 3 : 0;
    if (zelf.includes("sta")) return moe > 0.4 ? 2 + moe * 3 : 0;
    return zelf.includes("fris") ? (Object.values(ik.afkoel ?? {}).some((n) => n > 2) ? 2.5 : 0) : 2;
  }
  if (!R.mits || R.mits[0] === "gok") return 2.5;
  return MITS[R.mits[0]].als({ g, ik, doel: hij, stand: ik, ver: Math.abs(ik.x - hij.x) }) ? 4 : 1.2;
}

// ---- wat hij doet, in woorden: nooit iets anders dan het recept
const enEn = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} en ${l.at(-1)}` : l[0]);
const HOEVAAK = ["", "", "Twee", "Drie", "Vier", "Vijf"];
function werking(R) {
  const zin = [], woorden = (l, na) => (l ?? []).map((r) => { const [naam, n] = delen(r); return EFFECT[naam].tekst(n, na); });
  if (R.treft !== "zelf") {
    const wie = { allen: `Raakt iedereen tot ${R.r} ${R.r === 1 ? "vak" : "vakken"} ver`, keten: `Tot ${R.r} vakken ver, en springt over op wie vlakbij staat`, strooi: `Vijf keer, elke keer iemand anders binnen ${R.r} vakken` }[R.treft] ?? (R.r === 1 ? "Raakt wie naast je staat" : `Tot ${R.r} vakken ver`);
    const hoe = [R.heen && "om een schild heen", R.dwars && "dwars door pantser", R.sloop && "sloopt pantser", R.krit && "vaak kritiek", (R.kans ?? 0.78) > 0.9 && "bijna altijd raak", (R.kans ?? 0.78) < 0.65 && "mist vaker"].filter(Boolean);
    zin.push([wie, ...(R.keer && R.treft !== "strooi" ? [`${HOEVAAK[R.keer].toLowerCase()} klappen`] : []), ...hoe].join(", "));
    if (R.na) zin.push(`Wie geraakt is, ${enEn(woorden(R.na, true))}`);
    if (R.mits) zin.push(MITS[R.mits[0]].tekst);
  }
  const jij = [...woorden(R.eerst), ...woorden(R.zelf)];
  if (jij.length) zin.push(`Jij ${enEn(jij)}`);
  return `${zin.join(". ")}.`;
}

// kracht staat los op de vaardigheid, zodat scripts/balans/stel.js hem kan proberen
export const maak = (school, recepten) => Object.fromEntries(Object.entries(recepten).map(([id, R]) => { const V = {
  set: "spreuk", school, kenmerken: ["spreuk"], anim: "move", eis: R.eis, naam: R.naam, ...(R.kort ? { kort: R.kort } : {}), icoon: id,
  kost: R.kost ?? 20, afkoel: R.af ?? 4, bereik: R.treft === "zelf" ? null : () => R.r, uitleg: `${R.tekst} ${werking(R)}`, recept: R, kracht: KRACHT[id] ?? 1,
  ai: (m) => zin(m, R), doe: (m) => voerUit(m, R, V.kracht),
}; return [id, V]; }));
