// Het terrein: elk gebied heeft één eigen regel, die voor iedereen in het gevecht hetzelfde werkt. Welke bij welk
// gebied hoort en hoe hij heet: data/terrein.js. De opzet van een gevecht zegt welk terrein het is (opzet.terrein);
// g.terrein is de stand nu: { id, vakken: [{ x, soort }], mist? } plus de getallen uit TERREIN.
//
//   arena      het publiek telt zwaarder
//   palissade  wie tegen de muur vliegt, raakt gewond en mank
//   modder     een strook in het midden: je kunt er niet rennen en bent makkelijker te raken
//   vuur       twee vakken branden: wie er aan de beurt komt, verliest leven
//   vloed      het water komt op van beide kanten: wie erin staat, verliest uithouding
//   rots       wie op het middelste vak staat, raakt vaker en harder
//   mist       komt en gaat: een zware klap en een schot raken dan veel slechter, een snelle klap net zo goed
//   gunst      het volk gooit iets lekkers in de ring: wie er het eerst staat, krijgt leven en uithouding
//   onweer     een vak licht op; een ronde later slaat daar de bliksem in
//
// Het terrein zelf slaat niemand neer: er blijft altijd 1 leven over. Hier staat wat ervan te zien en te rekenen is;
// wat het doet (per beurt en per ronde), staat in terreinwerk.js. Toeval komt uit g.rndVeld, zodat de worpen van het
// gevecht en de keuzes van de computer niet verschuiven.
import { afgeleid } from "../toeval.js";
import { REN } from "../regels.js";
import { richting, ruimteVoor, ruimteAchter, strijders, overeind } from "./veld.js";

export const TERREIN = {
  arena: { publiek: 1.5 },
  palissade: { muur: 0.06 },                              // deel van je leven, boven op de gewone tik
  modder: { breed: 3, kans: 0.1 },
  vuur: { schade: 0.06 },
  vloed: { vanaf: 4, om: 3, droog: 7, moe: 6 },           // vanaf ronde 4, elke 3 ronden een vak verder
  rots: { kans: 0.1, schade: 1.15 },
  mist: { per: 4, dicht: 2, kans: { zwaar: -0.2, normaal: -0.1, schiet: -0.25 } },   // van elke 4 ronden zijn er 2 mistig
  gunst: { per: 3, hp: 0.1, sta: 20 },
  onweer: { per: 2, schade: 0.1, moe: 10 },
};
const GEVAAR = ["vuur", "water", "bliksem"];

export function maakTerrein(id, baan, seed) {
  if (!Object.hasOwn(TERREIN, id)) throw new Error(`onbekend terrein ${id}`);
  const m = Math.floor(baan / 2), rij = (soort, ...xs) => xs.map((x) => ({ x, soort }));
  const vakken = id === "modder" ? rij("modder", m - 1, m, m + 1) : id === "vuur" ? rij("vuur", m - 2, m + 2) : id === "rots" ? rij("rots", m) : [];
  return { terrein: { ...structuredClone(TERREIN[id]), id, vakken }, rndVeld: afgeleid(seed, 2) };
}

// Staat ik (met al zijn vakken) op iets van deze soort?
export const staatOp = (g, ik, soort, x = ik.x) => !!g.terrein?.vakken.some((v) => v.soort === soort && v.x >= x && v.x < x + (ik.grootte ?? 1));
export const inGevaar = (g, ik, x = ik.x) => GEVAAR.some((s) => staatOp(g, ik, s, x));
// een groot monster voelt niets van modder
export const vastIn = (g, ik) => (ik.grootte ?? 1) === 1 && staatOp(g, ik, "modder");

// Waar je uitkomt als je rent: tot 3 vakken, maar in de modder loop je vast.
export function renNaar(g, ik, vooruit) {
  const stap = (vooruit ? 1 : -1) * richting(ik), n = Math.min(REN.vakken, vooruit ? ruimteVoor(g, ik) : ruimteAchter(g, ik));
  let x = ik.x;
  for (let i = 0; i < n; i++) { x += stap; if ((ik.grootte ?? 1) === 1 && staatOp(g, ik, "modder", x)) break; }
  return x;
}

export function terreinKans(g, ik, hij, soort) {
  const T = g.terrein; if (!T) return 0;
  return (vastIn(g, hij) ? T.kans : 0) + (staatOp(g, ik, "rots") ? T.kans : 0) + (T.mist ? T.kans[soort] ?? 0 : 0);
}
export const terreinSchade = (g, ik) => (staatOp(g, ik, "rots") ? g.terrein.schade : 1);

// ---- wat de computer ermee doet (ai.js): weg uit het gevaar, of naar iets goeds toe. Geeft een actie of null.
export function terreinZet(g, ik, o, R) {
  if (!g.terrein?.vakken.length) return null;
  const d = richting(ik), naar = { vooruit: ik.x + d, terug: ik.x - d, renvooruit: renNaar(g, ik, true), renterug: renNaar(g, ik, false) };
  const zetten = Object.keys(naar).filter((t) => o[t]?.mag && naar[t] !== ik.x);
  if (inGevaar(g, ik)) { const t = zetten.find((z) => !inGevaar(g, ik, naar[z])); return t && R() < (g.terrein.id === "vloed" ? 0.25 : 0.6) ? t : null; }
  const wil = zetten.find((z) => staatOp(g, ik, "gunst", naar[z]) || (staatOp(g, ik, "rots", naar[z]) && !staatOp(g, ik, "rots")));
  return wil && !inGevaar(g, ik, naar[wil]) && R() < 0.4 ? wil : null;
}
// × hoe graag hij iets doet: snel in de mist, en trappen als er achter de ander iets naars ligt
export function terreinZin(g, ik, hij) {
  const T = g.terrein; if (!T) return {};
  if (T.mist) return { snel: 2, zwaar: 0.4, schiet: 0.3 };
  const x = Math.max(0, Math.min(g.baan - 1, hij.x + 2 * richting(ik)));
  const naar = T.muur ? hij.x + 2 * richting(ik) !== x : inGevaar(g, hij, x) || staatOp(g, hij, "rots");
  return naar && (hij.grootte ?? 1) === 1 ? { schop: 2.5 } : {};
}
export const levenden = (g) => strijders(g).filter(overeind);
