// Spelregels van een gevecht, los van de graphics (zo te testen in Node: scripts/check.js).
//
// Twee strijders staan op een baan van vakken (standaard 9, grotere arena's meer). Om de beurt
// doet elk één actie: lopen (1 vak), rennen (tot 3 vakken, kost meer), aanvallen, schoppen (duwt
// de ander weg), verdedigen, uitdagen of rusten.
// Het publiek is de derde partij: een meter van -100 (voor de tegenstander) tot +100
// (voor jou). Spektakel trekt het publiek naar je toe, saai of laf spel duwt het weg.
// Wie het publiek mee heeft, slaat harder; bij een volle meter volgt een kritieke treffer.

import { haak } from "./mods.js";

export const BAAN = 9;

// Schadesoorten. Een klap bestaat uit delen (wapen.delen, samen 1) en elk stuk pantser of kleding
// heeft per soort een weerstand (weer): zoveel schade houdt het tegen van een klap van die soort.
// Een nieuwe soort (vuur, ijs, gif …) = een regel hier, plus delen/weer in de data die hem hebben.
// Pantser zonder weerstand tegen een soort houdt daar niks van tegen; daar zit de strategie.
export const SOORTEN = {
  snij: { naam: "Snijden", kort: "Snij", uitleg: "Hakken en snijden: zwaarden en bijlen. IJzer houdt het goed tegen." },
  doorboor: { naam: "Doorboren", kort: "Prik", uitleg: "Steken met een punt: speren en dolken. Gaat tussen ringen en lagen door." },
  stomp: { naam: "Stomp", kort: "Stomp", uitleg: "Slaan: knotsen, hamers, vuisten. Gaat door ijzer heen; dik gewatteerd vangt het op." },
};

// Wapens per soort (cat):
//   speer  lang bereik (2 vakken), snijdend, gewone schade
//   zwaard hogere schade, maar pantser houdt snijwerk goed tegen (mes: kort en vaak kritiek)
//   knots  minder schade, maar stomp: gaat door pantser heen, sloopt het en komt beter door een schild
//   bijl   ertussenin
// delen: uit welke schadesoorten (SOORTEN) een klap bestaat, samen 1
// door: deel van het pantser dat genegeerd wordt (armor piercing)
// breek: slijtage aan pantser per treffer (armor knocking); schild: deel van een blok dat het wapen breekt
// krit: kans op een kritieke treffer, verdoof: kans dat de ander een beurt overslaat
export const WAPENS = {
  geen: { naam: "Vuisten", cat: "vuist", schade: [2, 4], bereik: 1, soort: "steek", delen: { stomp: 1 }, door: 0, breek: 0.5, schild: 0, krit: 0.03, verdoof: 0.04 },
  framea: { naam: "Framea", cat: "speer", schade: [6, 10], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.05, breek: 1, schild: 0, krit: 0.04, verdoof: 0.02 },
  ever: { naam: "Everspeer", cat: "speer", schade: [6, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.1, breek: 1.5, schild: 0, krit: 0.05, verdoof: 0.03 },
  hasta: { naam: "Hasta", cat: "speer", schade: [7, 11], bereik: 2, soort: "steek", delen: { doorboor: 0.9, stomp: 0.1 }, door: 0.12, breek: 1, schild: 0.05, krit: 0.05, verdoof: 0.02 },
  pilum: { naam: "Pilum", cat: "speer", schade: [7, 12], bereik: 2, soort: "steek", delen: { doorboor: 0.8, stomp: 0.2 }, door: 0.4, breek: 2, schild: 0.15, krit: 0.06, verdoof: 0.02 },
  seax: { naam: "Seax", cat: "zwaard", schade: [6, 11], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.05, breek: 1, schild: 0, krit: 0.1, verdoof: 0.01 },
  pugio: { naam: "Pugio", cat: "zwaard", schade: [6, 10], bereik: 1, soort: "steek", delen: { doorboor: 1 }, door: 0.2, breek: 1, schild: 0, krit: 0.15, verdoof: 0.01 },
  gladius: { naam: "Gladius", cat: "zwaard", schade: [7, 12], bereik: 1, soort: "steek", delen: { snij: 1 }, door: 0.15, breek: 1, schild: 0, krit: 0.08, verdoof: 0.02 },
  spatha: { naam: "Spatha", cat: "zwaard", schade: [8, 14], bereik: 1, soort: "slag", delen: { snij: 1 }, door: 0.1, breek: 1.5, schild: 0.05, krit: 0.08, verdoof: 0.03 },
  knots: { naam: "Knots", cat: "knots", schade: [5, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.1, breek: 4, schild: 0.35, krit: 0.04, verdoof: 0.1 },
  hamer: { naam: "Smidshamer", cat: "knots", schade: [6, 10], bereik: 1, soort: "slag", delen: { stomp: 1 }, door: 0.15, breek: 5, schild: 0.4, krit: 0.04, verdoof: 0.14 },
  vleugel: { naam: "Vleugelknots", cat: "knots", schade: [6, 11], bereik: 1, soort: "slag", delen: { snij: 0.1, stomp: 0.9 }, door: 0.3, breek: 6, schild: 0.45, krit: 0.05, verdoof: 0.14 },
  bijl: { naam: "Bijl", cat: "bijl", schade: [8, 13], bereik: 1, soort: "slag", delen: { snij: 0.6, stomp: 0.4 }, door: 0.15, breek: 3, schild: 0.3, krit: 0.06, verdoof: 0.06 },
};
// Pantser en kleding (look-id). Een treffer valt op een zone (ZONES: hoe vaak), en een stuk
// dekt een deel van een of meer zones (dekt). weer: per schadesoort (SOORTEN) hoeveel schade het
// tegenhoudt van een klap van die soort. zit = hoe goed het blijft zitten (minder slijtage), duur = hoeveel het
// kan hebben; op 0 valt het eraf en beschermt het niet meer, tot de smid het repareert.
// vast: kleding, die slijt niet (en beschermt maar een beetje).
export const ZONES = { hoofd: { naam: "Hoofd", kans: 0.18 }, romp: { naam: "Romp", kans: 0.46 }, armen: { naam: "Armen", kans: 0.18 }, benen: { naam: "Benen", kans: 0.18 } };
export const PANTSER = {
  // borst (slot pantser)
  leer: { naam: "Leren borststuk", plek: "pantser", dekt: { romp: 0.85 }, weer: { snij: 3.4, stomp: 1.4, doorboor: 2.4 }, zit: 0.5, duur: 30 },
  wambuis: { naam: "Gewatteerd wambuis", plek: "pantser", dekt: { romp: 0.95, armen: 0.4 }, weer: { snij: 2.2, stomp: 3, doorboor: 1.8 }, zit: 0.7, duur: 34 },
  malien: { naam: "Maliënkolder", plek: "pantser", dekt: { romp: 0.95, armen: 0.4, benen: 0.15 }, weer: { snij: 4.4, stomp: 1.6, doorboor: 2.8 }, zit: 0.8, duur: 45 },
  schubben: { naam: "Schubbenpantser", plek: "pantser", dekt: { romp: 0.95, armen: 0.25 }, weer: { snij: 5, stomp: 2.4, doorboor: 4.2 }, zit: 0.55, duur: 48 },
  lorica: { naam: "Lorica", plek: "pantser", dekt: { romp: 1, armen: 0.35 }, weer: { snij: 6, stomp: 2.4, doorboor: 5.2 }, zit: 0.6, duur: 55 },
  // hoofd
  kap: { naam: "Leren kap", plek: "helm", dekt: { hoofd: 0.75 }, weer: { snij: 1.8, stomp: 0.8, doorboor: 1.3 }, zit: 0.5, duur: 16 },
  wolf: { naam: "Wolfskop", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 1.8, stomp: 1, doorboor: 1.3 }, zit: 0.3, duur: 16 },
  brons: { naam: "Bronzen helm", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 3.4, stomp: 1.4, doorboor: 3.2 }, zit: 0.6, duur: 26 },
  galea: { naam: "Galea", plek: "helm", dekt: { hoofd: 0.9 }, weer: { snij: 4.6, stomp: 2, doorboor: 4.2 }, zit: 0.8, duur: 36 },
  // armen en benen
  armstukken: { naam: "Leren armstukken", plek: "armen", dekt: { armen: 0.6 }, weer: { snij: 2.4, stomp: 1, doorboor: 1.8 }, zit: 0.6, duur: 18 },
  manica: { naam: "Manica", plek: "armen", dekt: { armen: 0.8 }, weer: { snij: 4, stomp: 1.6, doorboor: 3.4 }, zit: 0.7, duur: 30 },
  beenkappen: { naam: "Leren beenkappen", plek: "benen", dekt: { benen: 0.55 }, weer: { snij: 2.4, stomp: 1, doorboor: 1.8 }, zit: 0.6, duur: 18 },
  ocreae: { naam: "Ocreae", plek: "benen", dekt: { benen: 0.7 }, weer: { snij: 4, stomp: 2, doorboor: 3.8 }, zit: 0.7, duur: 30 },
  // kleding: beschermt een beetje, slijt niet
  tuniek: { naam: "Tuniek", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.3 }, weer: { snij: 0.3, stomp: 0.3, doorboor: 0.2 } },
  mouwloos: { naam: "Mouwloze tuniek", plek: "boven", vast: true, dekt: { romp: 0.8 }, weer: { snij: 0.3, stomp: 0.3, doorboor: 0.2 } },
  lang: { naam: "Tuniek met lange mouwen", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.9 }, weer: { snij: 0.6, stomp: 0.5, doorboor: 0.5 } },
  ruit: { naam: "Ruitbroek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.3, stomp: 0.3, doorboor: 0.2 } },
  broek: { naam: "Effen broek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.3, stomp: 0.3, doorboor: 0.2 } },
  rok: { naam: "Leren rok", plek: "onder", vast: true, dekt: { benen: 0.45 }, weer: { snij: 1.2, stomp: 0.5, doorboor: 0.8 } },
  laarzen: { naam: "Laarzen", plek: "schoenen", vast: true, dekt: { benen: 0.3 }, weer: { snij: 0.8, stomp: 0.5, doorboor: 0.6 } },
  windsels: { naam: "Beenwindsels", plek: "schoenen", vast: true, dekt: { benen: 0.35 }, weer: { snij: 0.5, stomp: 0.7, doorboor: 0.4 } },
  mantel: { naam: "Wollen mantel", plek: "mantel", vast: true, dekt: { romp: 0.4, armen: 0.2 }, weer: { snij: 0.6, stomp: 0.6, doorboor: 0.4 } },
  vel: { naam: "Berenvel", plek: "mantel", vast: true, dekt: { romp: 0.55, armen: 0.3 }, weer: { snij: 1.2, stomp: 1.6, doorboor: 1.2 } },
};
// Een stuk pantser voor in een gevecht (duur: wat er nog van over is).
// P: de waarden van het stuk (standaard uit PANTSER; een exemplaar kan ze aanpassen, zie inventaris.js),
// ref: welk exemplaar het is (om de slijtage na het gevecht terug te schrijven).
export const stuk = (id, duur, P = PANTSER[id], ref = null) => ({ ...P, id, ref, weer: { ...P.weer }, max: P.duur, duur: P.vast ? Infinity : duur ?? P.duur });
// Hoeveel een stuk tegenhoudt van een klap met dit wapen: per schadesoort het deel van de klap × de weerstand.
export const tegenhoudt = (st, W) => Object.entries(W.delen).reduce((t, [soort, deel]) => t + deel * (st.weer[soort] ?? 0), 0) * (1 - W.door);
// Een zuivere klap van één soort (om bescherming te laten zien).
const zuiver = (soort) => ({ delen: { [soort]: 1 }, door: 0 });
// Welk stuk vangt een klap op deze zone op? Het sterkste stuk eerst; dekt het de plek niet, dan het volgende.
export function raaktStuk(stukken, zone, W, R) {
  return stukken.filter((p) => p.duur > 0 && p.dekt[zone]).sort((a, b) => tegenhoudt(b, W) - tegenhoudt(a, W)).find((p) => R() < p.dekt[zone]);
}
export function kiesZone(R) { let r = R(); for (const [z, Z] of Object.entries(ZONES)) if ((r -= Z.kans) < 0) return z; return "romp"; }
// Verwachte bescherming per zone tegen een klap van elke schadesoort (om te laten zien).
export function beschermingPerZone(stukken) {
  const uit = {};
  for (const zone of Object.keys(ZONES)) {
    uit[zone] = {};
    for (const [soort, W] of Object.keys(SOORTEN).map((k) => [k, zuiver(k)])) {
      let over = 1, v = 0;
      for (const p of stukken.filter((p) => p.duur > 0 && p.dekt[zone]).sort((a, b) => tegenhoudt(b, W) - tegenhoudt(a, W))) { v += over * p.dekt[zone] * tegenhoudt(p, W); over *= 1 - p.dekt[zone]; }
      uit[zone][soort] = Math.round(v * 10) / 10;
    }
  }
  return uit;
}
// Gemiddeld over het hele lichaam: per schadesoort ({ snij, doorboor, stomp }).
export function bescherming(stukken) {
  const z = beschermingPerZone(stukken), r = (k) => Math.round(Object.entries(ZONES).reduce((t, [id, Z]) => t + Z.kans * z[id][k], 0) * 10) / 10;
  return Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, r(k)]));
}

export const AANVALLEN = {
  snel: { naam: "Snel", kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { naam: "Normaal", kans: 0.7, maal: 1, kost: 14 },
  zwaar: { naam: "Zwaar", kans: 0.5, maal: 1.7, kost: 24 },
};

export function maakStrijder({ naam, kant, wapen = "framea", W = null, hp = 60, sta = 60, kracht = 4, beh = 4, pantser = 0, charisma = 3, blok = 0.45, stukken = [], mods = [], x }) {
  // wapen: het look-id (voor de graphics); W: de waarden van het wapen (standaard WAPENS[wapen],
  // een exemplaar kan ze aanpassen). blok: welk deel van de schade nog doorkomt als je verdedigt.
  // pantser: vaste bescherming overal; stukken: pantser en helm die kunnen slijten en afvallen.
  // mods: eigenschappen van je uitrusting die in het gevecht meedoen (zie mods.js).
  if (!WAPENS[wapen]) wapen = "geen";
  W ??= WAPENS[wapen];
  return { naam, kant, wapen, W, hp, maxHp: hp, sta, maxSta: sta, kracht, beh, pantser, charisma, blok, x, verdedigt: false, verdoofd: false, mods,
    stukken: stukken.filter((s) => s.duur > 0).map((s) => ({ ...s, dekt: { ...s.dekt } })) };
}
// Een tegenstander uit de data: zijn pantser, helm en kleding (uitrusting) worden echte stukken.
export function tegenStrijder(T, x, kant = "b") {
  const stukken = Object.values(T.uitrusting ?? {}).map((l) => l?.id).filter((id) => PANTSER[id]).map((id) => stuk(id));
  return maakStrijder({ naam: T.naam, kant, wapen: T.uitrusting?.wapen?.id ?? "geen", ...T.stats, pantser: 0, stukken, x });
}

export const REN = { vakken: 3, kost: 12 };
export const SCHOP = { kost: 14, kans: 0.65, duw: 2, schade: [2, 4] };

export function maakGevecht(speler, tegen, rnd = Math.random, baan = BAAN) {
  return { a: speler, b: tegen, baan, publiek: 0, beurt: "a", ronde: 1, klaar: null, rnd };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ander = (g, w) => (w === "a" ? "b" : "a");
const afstand = (g) => Math.abs(g.a.x - g.b.x);
// gunst van het publiek voor kant w, van -1 tot 1
const gunst = (g, w) => (w === "a" ? g.publiek : -g.publiek) / 100;

function schuifPubliek(g, w, n, ev, tekst) {
  const voor = g.publiek;
  g.publiek = clamp(g.publiek + (w === "a" ? n : -n), -100, 100);
  if (g.publiek !== voor) ev.push({ type: "publiek", publiek: g.publiek, delta: g.publiek - voor, tekst });
}

export function binnenBereik(g, w) { return afstand(g) <= g[w].W.bereik; }

export function trefkans(g, w, soort) {
  const me = g[w], hij = g[ander(g, w)];
  let k = AANVALLEN[soort].kans + (me.beh - hij.beh) * 0.02;
  if (hij.verdedigt) k -= 0.15;
  if (me.sta < me.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}

export function schopkans(g, w) {
  const me = g[w], hij = g[ander(g, w)];
  return clamp(SCHOP.kans + (me.beh - hij.beh) * 0.02 - (me.sta < me.maxSta * 0.2 ? 0.1 : 0), 0.2, 0.95);
}

// Welke acties mag kant w nu doen? Geeft per actie { mag, waarom }.
export function opties(g, w) {
  const me = g[w], d = afstand(g), r = binnenBereik(g, w), o = {};
  o.vooruit = { mag: d > 1 && me.sta >= 3, waarom: d <= 1 ? "Je staat er al tegenaan" : "Te moe" };
  const achter = w === "a" ? me.x : g.baan - 1 - me.x;     // vakken ruimte achter je
  o.terug = { mag: achter > 0 && me.sta >= 3, waarom: achter ? "Te moe" : "Je staat tegen de muur" };
  o.renvooruit = { mag: d > 2 && me.sta >= REN.kost, waarom: d <= 2 ? "Te dichtbij om te rennen" : "Te moe" };
  o.renterug = { mag: achter > 1 && me.sta >= REN.kost, waarom: achter > 1 ? "Te moe" : "Geen ruimte" };
  o.schop = { mag: d === 1 && me.sta >= SCHOP.kost, waarom: d > 1 ? "Te ver weg" : "Te moe", kans: schopkans(g, w) };
  for (const s of Object.keys(AANVALLEN)) o[s] = { mag: r && me.sta >= AANVALLEN[s].kost, waarom: !r ? "Te ver weg" : "Te moe", kans: trefkans(g, w, s) };
  o.verdedig = { mag: true }; o.uitdagen = { mag: true }; o.rust = { mag: true };
  return o;
}

// Voert een actie uit en geeft een lijst gebeurtenissen terug (voor animaties en tekst).
export function doe(g, actie) {
  if (g.klaar) return [];
  const w = g.beurt, me = g[w], hijW = ander(g, w), hij = g[hijW], ev = [], R = g.rnd;
  me.verdedigt = false;
  if (me.verdoofd) {
    // verdoofd: deze beurt sla je over (wel wat op adem komen)
    me.verdoofd = false; me.sta = Math.min(me.maxSta, me.sta + 5);
    ev.push({ type: "suf", wie: w });
    g.beurt = hijW; if (w === "b") g.ronde++;
    return ev;
  }
  // elke beurt een beetje op adem komen; het publiek mee hebben geeft vleugels
  const bij = 5 + (gunst(g, w) > 0.5 ? 3 : 0);
  me.sta = Math.min(me.maxSta, me.sta + bij);
  haak(g, w, "beurt", { ev });
  const opt = opties(g, w)[actie];
  if (!opt?.mag) actie = "verdedig";
  const dir = w === "a" ? 1 : -1;

  if (actie === "vooruit" || actie === "terug") {
    const van = me.x, stap = actie === "vooruit" ? dir : -dir;
    me.x = clamp(me.x + stap, 0, g.baan - 1); me.sta -= 3;
    ev.push({ type: "lopen", wie: w, van, naar: me.x });
    if (actie === "terug") schuifPubliek(g, w, -4, ev, "Het publiek fluit: niet weglopen!");
  } else if (actie === "renvooruit" || actie === "renterug") {
    // rennen: tot 3 vakken in één keer, maar niet tegen de ander aan of door de muur
    const van = me.x, vooruit = actie === "renvooruit";
    const ruimte = vooruit ? afstand(g) - 1 : (w === "a" ? me.x : g.baan - 1 - me.x);
    const n = Math.min(REN.vakken, ruimte);
    me.x += (vooruit ? dir : -dir) * n; me.sta -= REN.kost;
    ev.push({ type: "lopen", wie: w, van, naar: me.x, ren: true });
    if (vooruit) schuifPubliek(g, w, 5, ev, `${me.naam} stormt naar voren!`);
    else schuifPubliek(g, w, -6, ev, "Het publiek joelt: rent hij weg?");
  } else if (actie === "schop") {
    me.sta -= SCHOP.kost;
    const raak = R() < schopkans(g, w);
    const e = { type: "schop", wie: w, raak, schade: 0, van: hij.x, naar: hij.x, muur: false };
    if (raak) {
      // een schop gaat door een verdediging heen, maar duwt dan minder ver
      const duw = hij.verdedigt ? 1 : SCHOP.duw;
      const naar = clamp(hij.x + dir * duw, 0, g.baan - 1);
      e.muur = Math.abs(naar - hij.x) < duw;              // tegen de muur aan geschopt
      hij.x = naar; hij.verdedigt = false; e.naar = naar;
      e.schade = Math.max(1, Math.round(SCHOP.schade[0] + R() * (SCHOP.schade[1] - SCHOP.schade[0]) + me.kracht * 0.25 + (e.muur ? 4 : 0)));
      hij.hp = Math.max(0, hij.hp - e.schade);
      ev.push(e);
      schuifPubliek(g, w, e.muur ? 12 : 6, ev, e.muur ? "Tegen de muur! Het publiek gaat uit z'n dak!" : "Wat een trap!");
      if (hij.hp <= 0) { g.klaar = w; ev.push({ type: "ko", wie: hijW, winnaar: w }); schuifPubliek(g, w, 30, ev, `${me.naam} wint! Het publiek staat op de banken!`); }
    } else ev.push(e);
  } else if (AANVALLEN[actie]) {
    const A = AANVALLEN[actie], W = me.W;
    me.sta -= A.kost;
    const raak = R() < trefkans(g, w, actie);
    const e = { type: "aanval", wie: w, soort: actie, wapen: W.soort, raak, schade: 0, crit: false, geblokt: false };
    if (raak) {
      let s = (W.schade[0] + R() * (W.schade[1] - W.schade[0])) * A.maal + me.kracht * 0.5;
      // waar valt de klap, en welk stuk pantser (of kleding) vangt hem op?
      e.zone = kiesZone(R);
      const st = raaktStuk(hij.stukken, e.zone, W, R);
      s -= hij.pantser + (st ? tegenhoudt(st, W) : 0);
      s *= 1 + 0.3 * Math.max(0, gunst(g, w));
      let volMeter = false;
      if (gunst(g, w) >= 1) { e.crit = volMeter = true; g.publiek = w === "a" ? 50 : -50; }
      else if (R() < W.krit) e.crit = true;
      if (e.crit) s *= 1.6;
      // een schild vangt een deel op; knotsen en bijlen slaan er beter doorheen
      if (hij.verdedigt) { e.geblokt = true; s *= 1 - (1 - hij.blok) * (1 - W.schild); }
      e.schade = Math.max(1, Math.round(s));
      // eigenschappen van de uitrusting mogen de schade nog aanpassen (e.schade) of iets extra's doen
      haak(g, w, "bijRaak", { e, ev, doel: hij });
      haak(g, hijW, "bijGeraakt", { e, ev, aanvaller: me });
      hij.hp = Math.max(0, hij.hp - e.schade);
      if (st && !st.vast) {
        // slijtage: stomp werk en zware klappen slopen het meest; goed zittend pantser minder
        e.stuk = st.id;
        const voor = st.duur / st.max;
        st.duur = Math.max(0, st.duur - W.breek * A.maal * (1.4 - st.zit) * (e.geblokt ? 0.4 : 1));
        const na = st.duur / st.max;
        // over de helft of driekwart heen: je ziet het pantser deuken en scheuren
        if (na > 0 && ((voor > 0.5 && na <= 0.5) || (voor > 0.25 && na <= 0.25))) e.deuk = { id: st.id, plek: st.plek, naam: st.naam, over: na };
      }
      ev.push(e);
      if (st && st.duur <= 0) {
        hij.stukken = hij.stukken.filter((p) => p !== st);
        ev.push({ type: "pantserweg", wie: hijW, plek: st.plek, id: st.id, naam: st.naam });
        schuifPubliek(g, w, 8, ev, `${hij.naam} verliest zijn ${st.naam.toLowerCase()}!`);
      }
      if (!e.geblokt && hij.hp > 0 && R() < W.verdoof * (actie === "zwaar" ? 1.5 : 1)) {
        hij.verdoofd = true; ev.push({ type: "verdoofd", wie: hijW });
      }
      if (volMeter) ev.push({ type: "publiek", publiek: g.publiek, delta: 0, tekst: "Kritieke treffer! Het publiek ontploft!" });
      else if (e.crit) schuifPubliek(g, w, Math.round(e.schade * 1.6) + 10, ev, "Kritieke treffer! Het publiek ontploft!");
      else if (e.geblokt) schuifPubliek(g, hijW, 4, ev, `${hij.naam} vangt de klap op!`);
      else schuifPubliek(g, w, Math.round(e.schade * 1.6 + (actie === "zwaar" ? 8 : 0)), ev, actie === "zwaar" ? "Wat een klap! Het publiek brult!" : "Raak! Het publiek juicht.");
    } else {
      ev.push(e);
      if (actie === "zwaar") schuifPubliek(g, w, -6, ev, "Mis! Het publiek lacht.");
    }
    if (hij.hp <= 0) { g.klaar = w; ev.push({ type: "ko", wie: hijW, winnaar: w }); schuifPubliek(g, w, 30, ev, `${me.naam} wint! Het publiek staat op de banken!`); }
  } else if (actie === "verdedig") {
    me.verdedigt = true; me.sta = Math.min(me.maxSta, me.sta + 10);
    ev.push({ type: "verdedig", wie: w });
  } else if (actie === "uitdagen") {
    ev.push({ type: "uitdagen", wie: w });
    schuifPubliek(g, w, 10 + me.charisma * 2 + Math.round(R() * 6), ev, `${me.naam} zweept het publiek op!`);
  } else if (actie === "rust") {
    const voor = me.sta; me.sta = Math.min(me.maxSta, me.sta + 25);
    ev.push({ type: "rust", wie: w, erbij: me.sta - voor });
    schuifPubliek(g, w, -8, ev, "Het publiek verveelt zich…");
  }
  if (!g.klaar) { g.beurt = hijW; if (w === "b") g.ronde++; }
  return ev;
}

// Tegenstander: kiest een actie op basis van afstand, uithouding, leven en publiek.
export function kiesActie(g, w, R = g.rnd) {
  const me = g[w], hij = g[ander(g, w)], o = opties(g, w);
  if (!binnenBereik(g, w)) {
    if (me.sta < 12) return "rust";
    if (gunst(g, w) < -0.4 && R() < 0.35) return "uitdagen";
    if (o.renvooruit.mag && me.sta > 30 && R() < 0.6) return "renvooruit";
    return o.vooruit.mag ? "vooruit" : "rust";
  }
  if (me.sta < 10) return R() < 0.5 ? "verdedig" : "rust";
  // met een lang wapen: de ander eerst wegtrappen
  if (o.schop.mag && me.W.bereik > 1 && R() < 0.4) return "schop";
  const kansen = [
    ["schop", hij.verdedigt ? 2 : 0.6],
    ["snel", 3], ["normaal", 4], ["zwaar", hij.hp < hij.maxHp * 0.35 ? 4 : 2],
    ["verdedig", me.hp < me.maxHp * 0.35 ? 2.5 : 1], ["uitdagen", gunst(g, w) > 0.7 ? 0.2 : 0.7],
  ].filter(([a]) => o[a].mag);
  let t = R() * kansen.reduce((s, [, n]) => s + n, 0);
  for (const [a, n] of kansen) if ((t -= n) <= 0) return a;
  return "verdedig";
}
