// De bouwstenen van een gevecht: schadesoorten, wapens, pantser, aanvallen en hoe je een strijder
// maakt. Alleen data en kleine rekenregels, geen verloop: dat staat in strijd.js (de motor) en
// ai.js (hoe een computerstrijder kiest). Alles hier is los van de graphics (getest in scripts/check.js).
//
// Kaart van spel/:
//   regels.js    data + maakStrijder            strijd.js   de motor: beurten, acties, gebeurtenissen
//   ai.js        kiesActie (computerstrijders)  naspel.js   een gevecht naspelen uit seed + acties
//   toeval.js    voorspelbaar toeval (seed)     mods.js     eigenschappen van uitrusting (haken)
//   inventaris.js / winkel.js                   wat je hebt, en wat dat in een gevecht betekent

export const BAAN = 9;

// Schadesoorten. Een klap bestaat uit delen (wapen.delen, samen 1) en elk stuk pantser of kleding
// heeft per soort een bescherming (weer, 0 tot MAX_WEER): dat deel van een klap van die soort houdt het tegen.
// Een nieuwe soort (vuur, ijs, gif …) = een regel hier, plus delen/weer in de data die hem hebben.
// Pantser zonder weerstand tegen een soort houdt daar niks van tegen; daar zit de strategie.
// bijzonder: een soort die je alleen bij sommige vijanden tegenkomt (de winkel toont hem alleen als
// een stuk er iets tegen doet).
export const SOORTEN = {
  snij: { naam: "Snijden", kort: "Snij", uitleg: "Hakken en snijden: zwaarden en bijlen. IJzer houdt het goed tegen." },
  doorboor: { naam: "Doorboren", kort: "Prik", uitleg: "Steken met een punt: speren en dolken. Gaat tussen ringen en lagen door." },
  stomp: { naam: "Stomp", kort: "Stomp", uitleg: "Slaan: knotsen, hamers, vuisten. Gaat door ijzer heen; dik gewatteerd vangt het op." },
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
  framea: { naam: "Framea", cat: "speer", schade: [6, 10], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.05, breek: 0.8, schild: 0, krit: 0.04, verdoof: 0.02 },
  ever: { naam: "Everspeer", cat: "speer", schade: [6, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.1, breek: 1, schild: 0, krit: 0.05, verdoof: 0.03 },
  hasta: { naam: "Hasta", cat: "speer", schade: [7, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.12, breek: 0.8, schild: 0.05, krit: 0.05, verdoof: 0.02 },
  pilum: { naam: "Pilum", cat: "speer", schade: [7, 12], bereik: 2, soort: "steek", delen: { doorboor: 0.8, stomp: 0.2 }, door: 0.2, breek: 1.2, schild: 0.15, krit: 0.06, verdoof: 0.02 },
  seax: { naam: "Seax", cat: "zwaard", schade: [7, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.2, breek: 0.6, schild: 0, krit: 0.1, verdoof: 0.01 },
  pugio: { naam: "Pugio", cat: "zwaard", schade: [7, 11], bereik: 1, soort: "steek", delen: { doorboor: 1 }, door: 0.2, breek: 0.6, schild: 0, krit: 0.15, verdoof: 0.01 },
  gladius: { naam: "Gladius", cat: "zwaard", schade: [8, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.25, breek: 0.6, schild: 0, krit: 0.08, verdoof: 0.02 },
  spatha: { naam: "Spatha", cat: "zwaard", schade: [9, 15], bereik: 1, soort: "slag", delen: { snij: 1 }, door: 0.3, breek: 0.8, schild: 0.05, krit: 0.08, verdoof: 0.03 },
  knots: { naam: "Knots", cat: "knots", schade: [5, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.1, breek: 2.2, schild: 0.35, krit: 0.04, verdoof: 0.1 },
  hamer: { naam: "Smidshamer", cat: "knots", schade: [6, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.15, breek: 2.5, schild: 0.4, krit: 0.04, verdoof: 0.14 },
  vleugel: { naam: "Vleugelknots", cat: "knots", schade: [7, 12], bereik: 1, soort: "slag", delen: { snij: 0.1, stomp: 0.9 }, door: 0.25, breek: 2.8, schild: 0.45, krit: 0.05, verdoof: 0.14 },
  bijl: { naam: "Bijl", cat: "bijl", schade: [7, 12], bereik: 1, soort: "slag", delen: { snij: 0.6, stomp: 0.4 }, door: 0.1, breek: 1.3, schild: 0.3, krit: 0.06, verdoof: 0.06 },
};
// Wat je met een soort wapen extra kunt: vaardigheden (spel/vaardigheden.js). Een wapen in WAPENS
// mag zelf een lijstje vaardigheden hebben; anders krijgt het die van zijn soort (cat).
export const WAPENSOORTEN = { vuist: [], speer: ["doorsteek"], zwaard: ["flits"], knots: ["verpletter"], bijl: ["splijt"] };
export const vaardighedenVan = (W) => W.vaardigheden ?? WAPENSOORTEN[W.cat] ?? [];
// Pantser en kleding (look-id). Een treffer valt op een zone (ZONES: hoe vaak), en een stuk
// dekt een deel van een of meer zones (dekt). Zelfde model als src/spel/balans.js:
//   weer   per schadesoort (SOORTEN) welk deel van de klap het tegenhoudt (max MAX_WEER); de
//          doorslag van het wapen (W.door) telt daar niet van mee
//   houdt  stevigheid: elke treffer haalt er ruwe schade × W.breek af; op 0 ligt het stuk eraf,
//          tot het eind van het gevecht. Na het gevecht is het weer heel.
// Metaal houdt zwaarden goed tegen, maar een knots (stomp, hoge breek) gaat erdoor en slaat het
// snel kapot; gewatteerd vangt stomp op. vast: kleding, beschermt een beetje en slijt niet.
// ZONES: waar een klap valt. Je kiest zelf waar je op mikt (actie.zone); zonder keuze valt hij
// willekeurig (kans). mik: + trefkans, maal: × schade. Elke plek doet ook iets eigens bij een echte
// treffer (niet geschampt of geblokt), zodat mikken een keuze is en geen rekensom:
//   hoofd  verdoof: + kans op verdoven (lastig te raken, doet pijn)
//   romp   makkelijk te raken, gewone schade
//   armen  zwak: zijn volgende aanval doet × ZWAK schade (tegen wie hard slaat)
//   benen  mank: tot na zijn volgende beurt rent hij niet en raak je hem makkelijker (+ MANK)
// Een groot monster (grootte > 1) merkt niets van die effecten.
export const ZONES = {
  hoofd: { naam: "Hoofd", kans: 0.18, mik: -0.12, maal: 1.35, verdoof: 0.08, effect: "kan verdoven" },
  romp: { naam: "Romp", kans: 0.46, mik: 0.05, maal: 1, effect: "makkelijk raak" },
  armen: { naam: "Armen", kans: 0.18, mik: 0, maal: 0.85, zwak: true, effect: "zijn klap wordt zwakker" },
  benen: { naam: "Benen", kans: 0.18, mik: 0, maal: 0.9, mank: true, effect: "hij kan niet rennen" },
};
export const ZWAK = 0.8, MANK = 0.05;
export const MAX_WEER = 0.75;
export const PANTSER = {
  // borst (slot pantser)
  leer: { naam: "Leren borststuk", plek: "pantser", dekt: { romp: 0.85 }, weer: { snij: 0.45, stomp: 0.2, doorboor: 0.35, vuur: 0.1 }, houdt: 34 },
  wambuis: { naam: "Gewatteerd wambuis", plek: "pantser", dekt: { romp: 0.95, armen: 0.4 }, weer: { snij: 0.25, stomp: 0.55, doorboor: 0.25, vuur: 0.15 }, houdt: 44 },
  malien: { naam: "Maliënkolder", plek: "pantser", dekt: { romp: 0.95, armen: 0.4, benen: 0.15 }, weer: { snij: 0.6, stomp: 0.15, doorboor: 0.4 }, houdt: 46 },
  schubben: { naam: "Schubbenpantser", plek: "pantser", dekt: { romp: 0.95, armen: 0.25 }, weer: { snij: 0.6, stomp: 0.2, doorboor: 0.55 }, houdt: 50 },
  lorica: { naam: "Lorica", plek: "pantser", dekt: { romp: 1, armen: 0.35 }, weer: { snij: 0.7, stomp: 0.25, doorboor: 0.6 }, houdt: 56 },
  // hoofd
  kap: { naam: "Leren kap", plek: "helm", dekt: { hoofd: 0.75 }, weer: { snij: 0.35, stomp: 0.15, doorboor: 0.25, vuur: 0.05 }, houdt: 16 },
  wolf: { naam: "Wolfskop", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 0.35, stomp: 0.25, doorboor: 0.25, vuur: 0.1 }, houdt: 18 },
  brons: { naam: "Bronzen helm", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 0.5, stomp: 0.2, doorboor: 0.45 }, houdt: 24 },
  galea: { naam: "Galea", plek: "helm", dekt: { hoofd: 0.9 }, weer: { snij: 0.6, stomp: 0.25, doorboor: 0.55 }, houdt: 30 },
  // armen en benen
  armstukken: { naam: "Leren armstukken", plek: "armen", dekt: { armen: 0.6 }, weer: { snij: 0.4, stomp: 0.15, doorboor: 0.3 }, houdt: 14 },
  manica: { naam: "Manica", plek: "armen", dekt: { armen: 0.8 }, weer: { snij: 0.55, stomp: 0.2, doorboor: 0.45 }, houdt: 24 },
  beenkappen: { naam: "Leren beenkappen", plek: "benen", dekt: { benen: 0.55 }, weer: { snij: 0.4, stomp: 0.15, doorboor: 0.3 }, houdt: 14 },
  ocreae: { naam: "Ocreae", plek: "benen", dekt: { benen: 0.7 }, weer: { snij: 0.55, stomp: 0.25, doorboor: 0.5 }, houdt: 26 },
  // kleding: beschermt een beetje, slijt niet
  tuniek: { naam: "Tuniek", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.3 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  mouwloos: { naam: "Mouwloze tuniek", plek: "boven", vast: true, dekt: { romp: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  lang: { naam: "Tuniek met lange mouwen", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.9 }, weer: { snij: 0.08, stomp: 0.07, doorboor: 0.06 } },
  ruit: { naam: "Ruitbroek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  broek: { naam: "Effen broek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  rok: { naam: "Leren rok", plek: "onder", vast: true, dekt: { benen: 0.45 }, weer: { snij: 0.15, stomp: 0.06, doorboor: 0.1 } },
  laarzen: { naam: "Laarzen", plek: "schoenen", vast: true, dekt: { benen: 0.3 }, weer: { snij: 0.1, stomp: 0.06, doorboor: 0.08 } },
  windsels: { naam: "Beenwindsels", plek: "schoenen", vast: true, dekt: { benen: 0.35 }, weer: { snij: 0.06, stomp: 0.08, doorboor: 0.05 } },
  mantel: { naam: "Wollen mantel", plek: "mantel", vast: true, dekt: { romp: 0.4, armen: 0.2 }, weer: { snij: 0.08, stomp: 0.08, doorboor: 0.05, vuur: 0.1 } },
  vel: { naam: "Berenvel", plek: "mantel", vast: true, dekt: { romp: 0.55, armen: 0.3 }, weer: { snij: 0.15, stomp: 0.2, doorboor: 0.15, vuur: 0.2 } },
};
// Een stuk pantser voor in een gevecht (over: hoeveel stevigheid er nog is).
// P: de waarden van het stuk (standaard uit PANTSER; een exemplaar kan ze aanpassen, zie inventaris.js),
// ref: welk exemplaar het is (voor de look). Kleding (vast) slijt niet: over is dan null.
export const stuk = (id, P = PANTSER[id], ref = null) => ({ ...P, id, ref, weer: { ...P.weer }, houdt: P.vast ? null : P.houdt, over: P.vast ? null : P.houdt });
// Doet een stuk nog mee? (kleding altijd; pantser tot het eraf geslagen is)
export const heel = (st) => !!st.vast || st.over > 0;
// Welk deel van een klap met dit wapen een stuk tegenhoudt: per schadesoort deel × bescherming, min de doorslag.
export const tegenhoudt = (st, W) => Math.min(MAX_WEER, Object.entries(W.delen).reduce((t, [soort, deel]) => t + deel * Math.min(MAX_WEER, st.weer[soort] ?? 0), 0) * (1 - W.door));
export const vangtOp = tegenhoudt;
// Een zuivere klap van één soort (om bescherming te laten zien).
const zuiver = (soort) => ({ delen: { [soort]: 1 }, door: 0 });
// Welk stuk vangt een klap op deze zone op? Het sterkste stuk eerst; dekt het de plek niet, dan het volgende.
export function raaktStuk(stukken, zone, W, R) {
  return stukken.filter((p) => heel(p) && p.dekt[zone]).sort((a, b) => vangtOp(b, W) - vangtOp(a, W)).find((p) => R() < p.dekt[zone]);
}
export function kiesZone(R) { let r = R(); for (const [z, Z] of Object.entries(ZONES)) if ((r -= Z.kans) < 0) return z; return "romp"; }
// Hoeveel het pantser per zone gemiddeld tegenhoudt van een klap met wapen W, in procenten (de mikrij
// laat het zien: zo zie je waar een gat zit).
export function dekkingTegen(stukken, W) {
  const uit = {};
  for (const zone of Object.keys(ZONES)) {
    let over = 1, v = 0;
    for (const p of stukken.filter((p) => heel(p) && p.dekt[zone]).sort((a, b) => vangtOp(b, W) - vangtOp(a, W))) { v += over * p.dekt[zone] * vangtOp(p, W); over *= 1 - p.dekt[zone]; }
    uit[zone] = Math.round(v * 100);
  }
  return uit;
}
// Verwachte bescherming per zone tegen een klap van elke schadesoort, in procenten (om te laten zien).
export function beschermingPerZone(stukken) {
  const per = Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, dekkingTegen(stukken, zuiver(k))]));
  const uit = {};
  for (const zone of Object.keys(ZONES)) uit[zone] = Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, per[k][zone]]));
  return uit;
}
// Gemiddeld over het hele lichaam, in procenten: per schadesoort ({ snij, doorboor, stomp }).
export function bescherming(stukken) {
  const z = beschermingPerZone(stukken), r = (k) => Math.round(Object.entries(ZONES).reduce((t, [id, Z]) => t + Z.kans * z[id][k], 0));
  return Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, r(k)]));
}

export const AANVALLEN = {
  snel: { naam: "Snel", kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { naam: "Normaal", kans: 0.7, maal: 1, kost: 14 },
  zwaar: { naam: "Zwaar", kans: 0.5, maal: 1.7, kost: 24 },
};
// Hoe goed een klap raakt hangt af van hoe ver de worp onder de trefkans blijft (worp r, trefkans k):
//   r ≥ k                    mis
//   net onder k (bovenste deel van de trefkans)   schampt: de klap glijdt af, minder schade, geen
//                            kritiek of verdoving, het pantser slijt minder
//   ver onder k (onderste deel)                   voltreffer: tussen de naden door, het pantserstuk
//                            vangt maar een deel op en de klap komt harder aan
//   daartussen               gewoon raak
// De trefkans zelf (wat de knoppen tonen) blijft de kans om iets te raken, schampen meegerekend.
// deel: welk deel van de trefkans; maal: × de schade na pantser; pantser: × wat het stuk tegenhoudt.
export const GRADEN = {
  schampt: { deel: 0.25, maal: 0.5, pantser: 1, slijt: 0.5 },
  voltreffer: { deel: 0.2, maal: 1.3, pantser: 0.5, slijt: 1.25 },
};
export function graadVan(worp, kans) {
  if (worp >= kans) return "mis";
  if (worp >= kans * (1 - GRADEN.schampt.deel)) return "schampt";
  if (worp < kans * GRADEN.voltreffer.deel) return "voltreffer";
  return "raak";
}
export const REN = { vakken: 3, kost: 12 };
export const SCHOP = { kost: 14, kans: 0.65, duw: 2, schade: [2, 4] };

// Een strijder: gewone data (JSON), zodat de server en andere spelers precies dezelfde kunnen maken.
//   id        uniek in het gevecht ("a", "b", "wolf2" …); gebeurtenissen en acties gebruiken het
//   team      "a" (links, kijkt naar rechts: de spelers) of "b" (rechts)
//   x         het vak waar hij staat; grootte: hoeveel vakken hij inneemt (een draak meer dan één)
//   besturing "speler" (knoppen), "ai" (kiesActie) of "afstand" (een andere speler, via de server)
//   wapen     het look-id (voor de graphics); W: de waarden van het wapen (standaard WAPENS[wapen],
//             een exemplaar kan ze aanpassen). blok: welk deel van de schade nog doorkomt als je verdedigt.
//   pantser   vaste bescherming overal; stukken: pantser en kleding die kunnen slijten en afvallen.
//   mods      eigenschappen van je uitrusting die in het gevecht meedoen (zie mods.js).
//   vaardigheden  ids uit spel/vaardigheden.js (standaard die van je wapen); afkoel: id → beurten
//   fases     (bazen) wat er gebeurt als zijn leven onder een grens zakt: [{ onder: 0.5, naam, tekst,
//             stats: { kracht: 2 }, vaardigheden: ["brul"], brein: "woest" }], in volgorde
//   brein     hoe de AI kiest (BREINEN in ai.js); niet: acties die hij niet kan (een draak schopt niet)
//   slijt     hoe zwaar pantser op hem drukt: zijn pantser vangt 1/slijt × zoveel op (skill pantserdracht)
//   aanp      aanpassingen per kenmerk van uitrusting en skills: { kost, schade, kans } (spel/kenmerken.js)
export function maakStrijder({ id, team, naam, wapen = "framea", W = null, hp = 60, sta = 60, kracht = 4, beh = 4, pantser = 0, charisma = 3, blok = 0.45, stukken = [], mods = [], x, grootte = 1, besturing = "ai",
  vaardigheden = null, fases = [], brein = "standaard", niet = [], aanp = null, slijt = 1 }) {
  if (!id || !team) throw new Error("maakStrijder: id en team zijn nodig");
  if (!WAPENS[wapen] && !W) wapen = "geen";
  W ??= WAPENS[wapen];
  return { id, team, naam, besturing, wapen, W: structuredClone(W), hp, maxHp: hp, sta, maxSta: sta, kracht, beh, pantser, charisma, blok, x, grootte,
    verdedigt: false, verdoofd: false, mods: structuredClone(mods),
    vaardigheden: [...(vaardigheden ?? vaardighedenVan(W))], afkoel: {}, fases: structuredClone(fases), fase: 0, brein, niet: [...niet],
    ...(aanp ? { aanp: structuredClone(aanp) } : {}), ...(slijt !== 1 ? { slijt } : {}),
    stukken: stukken.filter(heel).map((s) => ({ ...s, dekt: { ...s.dekt }, weer: { ...s.weer }, ...(s.vast ? {} : { over: s.houdt }) })) };
}
// Een tegenstander uit de data: zijn pantser, helm en kleding (uitrusting) worden echte stukken.
// Een monster (T.monster) heeft geen uitrusting maar eigen waarden: T.W (zijn "wapen": klauwen,
// tanden), T.stukken (schubben), T.vaardigheden, T.fases, T.brein, T.niet, T.grootte.
export function tegenStrijder(T, { id = "b", team = "b", x, besturing = "ai" } = {}) {
  const stukken = [...Object.values(T.uitrusting ?? {}).map((l) => l?.id).filter((id) => PANTSER[id]).map((id) => stuk(id)), ...(T.stukken ?? [])];
  return maakStrijder({ id, team, naam: T.naam, besturing, wapen: T.uitrusting?.wapen?.id ?? T.wapen ?? "geen", W: T.W ?? null, ...T.stats, pantser: 0, stukken, x,
    grootte: T.grootte ?? 1, vaardigheden: T.vaardigheden ?? null, fases: T.fases ?? [], brein: T.brein ?? "standaard", niet: T.niet ?? [] });
}
