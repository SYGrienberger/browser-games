// De eigen vechtregel van elk gebied. Wat hij doet: spel/strijd/terrein.js; hier waar hij geldt en hoe je hem uitlegt.
// Het Woud heeft er geen: daar leer je vechten. In de tent van Calvus en in de meeste missies binnenshuis past hij niet.
//   naam, icoon   in beeld (ui/pixel/terrein.js)
//   kort          één regel, voor het gevecht (schermen/ontmoeting.js) en bij de knop in het gevecht
//   tip           hoe je er iets aan hebt
export const TERREINEN = {
  arena: { naam: "De arena", icoon: "volk", kort: "Het publiek telt hier anderhalf keer zo zwaar.", tip: "Daag uit en wissel je aanvallen af: een volle meter geeft een kritieke treffer." },
  palissade: { naam: "Scherpe palen", icoon: "palen", kort: "Wie tegen de rand vliegt, raakt gewond en loopt mank.", tip: "Sta niet met je rug tegen de rand, en trap de ander erin." },
  modder: { naam: "Modder", icoon: "modder", kort: "In de modder kun je niet rennen en word je makkelijker geraakt.", tip: "Blijf aan de rand staan en laat de ander erin komen." },
  vuur: { naam: "Vuur", icoon: "vuur", kort: "Wie in het vuur aan de beurt komt, verliest leven.", tip: "Stap eruit, of trap de ander erin." },
  vloed: { naam: "Vloed", icoon: "golf", kort: "Het water komt op van beide kanten. Wie erin staat, wordt moe.", tip: "Zorg dat je in het midden staat voordat het hoog water is." },
  rots: { naam: "De hoge rots", icoon: "rots", kort: "Wie op de rots staat, raakt vaker en harder.", tip: "Wees er het eerst, of trap de ander eraf." },
  mist: { naam: "Mist", icoon: "mist", kort: "Komt en gaat. In de mist mis je vaak met een zware klap of een schot, en zie je niet wat hij van plan is.", tip: "Sla in de mist snel. Trekt hij op, haal dan zwaar uit." },
  gunst: { naam: "Gul volk", icoon: "brood", kort: "Het volk gooit brood in de ring. Wie er het eerst staat, krijgt leven en uithouding.", tip: "Ben je gewond, ga er dan op af. Is de ander dat, sta in de weg." },
  onweer: { naam: "Onweer", icoon: "onweer", kort: "Een vak licht op. Een ronde later slaat daar de bliksem in.", tip: "Stap opzij, of trap de ander terug naar die plek." },
};
const VAN = { noviomagus: "arena", castellum: "palissade", venen: "modder", dorp: "vuur", kust: "vloed", hoogland: "rots", rijn: "mist", colonia: "gunst", vetera: "onweer" };
const NIET = { vetera: [4] };                              // verhaalgevechten binnen
const MISSIES_MET = ["wacht", "koe", "lichtje", "put", "snoet", "fles", "mijnlicht", "waterval", "wolf", "veteranen"];

// Het terrein (id) van gevecht n in een gebied, of null. Een hinderlaag, overleven, raid of tweegevecht heeft er geen.
export function terreinBij(gebied, n) {
  const id = VAN[gebied] ?? null;
  if (n === "vrij") return id;
  if (Number.isInteger(n)) return NIET[gebied]?.includes(n) ? null : id;
  return n?.modus === "missie" && MISSIES_MET.includes(n.id) ? id : null;
}
