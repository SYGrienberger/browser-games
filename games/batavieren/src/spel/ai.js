// Hoe een computerstrijder kiest. kiesActie geeft een actie ({ type, doel }) voor strijder id.
// Hij gebruikt alleen g.rndAi (niet de worpen van het gevecht), zodat de server en andere spelers
// precies dezelfde keuzes zien als ze het gevecht naspelen (naspel.js).
//
// Gedrag van een strijder aanpassen kan later met een "brein" per strijder (bazen, monsters):
// dan kiest kiesActie hier het brein van de strijder en valt terug op dit standaardgedrag.
import { AANVALLEN } from "./regels.js";
import { opties, afstand, vijanden, dichtste, gunst } from "./strijd.js";

// Op wie gaat hij af? Wie al binnen bereik staat en het zwakst is; anders de dichtstbijzijnde.
export function kiesDoel(g, ik) {
  const binnen = vijanden(g, ik).filter((v) => afstand(ik, v) <= ik.W.bereik).sort((p, q) => p.hp - q.hp);
  return binnen[0] ?? dichtste(g, ik);
}

export function kiesActie(g, id, R = g.rndAi) {
  const ik = g.s[id], hij = kiesDoel(g, ik);
  if (!hij) return { type: "verdedig" };
  const o = opties(g, id, hij.id), doe = (type) => ({ type, doel: hij.id });
  if (afstand(ik, hij) > ik.W.bereik) {
    if (ik.sta < 12) return doe("rust");
    if (gunst(g, ik) < -0.4 && R() < 0.35) return doe("uitdagen");
    if (o.renvooruit.mag && ik.sta > 30 && R() < 0.6) return doe("renvooruit");
    return doe(o.vooruit.mag ? "vooruit" : "rust");
  }
  if (ik.sta < 10) return doe(R() < 0.5 ? "verdedig" : "rust");
  // met een lang wapen: de ander eerst wegtrappen
  if (o.schop.mag && ik.W.bereik > 1 && R() < 0.4) return doe("schop");
  const kansen = [
    ["schop", hij.verdedigt ? 2 : 0.6],
    ...Object.keys(AANVALLEN).map((a) => [a, { snel: 3, normaal: 4, zwaar: hij.hp < hij.maxHp * 0.35 ? 4 : 2 }[a] ?? 2]),
    ["verdedig", ik.hp < ik.maxHp * 0.35 ? 2.5 : 1], ["uitdagen", gunst(g, ik) > 0.7 ? 0.2 : 0.7],
  ].filter(([a]) => o[a].mag);
  let t = R() * kansen.reduce((s, [, n]) => s + n, 0);
  for (const [a, n] of kansen) if ((t -= n) <= 0) return doe(a);
  return doe("verdedig");
}
