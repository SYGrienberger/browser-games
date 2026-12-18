// De gevechtsmotor: beurten, acties en wat daaruit volgt. Puur en voorspelbaar: geen graphics,
// geen Math.random. Hetzelfde begin (opzet + seed) met dezelfde acties geeft precies hetzelfde
// gevecht; daarom kan naspel.js een gevecht nadoen (server, raids, tests).
//
// Een gevecht heeft twee teams ("a" links, "b" rechts) met elk één of meer strijders (maakStrijder in
// regels.js) op een baan van vakken. Om de beurt doet één strijder één actie: de teams wisselen elkaar
// af en binnen een team is steeds de volgende aan de beurt; wie knock-out is, slaat over. Een ronde is
// om als iedereen één keer is geweest. Het team dat als laatste nog iemand overeind heeft, wint.
//
// Een actie is { type, doel? }: type uit opties() (vooruit, snel, schop …), doel het id van een
// vijand (standaard de dichtstbijzijnde). Een tekst ("snel") mag ook. doe() geeft een lijst
// gebeurtenissen terug voor animaties en tekst, elk met wie (id) en waar nodig doel:
//   lopen { van, naar, ren }   schop { raak, schade, van, naar, muur }   aanval { soort, raak, schade,
//   zone, stuk, crit, geblokt, deuk }   pantserweg { plek, id, naam }   verdoofd   suf   verdedig
//   uitdagen   rust { erbij }   publiek { publiek, delta, tekst }   ko { door, winnaar? }
//
// Het publiek is de derde partij: een meter van -100 (voor team b) tot +100 (voor team a).
// Spektakel trekt het publiek naar je toe, saai of laf spel duwt het weg. Wie het publiek mee
// heeft, slaat harder; bij een volle meter volgt een kritieke treffer.
//
// Een nieuwe actie: een regel in opties() (wanneer mag het) en een tak in ACTIES (wat doet het);
// de HUD (ui/hud.js, ui/pult.js) laat hem zien.
import { BAAN, AANVALLEN, REN, SCHOP, raaktStuk, kiesZone, tegenhoudt } from "./regels.js";
import { haak } from "./mods.js";
import { toeval, afgeleid, nieuwSeed } from "./toeval.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- een gevecht beginnen
// opzet: { strijders: [maakStrijder …], baan?, seed? }. De opzet wordt bewaard (g.opzet) om het
// gevecht later na te spelen; de strijders in het gevecht zijn kopieën.
export function maakGevecht({ strijders, baan = BAAN, seed = nieuwSeed() }) {
  const opzet = structuredClone({ strijders, baan, seed });
  const lijst = structuredClone(strijders), s = {};
  for (const x of lijst) { if (s[x.id]) throw new Error(`dubbel id in gevecht: ${x.id}`); s[x.id] = x; }
  const volgorde = rits(lijst);
  return {
    s, volgorde, baan, seed, opzet,
    log: [],                    // alle acties, in volgorde: [{ wie, type, doel? }]
    publiek: 0, beurt: volgorde[0], ronde: 1, klaar: null,
    rnd: toeval(seed),          // de worpen van het gevecht
    rndAi: afgeleid(seed, 1),   // de keuzes van computerstrijders (ai.js), apart van de worpen
  };
}
// Beurtvolgorde: de teams om en om (a1, b1, a2, b2 …); een groter team gaat aan het eind verder.
function rits(lijst) {
  const teams = [...new Set(lijst.map((x) => x.team))].map((t) => lijst.filter((x) => x.team === t));
  const uit = [];
  for (let i = 0; uit.length < lijst.length; i++) for (const t of teams) if (t[i]) uit.push(t[i].id);
  return uit;
}

// ---- wie, waar, wie tegen wie
export const strijders = (g) => Object.values(g.s);
export const overeind = (x) => x.hp > 0;
export const vijanden = (g, ik) => strijders(g).filter((x) => x.team !== ik.team && overeind(x));
export const bondgenoten = (g, ik) => strijders(g).filter((x) => x.team === ik.team && x !== ik && overeind(x));
export const aanZet = (g) => g.s[g.beurt];
// Team a loopt naar rechts, team b naar links.
export const richting = (ik) => (ik.team === "a" ? 1 : -1);
// Afstand in vakken tussen twee strijders (de vakken die ze innemen: x … x+grootte-1). 1 = ernaast.
export function afstand(ik, hij) {
  const a1 = ik.x, a2 = ik.x + (ik.grootte ?? 1) - 1, b1 = hij.x, b2 = hij.x + (hij.grootte ?? 1) - 1;
  return Math.max(b1 - a2, a1 - b2);
}
// De dichtstbijzijnde vijand (bij gelijke afstand: de zwakste).
export function dichtste(g, ik) {
  return vijanden(g, ik).sort((p, q) => afstand(ik, p) - afstand(ik, q) || p.hp - q.hp)[0] ?? null;
}
// Het doel van een actie: de genoemde vijand als die nog overeind staat, anders de dichtstbijzijnde.
export function doelVan(g, ik, doel) {
  const d = g.s[doel];
  return d && d.team !== ik.team && overeind(d) ? d : dichtste(g, ik);
}
// Hoeveel vakken ruimte je achter je hebt (tot de muur).
const ruimteAchter = (g, ik) => (richting(ik) > 0 ? ik.x : g.baan - (ik.grootte ?? 1) - ik.x);
// Hoeveel vakken je naar voren kunt (tot je naast de dichtstbijzijnde vijand staat).
const ruimteVoor = (g, ik) => { const d = dichtste(g, ik); return d ? afstand(ik, d) - 1 : 0; };
// gunst van het publiek voor een strijder, van -1 tot 1
export const gunst = (g, ik) => (ik.team === "a" ? g.publiek : -g.publiek) / 100;
const teken = (ik) => (ik.team === "a" ? 1 : -1);

function schuifPubliek(g, ik, n, ev, tekst) {
  const voor = g.publiek;
  g.publiek = clamp(g.publiek + teken(ik) * n, -100, 100);
  if (g.publiek !== voor) ev.push({ type: "publiek", publiek: g.publiek, delta: g.publiek - voor, tekst });
}

export function trefkans(g, ik, hij, soort) {
  let k = AANVALLEN[soort].kans + (ik.beh - hij.beh) * 0.02;
  if (hij.verdedigt) k -= 0.15;
  if (ik.sta < ik.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}
export function schopkans(g, ik, hij) {
  return clamp(SCHOP.kans + (ik.beh - hij.beh) * 0.02 - (ik.sta < ik.maxSta * 0.2 ? 0.1 : 0), 0.2, 0.95);
}

// ---- wat mag er?
// Welke acties mag strijder id nu doen, tegen doel (standaard de dichtstbijzijnde vijand)?
// Geeft per actie { mag, waarom, kans? }.
export function opties(g, id, doel) {
  const ik = g.s[id], hij = doelVan(g, ik, doel), o = {};
  const d = hij ? afstand(ik, hij) : Infinity, voor = ruimteVoor(g, ik), achter = ruimteAchter(g, ik);
  const bereik = d <= ik.W.bereik;
  o.vooruit = { mag: voor > 0 && ik.sta >= 3, waarom: voor <= 0 ? "Je staat er al tegenaan" : "Te moe" };
  o.terug = { mag: achter > 0 && ik.sta >= 3, waarom: achter ? "Te moe" : "Je staat tegen de muur" };
  o.renvooruit = { mag: voor > 1 && ik.sta >= REN.kost, waarom: voor <= 1 ? "Te dichtbij om te rennen" : "Te moe" };
  o.renterug = { mag: achter > 1 && ik.sta >= REN.kost, waarom: achter > 1 ? "Te moe" : "Geen ruimte" };
  o.schop = { mag: !!hij && d === 1 && ik.sta >= SCHOP.kost, waarom: d > 1 ? "Te ver weg" : "Te moe", kans: hij ? schopkans(g, ik, hij) : 0 };
  for (const s of Object.keys(AANVALLEN)) o[s] = { mag: !!hij && bereik && ik.sta >= AANVALLEN[s].kost, waarom: !bereik ? "Te ver weg" : "Te moe", kans: hij ? trefkans(g, ik, hij, s) : 0 };
  o.verdedig = { mag: true }; o.uitdagen = { mag: true }; o.rust = { mag: true };
  return o;
}

// ---- een actie uitvoeren
// Doet de actie van wie er aan zet is en geeft de gebeurtenissen terug. Mag de actie niet (te moe,
// te ver weg), dan verdedigt de strijder. Daarna is de volgende aan de beurt.
export function doe(g, actie) {
  if (g.klaar) return [];
  const a = typeof actie === "string" ? { type: actie } : { ...actie };
  const ik = aanZet(g), ev = [];
  g.log.push(a.doel ? { wie: ik.id, type: a.type, doel: a.doel } : { wie: ik.id, type: a.type });
  ik.verdedigt = false;
  if (ik.verdoofd) {
    // verdoofd: deze beurt sla je over (wel wat op adem komen)
    ik.verdoofd = false; ik.sta = Math.min(ik.maxSta, ik.sta + 5);
    ev.push({ type: "suf", wie: ik.id });
    volgende(g);
    return ev;
  }
  // elke beurt een beetje op adem komen; het publiek mee hebben geeft vleugels
  ik.sta = Math.min(ik.maxSta, ik.sta + 5 + (gunst(g, ik) > 0.5 ? 3 : 0));
  haak(g, ik, "beurt", { ev });
  const hij = doelVan(g, ik, a.doel);
  const type = opties(g, ik.id, hij?.id)[a.type]?.mag ? a.type : "verdedig";
  (ACTIES[type] ?? ACTIES[AANVALLEN[type] ? "aanval" : "verdedig"])(g, ik, hij, ev, type);
  if (!g.klaar) volgende(g);
  return ev;
}

// De volgende in de beurtvolgorde die nog overeind staat; na de laatste begint een nieuwe ronde.
function volgende(g) {
  let i = g.volgorde.indexOf(g.beurt);
  for (let n = 0; n < g.volgorde.length; n++) {
    if (++i >= g.volgorde.length) { i = 0; g.ronde++; }
    if (overeind(g.s[g.volgorde[i]])) { g.beurt = g.volgorde[i]; return; }
  }
}

// Iemand gaat neer: knock-out, en als zijn hele team ligt, is het gevecht voorbij.
function valt(g, door, hij, ev) {
  if (hij.hp > 0 || hij.neer) return;
  hij.neer = true; hij.verdedigt = false; hij.verdoofd = false;
  const e = { type: "ko", wie: hij.id, door: door.id };
  if (!strijders(g).some((x) => x.team === hij.team && overeind(x))) { g.klaar = door.team; e.winnaar = door.team; }
  ev.push(e);
  schuifPubliek(g, door, e.winnaar ? 30 : 15, ev, e.winnaar ? `${door.naam} wint! Het publiek staat op de banken!` : `${hij.naam} gaat neer!`);
}

// Per actie: (g, ik, hij, ev, type) → schrijft gebeurtenissen in ev.
const ACTIES = {
  vooruit: lopen, terug: lopen,
  renvooruit: rennen, renterug: rennen,
  schop(g, ik, hij, ev) {
    ik.sta -= SCHOP.kost;
    const R = g.rnd, dir = richting(ik);
    const raak = R() < schopkans(g, ik, hij);
    const e = { type: "schop", wie: ik.id, doel: hij.id, raak, schade: 0, van: hij.x, naar: hij.x, muur: false };
    if (!raak) { ev.push(e); return; }
    // een schop gaat door een verdediging heen, maar duwt dan minder ver
    const duw = hij.verdedigt ? 1 : SCHOP.duw;
    const naar = clamp(hij.x + dir * duw, 0, g.baan - (hij.grootte ?? 1));
    e.muur = Math.abs(naar - hij.x) < duw;              // tegen de muur aan geschopt
    hij.x = naar; hij.verdedigt = false; e.naar = naar;
    e.schade = Math.max(1, Math.round(SCHOP.schade[0] + R() * (SCHOP.schade[1] - SCHOP.schade[0]) + ik.kracht * 0.25 + (e.muur ? 4 : 0)));
    hij.hp = Math.max(0, hij.hp - e.schade);
    ev.push(e);
    schuifPubliek(g, ik, e.muur ? 12 : 6, ev, e.muur ? "Tegen de muur! Het publiek gaat uit z'n dak!" : "Wat een trap!");
    valt(g, ik, hij, ev);
  },
  aanval(g, ik, hij, ev, soort) {
    const A = AANVALLEN[soort], W = ik.W, R = g.rnd;
    ik.sta -= A.kost;
    const raak = R() < trefkans(g, ik, hij, soort);
    const e = { type: "aanval", wie: ik.id, doel: hij.id, soort, wapen: W.soort, raak, schade: 0, crit: false, geblokt: false };
    if (!raak) {
      ev.push(e);
      if (soort === "zwaar") schuifPubliek(g, ik, -6, ev, "Mis! Het publiek lacht.");
      return;
    }
    let s = (W.schade[0] + R() * (W.schade[1] - W.schade[0])) * A.maal + ik.kracht * 0.5;
    // waar valt de klap, en welk stuk pantser (of kleding) vangt hem op?
    e.zone = kiesZone(R);
    const st = raaktStuk(hij.stukken, e.zone, W, R);
    s -= hij.pantser + (st ? tegenhoudt(st, W) : 0);
    s *= 1 + 0.3 * Math.max(0, gunst(g, ik));
    let volMeter = false;
    if (gunst(g, ik) >= 1) { e.crit = volMeter = true; g.publiek = teken(ik) * 50; }
    else if (R() < W.krit) e.crit = true;
    if (e.crit) s *= 1.6;
    // een schild vangt een deel op; knotsen en bijlen slaan er beter doorheen
    if (hij.verdedigt) { e.geblokt = true; s *= 1 - (1 - hij.blok) * (1 - W.schild); }
    e.schade = Math.max(1, Math.round(s));
    // eigenschappen van de uitrusting mogen de schade nog aanpassen (e.schade) of iets extra's doen
    haak(g, ik, "bijRaak", { e, ev, doel: hij });
    haak(g, hij, "bijGeraakt", { e, ev, aanvaller: ik });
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
    if (st && !st.vast && st.duur <= 0) {
      hij.stukken = hij.stukken.filter((p) => p !== st);
      ev.push({ type: "pantserweg", wie: hij.id, plek: st.plek, id: st.id, naam: st.naam });
      schuifPubliek(g, ik, 8, ev, `${hij.naam} verliest zijn ${st.naam.toLowerCase()}!`);
    }
    if (!e.geblokt && hij.hp > 0 && R() < W.verdoof * (soort === "zwaar" ? 1.5 : 1)) {
      hij.verdoofd = true; ev.push({ type: "verdoofd", wie: hij.id });
    }
    if (volMeter) ev.push({ type: "publiek", publiek: g.publiek, delta: 0, tekst: "Kritieke treffer! Het publiek ontploft!" });
    else if (e.crit) schuifPubliek(g, ik, Math.round(e.schade * 1.6) + 10, ev, "Kritieke treffer! Het publiek ontploft!");
    else if (e.geblokt) schuifPubliek(g, hij, 4, ev, `${hij.naam} vangt de klap op!`);
    else schuifPubliek(g, ik, Math.round(e.schade * 1.6 + (soort === "zwaar" ? 8 : 0)), ev, soort === "zwaar" ? "Wat een klap! Het publiek brult!" : "Raak! Het publiek juicht.");
    valt(g, ik, hij, ev);
  },
  verdedig(g, ik, hij, ev) {
    ik.verdedigt = true; ik.sta = Math.min(ik.maxSta, ik.sta + 10);
    ev.push({ type: "verdedig", wie: ik.id });
  },
  uitdagen(g, ik, hij, ev) {
    ev.push({ type: "uitdagen", wie: ik.id });
    schuifPubliek(g, ik, 10 + ik.charisma * 2 + Math.round(g.rnd() * 6), ev, `${ik.naam} zweept het publiek op!`);
  },
  rust(g, ik, hij, ev) {
    const voor = ik.sta; ik.sta = Math.min(ik.maxSta, ik.sta + 25);
    ev.push({ type: "rust", wie: ik.id, erbij: ik.sta - voor });
    schuifPubliek(g, ik, -8, ev, "Het publiek verveelt zich…");
  },
};

function lopen(g, ik, hij, ev, type) {
  const van = ik.x;
  ik.x = clamp(ik.x + (type === "vooruit" ? 1 : -1) * richting(ik), 0, g.baan - (ik.grootte ?? 1)); ik.sta -= 3;
  ev.push({ type: "lopen", wie: ik.id, van, naar: ik.x });
  if (type === "terug") schuifPubliek(g, ik, -4, ev, "Het publiek fluit: niet weglopen!");
}
// rennen: tot 3 vakken in één keer, maar niet tegen een vijand aan of door de muur
function rennen(g, ik, hij, ev, type) {
  const van = ik.x, vooruit = type === "renvooruit";
  const n = Math.min(REN.vakken, vooruit ? ruimteVoor(g, ik) : ruimteAchter(g, ik));
  ik.x += (vooruit ? 1 : -1) * richting(ik) * n; ik.sta -= REN.kost;
  ev.push({ type: "lopen", wie: ik.id, van, naar: ik.x, ren: true });
  if (vooruit) schuifPubliek(g, ik, 5, ev, `${ik.naam} stormt naar voren!`);
  else schuifPubliek(g, ik, -6, ev, "Het publiek joelt: rent hij weg?");
}
