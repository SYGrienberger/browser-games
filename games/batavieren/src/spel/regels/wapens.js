// Schadesoorten en wapens.
// Schadesoorten. Een klap bestaat uit delen (wapen.delen, samen 1) en elk stuk pantser of kleding
// heeft per soort een bescherming (weer, 0 tot MAX_WEER): dat deel van een klap van die soort houdt het tegen.
// Een nieuwe soort (vuur, ijs, gif …) = een regel hier, plus delen/weer in de data die hem hebben.
// Pantser zonder weerstand tegen een soort houdt daar niks van tegen; daar zit de strategie.
// bijzonder: een soort die je alleen bij sommige vijanden tegenkomt (de winkel toont hem alleen als
// een stuk er iets tegen doet).
export const SOORTEN = {
  snij: { naam: "Snijden", kort: "Snij", uitleg: "Hakken en snijden: zwaarden en bijlen. Metaal houdt het goed tegen." },
  doorboor: { naam: "Doorboren", kort: "Prik", uitleg: "Steken met een punt: speren en dolken. Gaat tussen ringen en lagen door." },
  stomp: { naam: "Stomp", kort: "Stomp", uitleg: "Slaan: knotsen, hamers, vuisten. Gaat door metaal heen; dik gewatteerd vangt het op." },
  vuur: { naam: "Vuur", kort: "Vuur", bijzonder: true, uitleg: "Vlammen: van draken en ander ongedierte. Metaal houdt het nauwelijks tegen, dik vel en wol een beetje." },
};

// Wapens per soort (cat):
//   speer  lang bereik (2 vakken), snijdend, gewone schade
//   zwaard hogere schade, maar pantser houdt snijwerk goed tegen (mes: kort en vaak kritiek)
//   knots  minder schade, maar stomp: gaat door pantser heen, sloopt het en komt beter door een schild
//   bijl   ertussenin
// delen: uit welke schadesoorten (SOORTEN) een klap bestaat, samen 1
// door: deel van het pantser dat genegeerd wordt (armor piercing)
// breek: × de ruwe schade die van de stevigheid van het pantser af gaat (armor knocking; zwaard ±0,6,
//   knots ±2: een knots slaat pantser in een paar klappen kapot); schild: deel van een blok dat het wapen breekt
// krit: kans op een kritieke treffer, verdoof: kans dat de ander een beurt overslaat
export const WAPENS = {
  geen: { naam: "Vuisten", cat: "vuist", schade: [2, 4], bereik: 1, soort: "steek", delen: { stomp: 1 }, door: 0, breek: 0.4, schild: 0, krit: 0.03, verdoof: 0.04 },
  // het woud: hout met steen (spel/figuur/stenen.js)
  steenspeer: { naam: "Steenspeer", cat: "speer", schade: [6, 10], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.05, breek: 0.8, schild: 0, krit: 0.04, verdoof: 0.02 },
  everspies: { naam: "Everspies", cat: "speer", schade: [6, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.1, breek: 1, schild: 0, krit: 0.05, verdoof: 0.03 },
  steenmes: { naam: "Vuurstenen mes", cat: "zwaard", schade: [7, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.2, breek: 0.6, schild: 0, krit: 0.1, verdoof: 0.01 },
  knuppel: { naam: "Knuppel", cat: "knots", schade: [6, 9], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.05, breek: 1.8, schild: 0.3, krit: 0.04, verdoof: 0.1 },
  steenknots: { naam: "Steenknots", cat: "knots", schade: [5, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.1, breek: 2.2, schild: 0.35, krit: 0.04, verdoof: 0.1 },
  keihamer: { naam: "Keihamer", cat: "knots", schade: [6, 11], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.15, breek: 2.5, schild: 0.4, krit: 0.04, verdoof: 0.14 },
  steenbijl: { naam: "Stenen bijl", cat: "bijl", schade: [7, 12], bereik: 1, soort: "slag", delen: { snij: 0.6, stomp: 0.4 }, door: 0.1, breek: 1.3, schild: 0.3, krit: 0.06, verdoof: 0.06 },
  // metaal (de stof op de look zegt welk: koper, brons, ijzer …)
  framea: { naam: "Framea", cat: "speer", schade: [6, 10], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.05, breek: 0.8, schild: 0, krit: 0.04, verdoof: 0.02 },
  ever: { naam: "Everspeer", cat: "speer", schade: [6, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.1, breek: 1, schild: 0, krit: 0.05, verdoof: 0.03 },
  hasta: { naam: "Hasta", cat: "speer", schade: [7, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.12, breek: 0.8, schild: 0.05, krit: 0.05, verdoof: 0.02 },
  pilum: { naam: "Pilum", cat: "speer", schade: [7, 12], bereik: 2, soort: "steek", delen: { doorboor: 0.8, stomp: 0.2 }, door: 0.2, breek: 1.2, schild: 0.15, krit: 0.06, verdoof: 0.02 },
  seax: { naam: "Seax", cat: "zwaard", schade: [7, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.2, breek: 0.6, schild: 0, krit: 0.1, verdoof: 0.01 },
  pugio: { naam: "Pugio", cat: "zwaard", schade: [7, 11], bereik: 1, soort: "steek", delen: { doorboor: 1 }, door: 0.2, breek: 0.6, schild: 0, krit: 0.15, verdoof: 0.01 },
  gladius: { naam: "Gladius", cat: "zwaard", schade: [8, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.25, breek: 0.6, schild: 0, krit: 0.08, verdoof: 0.02 },
  spatha: { naam: "Spatha", cat: "zwaard", schade: [9, 15], bereik: 1, soort: "slag", delen: { snij: 1 }, door: 0.27, breek: 0.8, schild: 0.05, krit: 0.08, verdoof: 0.03 },
  knots: { naam: "Knots", cat: "knots", schade: [5, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.1, breek: 2.2, schild: 0.35, krit: 0.04, verdoof: 0.1 },
  hamer: { naam: "Smidshamer", cat: "knots", schade: [6, 11], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.15, breek: 2.5, schild: 0.4, krit: 0.04, verdoof: 0.14 },
  vleugel: { naam: "Vleugelknots", cat: "knots", schade: [7, 13], bereik: 1, soort: "slag", delen: { snij: 0.1, stomp: 0.9 }, door: 0.25, breek: 2.8, schild: 0.45, krit: 0.05, verdoof: 0.14 },
  bijl: { naam: "Bijl", cat: "bijl", schade: [7, 12], bereik: 1, soort: "slag", delen: { snij: 0.6, stomp: 0.4 }, door: 0.1, breek: 1.3, schild: 0.3, krit: 0.06, verdoof: 0.06 },
};
// Wat je met een soort wapen extra kunt: vaardigheden (spel/vaardigheden.js). Een wapen in WAPENS
// mag zelf een lijstje vaardigheden hebben; anders krijgt het die van zijn soort (cat).
export const WAPENSOORTEN = { vuist: [], speer: ["doorsteek"], zwaard: ["flits"], knots: ["verpletter"], bijl: ["splijt"] };
export const vaardighedenVan = (W) => W.vaardigheden ?? WAPENSOORTEN[W.cat] ?? [];
