// Spelregels van een gevecht, los van de graphics (zo te testen in Node: scripts/check.js).
//
// Twee strijders staan op een baan van 9 vakken. Om de beurt doet elk één actie.
// Het publiek is de derde partij: een meter van -100 (voor de tegenstander) tot +100
// (voor jou). Spektakel trekt het publiek naar je toe, saai of laf spel duwt het weg.
// Wie het publiek mee heeft, slaat harder; bij een volle meter volgt een kritieke treffer.

export const BAAN = 9;

export const WAPENS = {
  framea: { naam: "Framea", schade: [6, 10], bereik: 2, soort: "steek" },
  gladius: { naam: "Gladius", schade: [6, 11], bereik: 1, soort: "steek" },
  bijl: { naam: "Bijl", schade: [8, 13], bereik: 1, soort: "slag" },
  knots: { naam: "Knots", schade: [7, 12], bereik: 1, soort: "slag" },
  geen: { naam: "Vuisten", schade: [2, 4], bereik: 1, soort: "steek" },
};

export const AANVALLEN = {
  snel: { naam: "Snel", kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { naam: "Normaal", kans: 0.7, maal: 1, kost: 14 },
  zwaar: { naam: "Zwaar", kans: 0.5, maal: 1.7, kost: 24 },
};

export function maakStrijder({ naam, kant, wapen = "framea", hp = 60, sta = 60, kracht = 4, beh = 4, pantser = 0, charisma = 3, blok = 0.45, x }) {
  // blok: welk deel van de schade nog doorkomt als je verdedigt (hangt af van je schild)
  return { naam, kant, wapen, hp, maxHp: hp, sta, maxSta: sta, kracht, beh, pantser, charisma, blok, x, verdedigt: false };
}

export function maakGevecht(speler, tegen, rnd = Math.random) {
  return { a: speler, b: tegen, publiek: 0, beurt: "a", ronde: 1, klaar: null, rnd };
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

export function binnenBereik(g, w) { return afstand(g) <= WAPENS[g[w].wapen].bereik; }

export function trefkans(g, w, soort) {
  const me = g[w], hij = g[ander(g, w)];
  let k = AANVALLEN[soort].kans + (me.beh - hij.beh) * 0.02;
  if (hij.verdedigt) k -= 0.15;
  if (me.sta < me.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}

// Welke acties mag kant w nu doen? Geeft per actie { mag, waarom }.
export function opties(g, w) {
  const me = g[w], d = afstand(g), r = binnenBereik(g, w), o = {};
  o.vooruit = { mag: d > 1 && me.sta >= 3, waarom: d <= 1 ? "Je staat er al tegenaan" : "Te moe" };
  o.terug = { mag: (w === "a" ? me.x > 0 : me.x < BAAN - 1) && me.sta >= 3, waarom: "Je staat tegen de muur" };
  for (const s of Object.keys(AANVALLEN)) o[s] = { mag: r && me.sta >= AANVALLEN[s].kost, waarom: !r ? "Te ver weg" : "Te moe", kans: trefkans(g, w, s) };
  o.verdedig = { mag: true }; o.uitdagen = { mag: true }; o.rust = { mag: true };
  return o;
}

// Voert een actie uit en geeft een lijst gebeurtenissen terug (voor animaties en tekst).
export function doe(g, actie) {
  if (g.klaar) return [];
  const w = g.beurt, me = g[w], hijW = ander(g, w), hij = g[hijW], ev = [], R = g.rnd;
  me.verdedigt = false;
  // elke beurt een beetje op adem komen; het publiek mee hebben geeft vleugels
  const bij = 5 + (gunst(g, w) > 0.5 ? 3 : 0);
  me.sta = Math.min(me.maxSta, me.sta + bij);
  const opt = opties(g, w)[actie];
  if (!opt?.mag) actie = "verdedig";
  const dir = w === "a" ? 1 : -1;

  if (actie === "vooruit" || actie === "terug") {
    const van = me.x, stap = actie === "vooruit" ? dir : -dir;
    me.x = clamp(me.x + stap, 0, BAAN - 1); me.sta -= 3;
    ev.push({ type: "lopen", wie: w, van, naar: me.x });
    if (actie === "terug") schuifPubliek(g, w, -4, ev, "Het publiek fluit: niet weglopen!");
  } else if (AANVALLEN[actie]) {
    const A = AANVALLEN[actie], W = WAPENS[me.wapen];
    me.sta -= A.kost;
    const raak = R() < trefkans(g, w, actie);
    const e = { type: "aanval", wie: w, soort: actie, wapen: W.soort, raak, schade: 0, crit: false, geblokt: false };
    if (raak) {
      let s = (W.schade[0] + R() * (W.schade[1] - W.schade[0])) * A.maal + me.kracht * 0.5 - hij.pantser;
      s *= 1 + 0.3 * Math.max(0, gunst(g, w));
      if (gunst(g, w) >= 1) { e.crit = true; s *= 1.6; g.publiek = w === "a" ? 50 : -50; }
      if (hij.verdedigt) { e.geblokt = true; s *= hij.blok; }
      e.schade = Math.max(1, Math.round(s));
      hij.hp = Math.max(0, hij.hp - e.schade);
      ev.push(e);
      if (e.crit) ev.push({ type: "publiek", publiek: g.publiek, delta: 0, tekst: "Kritieke treffer! Het publiek ontploft!" });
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
    return o.vooruit.mag ? "vooruit" : "rust";
  }
  if (me.sta < 10) return R() < 0.5 ? "verdedig" : "rust";
  const kansen = [
    ["snel", 3], ["normaal", 4], ["zwaar", hij.hp < hij.maxHp * 0.35 ? 4 : 2],
    ["verdedig", me.hp < me.maxHp * 0.35 ? 2.5 : 1], ["uitdagen", gunst(g, w) > 0.7 ? 0.2 : 0.7],
  ].filter(([a]) => o[a].mag);
  let t = R() * kansen.reduce((s, [, n]) => s + n, 0);
  for (const [a, n] of kansen) if ((t -= n) <= 0) return a;
  return "verdedig";
}
