// Hoe een computerstrijder kiest. kiesActie geeft een actie ({ type, doel }) voor strijder id.
// Hij gebruikt alleen g.rndAi (niet de worpen van het gevecht), zodat de server en andere spelers
// precies dezelfde keuzes zien als ze het gevecht naspelen (naspel.js).
//
// Elke strijder heeft een brein (strijder.brein, een id uit BREINEN): gewichten bovenop het
// standaardgedrag. Een baas kan in een nieuwe fase van brein wisselen (zie fases in regels.js).
// Vaardigheden doen vanzelf mee: hoe graag zegt de vaardigheid zelf (ai in vaardigheden.js).
import { AANVALLEN } from "./regels.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { opties, afstand, vijanden, dichtste, gunst } from "./strijd.js";

// Gewichten per actie (× het standaardgewicht; 0 = nooit). vaardigheid: × alle vaardigheden.
//   doelwit: "zwakste" (binnen bereik de zwakste, standaard) of "sterkste" (een beest op de grootste)
export const BREINEN = {
  standaard: {},
  woest: { zwaar: 2, normaal: 1.2, verdedig: 0.3, rust: 0.5, vaardigheid: 1.5, uitdagen: 0.3 },
  voorzichtig: { verdedig: 2.5, snel: 1.5, zwaar: 0.5, schop: 1.5 },
  showman: { uitdagen: 3, zwaar: 1.3 },
  beest: { uitdagen: 0, schop: 0, verdedig: 0.4, vaardigheid: 2, doelwit: "sterkste" },
};
// staat de ander open (hij miste), dan liever hard erop en niet afwachten
const OPEN_ERBIJ = { zwaar: 1.8, normaal: 1.2, verdedig: 0.5, uitdagen: 0.5 };
const brein = (ik) => BREINEN[ik.brein] ?? BREINEN.standaard;
const gewicht = (B, a, n) => n * (B[a] ?? (VAARDIGHEDEN[a] ? B.vaardigheid ?? 1 : 1));

// Op wie gaat hij af? Binnen bereik de zwakste (of sterkste); anders de dichtstbijzijnde.
export function kiesDoel(g, ik) {
  const binnen = vijanden(g, ik).filter((v) => afstand(ik, v) <= ik.W.bereik).sort((p, q) => p.hp - q.hp);
  if (brein(ik).doelwit === "sterkste") binnen.reverse();
  return binnen[0] ?? dichtste(g, ik);
}

export function kiesActie(g, id, R = g.rndAi) {
  const ik = g.s[id], hij = kiesDoel(g, ik), B = brein(ik);
  if (!hij) return { type: "verdedig" };
  const o = opties(g, id, hij.id), doe = (type) => ({ type, doel: hij.id });
  // vaardigheden die nu kunnen, met hun eigen gewicht (een vaardigheid zonder doelwit of met een
  // groter bereik kan ook al van verder weg)
  const vaard = Object.entries(o).filter(([, x]) => x.vaardigheid && x.mag)
    .map(([v]) => [v, gewicht(B, v, VAARDIGHEDEN[v].ai?.({ g, ik, hij, vijanden: (b = Infinity) => vijanden(g, ik).filter((x) => afstand(ik, x) <= b) }) ?? 2.5)])
    .filter(([, n]) => n > 0);
  const kies = (lijst) => {
    lijst = lijst.filter(([a, n]) => n > 0 && o[a]?.mag);
    let t = R() * lijst.reduce((s, [, n]) => s + n, 0);
    for (const [a, n] of lijst) if ((t -= n) <= 0) return doe(a);
    return null;
  };
  if (afstand(ik, hij) > ik.W.bereik) {
    if (vaard.length && R() < 0.5) return kies(vaard);
    if (ik.sta < 12) return doe(o.rust.mag ? "rust" : "verdedig");
    if (gunst(g, ik) < -0.4 && o.uitdagen.mag && (B.uitdagen ?? 1) > 0 && R() < 0.35) return doe("uitdagen");
    if (o.renvooruit.mag && ik.sta > 30 && R() < 0.6) return doe("renvooruit");
    return doe(o.vooruit.mag ? "vooruit" : "rust");
  }
  if (ik.sta < 10) return doe(R() < 0.5 ? "verdedig" : "rust");
  // met een lang wapen: de ander eerst wegtrappen
  if (o.schop.mag && ik.W.bereik > 1 && (B.schop ?? 1) > 0 && R() < 0.4) return doe("schop");
  const basis = [
    ["schop", hij.verdedigt ? 2 : 0.6],
    ...Object.keys(AANVALLEN).map((a) => [a, { snel: 3, normaal: 4, zwaar: hij.hp < hij.maxHp * 0.35 ? 4 : 2 }[a] ?? 2]),
    ["verdedig", ik.hp < ik.maxHp * 0.35 ? 2.5 : 1], ["uitdagen", gunst(g, ik) > 0.7 ? 0.2 : 0.7],
  ].map(([a, n]) => [a, gewicht(B, a, n) * (hij.open ? OPEN_ERBIJ[a] ?? 1 : 1)]);
  return kies([...basis, ...vaard]) ?? doe("verdedig");
}
