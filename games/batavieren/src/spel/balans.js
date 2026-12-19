// Het balansmodel: alle getallen van een 1-tegen-1 in procenten en vermenigvuldigers, plus een
// rekenmachine die duels doorrekent. Los van de motor (strijd.js) en de graphics: dit is de
// "rekensom" waar de motor later naartoe gaat. scripts/balans.js gebruikt het om tabellen te maken
// en te controleren of de balans klopt (zelfde level en tier = zelfde geld uitgegeven).
//
// Kort de formules (ontwerp: docs/balans/schaal.md en balancing.md):
//   leven        60 · (1 + 4% · (level − 1))
//   uithouding   60 · (1 + 1% · (Uithouding − 1)), kosten × (1 + 1% · (level − 1))
//   schade       wapenbasis · variant · 1,12^(T−1) · (1 + 0,8% · (level − 1)) · aanval · zone · graad · krit · open · publiek
//   trefkans     basis + 0,25% · (level_a − level_v) + zone + 8% · woede + 5% wissel + 15% open − 15% verdedigt − voorspelbaar − gewicht,
//                tussen 10% en 95% (voorspelbaar: dezelfde aanval 3× of vaker achter elkaar, −8% per keer)
//   pantser      doorgelaten = ruw · (1 − bescherming_soort · (1 − doorslag)), bescherming max 75%
//   slijtage     stevigheid −= ruw · breek; op = stuk ligt eraf (alleen dit gevecht)
// T is de tier: het gebied waar het spul vandaan komt. Zelfde tier = zelfde prijsklasse.

import { toeval } from "./toeval.js";

export const GROEI = 1.12;                 // per tier: schade en stevigheid
export const MAX_BESCHERMING = 0.75;
export const BESCHERMING_PER_TIER = 0.015; // procentpunt per tier
export const BLOK_PER_TIER = 0.02, MAX_BLOK = 0.85;
export const tierMaal = (T) => GROEI ** (T - 1);

export const GEBIEDEN = ["Woud", "Noviomagus", "Venen", "Castellum", "Hoogland", "Brandend dorp", "Kust", "Colonia", "Teutoburgerwoud", "Roma"];
export const levelVoorGebied = (T) => Math.max(1, 10 * T - 5);

export const AANVAL = {
  snel: { kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { kans: 0.7, maal: 1, kost: 14 },
  zwaar: { kans: 0.5, maal: 1.7, kost: 24 },
};
export const ZONE = {
  hoofd: { kans: 0.18, mik: -0.12, maal: 1.35, stuk: "helm" },
  romp: { kans: 0.46, mik: 0.05, maal: 1, stuk: "borst" },
  armen: { kans: 0.18, mik: 0, maal: 0.85, stuk: "armen" },
  benen: { kans: 0.18, mik: 0, maal: 0.9, stuk: "benen" },
};
export const GRAAD = { schampt: { deel: 0.25, maal: 0.5, slijt: 0.5, pantser: 1 }, voltreffer: { deel: 0.2, maal: 1.3, slijt: 1.25, pantser: 0.5 } };
export const KRIT = 1.6;
export const RITME = { woede: 0.08, woedeKrit: 0.05, maxWoede: 3, wissel: 0.05, combo: 3, saai: 3, voorspelbaar: 0.08, maxVoorspelbaar: 0.24, open: 0.15, openMaal: 1.25, verdedigt: 0.15 };
export const RUST = 0.4, ADEM = 0.15;      // deel van je uithouding terug bij rusten / verdedigen zonder geraakt te worden
export const PUBLIEK = { max: 0.3, raak: 0.05, combo: 0.12, saai: -0.04, rust: -0.08 };
export const AFSTAND = { start: 4, ren: 3, renKost: 12, dichtbij: -0.15 };

// Schadesoorten van een wapen (samen 1): snij, prik, stomp.
// door: doorslag (deel van de bescherming dat niet telt), breek: × ruwe schade op de stevigheid,
// krit, verdoof: kansen; kans: + trefkans; gewicht: + kosten in uithouding; tweehandig: geen schild.
export const WAPEN = {
  speer: { naam: "Speer", basis: 7.9, bereik: 2, delen: { prik: 1 },
    v: { A: { maal: 1, door: 0.1, krit: 0.04, breek: 0.8 }, B: { maal: 1.1, door: 0.05, krit: 0.03, breek: 1, kans: -0.03, gewicht: 0.1 }, C: { maal: 0.95, door: 0.3, krit: 0.05, breek: 0.8 } } },
  zwaard: { naam: "Zwaard", basis: 8, bereik: 1, delen: { snij: 1 },
    v: { A: { maal: 1, door: 0.1, krit: 0.08, breek: 0.6 }, B: { maal: 1.05, door: 0.05, krit: 0.06, breek: 0.7, gewicht: 0.1 }, C: { maal: 0.95, door: 0.2, krit: 0.15, breek: 0.5, delen: { snij: 0.5, prik: 0.5 } } } },
  knots: { naam: "Knots en hamer", basis: 8.4, bereik: 1, delen: { stomp: 1 }, kans: -0.08, gewicht: 0.25,
    v: { A: { maal: 1, door: 0.15, krit: 0.04, breek: 1.8, verdoof: 0.1 }, B: { maal: 1.08, door: 0.1, krit: 0.03, breek: 2, verdoof: 0.14, tweehandig: true, gewicht: 0.15 }, C: { maal: 0.95, door: 0.3, krit: 0.04, breek: 2.2, verdoof: 0.1 } } },
  bijl: { naam: "Bijl", basis: 8, bereik: 1, delen: { snij: 0.6, stomp: 0.4 }, kans: -0.04, gewicht: 0.12,
    v: { A: { maal: 1, door: 0.15, krit: 0.06, breek: 1.2 }, B: { maal: 1.15, door: 0.15, krit: 0.06, breek: 1.4, kans: -0.05, tweehandig: true, gewicht: 0.15 }, C: { maal: 0.9, door: 0.15, krit: 0.1, breek: 1.1, kans: 0.05 } } },
  afstand: { naam: "Afstand", afstand: true,
    v: { A: { naam: "boog", basis: 10, bereik: 5, delen: { prik: 1 }, maal: 1, door: 0.1, krit: 0.08, breek: 0.5, tweehandig: true },
         B: { naam: "kruisboog", basis: 13.5, bereik: 6, delen: { prik: 1 }, maal: 1, door: 0.35, krit: 0.06, breek: 0.7, herladen: 1, tweehandig: true },
         C: { naam: "slinger", basis: 8.75, bereik: 4, delen: { stomp: 1 }, maal: 1, door: 0.1, krit: 0.04, breek: 0.8, verdoof: 0.08 } } },
};
// Pantser per plek, variant A gebalanceerd, B zwaar, C gewatteerd. Bescherming op tier 1 per soort, S = stevigheid op tier 1.
export const PANTSER = {
  helm: { A: { b: { snij: 0.4, prik: 0.3, stomp: 0.2 }, S: 32 }, B: { b: { snij: 0.5, prik: 0.4, stomp: 0.3 }, S: 42, gewicht: 0.02 }, C: { b: { snij: 0.25, prik: 0.2, stomp: 0.4 }, S: 28 } },
  borst: { A: { b: { snij: 0.5, prik: 0.4, stomp: 0.25 }, S: 56 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 90, gewicht: 0.04 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.5 }, S: 54 } },
  armen: { A: { b: { snij: 0.45, prik: 0.35, stomp: 0.2 }, S: 24 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 36, gewicht: 0.02 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.45 }, S: 24 } },
  benen: { A: { b: { snij: 0.45, prik: 0.35, stomp: 0.2 }, S: 32 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 48, gewicht: 0.02 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.45 }, S: 32 } },
};
export const SCHILD = { A: { blok: 0.55, S: 20 }, B: { blok: 0.7, S: 30, gewicht: 0.04 }, C: { blok: 0.4, S: 14, kans: 0.05 } };
export const PLEKKEN = ["helm", "borst", "armen", "benen"];

// ── formules ─────────────────────────────────────────────────────────────────────────────────

export function wapenVan(cat, v = "A", T = 1, { zeldzaam = 1, smid = 0 } = {}) {
  const C = WAPEN[cat], V = C.v[v];
  const basis = V.basis ?? C.basis;
  return { cat, v, T, naam: V.naam ?? C.naam, bereik: V.bereik ?? C.bereik, delen: V.delen ?? C.delen, afstand: !!C.afstand,
    schade: basis * V.maal * tierMaal(T) * zeldzaam * (1 + 0.08 * smid),
    door: V.door ?? 0, krit: V.krit ?? 0, breek: V.breek ?? 1, verdoof: V.verdoof ?? 0, kans: (C.kans ?? 0) + (V.kans ?? 0),
    gewicht: (C.gewicht ?? 0) + (V.gewicht ?? 0), tweehandig: !!V.tweehandig, herladen: V.herladen ?? 0 };
}
export function pantserVan(plek, v, T = 1, { zeldzaam = 1, dracht = 1 } = {}) {
  const P = PANTSER[plek][v];
  return { plek, v, T, b: Object.fromEntries(Object.entries(P.b).map(([s, x]) => [s, Math.min(MAX_BESCHERMING, x + BESCHERMING_PER_TIER * (T - 1))])),
    S: P.S * tierMaal(T) * zeldzaam * (1 + 0.01 * (dracht - 1)), kans: P.kans ?? 0, gewicht: P.gewicht ?? 0 };
}
export function schildVan(v, T = 1, { zeldzaam = 1, dracht = 1 } = {}) {
  const P = SCHILD[v];
  return { v, T, blok: Math.min(MAX_BLOK, P.blok + BLOK_PER_TIER * (T - 1)), S: P.S * tierMaal(T) * zeldzaam * (1 + 0.01 * (dracht - 1)), kans: P.kans ?? 0, gewicht: P.gewicht ?? 0 };
}
// Welk deel van een klap een stuk tegenhoudt (per schadesoort het deel van de klap × de bescherming).
export const tegen = (stuk, W, graad = "raak") => (stuk ? Object.entries(W.delen).reduce((t, [s, d]) => t + d * (stuk.b[s] ?? 0), 0) * (1 - W.door) * (graad === "voltreffer" ? GRAAD.voltreffer.pantser : 1) : 0);

// Een strijder. pantser: { helm: "A", borst: "B", … } (weglaten = niks op die plek), schild: "A"/"B"/"C"/null.
// level: alle skills op dat level, tenzij skills { kracht, gezondheid, uithouding, aanval, behendigheid, dracht } iets anders zeggen.
// tactiek: zie TACTIEKEN.
export function strijder({ naam = "", level = 1, T = 1, wapen = ["zwaard", "A"], pantser = {}, schild = null, skills = {}, tactiek = "slim", staMaal = 1 } = {}) {
  const sk = { kracht: level, gezondheid: level, uithouding: level, aanval: level, behendigheid: level, dracht: level, ...skills };
  const W = wapenVan(wapen[0], wapen[1], wapen[2] ?? T);
  const stukken = Object.fromEntries(Object.entries(pantser).filter(([, v]) => v).map(([plek, v]) => [plek, pantserVan(plek, v, T, { dracht: sk.dracht })]));
  const sch = schild && !W.tweehandig ? schildVan(schild, T, { dracht: sk.dracht }) : null;
  const gewicht = W.gewicht + Object.values(stukken).reduce((t, p) => t + p.gewicht, 0) + (sch?.gewicht ?? 0);
  const kans = W.kans + Object.values(stukken).reduce((t, p) => t + p.kans, 0) + (sch?.kans ?? 0);
  const hp = 60 * (1 + 0.04 * (sk.gezondheid - 1));
  const sta = 60 * (1 + 0.01 * (sk.uithouding - 1)) * staMaal;
  return { naam: naam || `${W.naam} ${wapen[1]}`, level, T, sk, W, stukken, schild: sch, gewicht, kans, hp, maxHp: hp, sta, maxSta: sta,
    krachtMaal: 1 + 0.008 * (sk.kracht - 1), kostMaal: 1 + 0.01 * (level - 1), tactiek };
}
// Kosten groeien mee met je level (zoals je uithouding bij een gemiddelde speler): wie Uithouding hoger
// traint dan de rest, houdt het langer vol.
export const kost = (ik, soort) => AANVAL[soort].kost * (1 + ik.gewicht) * (ik.kostMaal ?? 1);
const renKost = (ik) => AFSTAND.renKost * (ik.kostMaal ?? 1);

// Dezelfde aanval voor de derde keer achter elkaar: de ander ziet hem aankomen (−8% per keer, max −24%).
export const voorspelbaar = (ik, soort) => (ik.vorige === soort && ik.zelfde >= 2 ? Math.min(RITME.maxVoorspelbaar, RITME.voorspelbaar * (ik.zelfde - 1)) : 0);
// trefkans van ik op hij met deze aanval (zone null = niet gemikt)
export function trefkans(ik, hij, soort, zone, d = 1) {
  let k = AANVAL[soort].kans + 0.0025 * (ik.sk.aanval - hij.sk.behendigheid) + ik.kans + (zone ? ZONE[zone].mik : 0)
    + RITME.woede * ik.woede + (ik.vorige && ik.vorige !== soort ? RITME.wissel : 0) - voorspelbaar(ik, soort) + (hij.open ? RITME.open : 0) - (hij.verdedigt ? RITME.verdedigt : 0);
  if (ik.W.afstand && !hij.W.afstand && d <= hij.W.bereik) k += AFSTAND.dichtbij;   // de ander staat er bovenop
  return Math.min(0.95, Math.max(0.1, k));
}
// verwachte schade van één klap (zonder toeval), om tactieken te laten kiezen en tabellen te maken
export function verwacht(ik, hij, soort, zone, d = 1, combo = false) {
  const k = trefkans(ik, hij, soort, zone, d);
  const A = AANVAL[soort], maal = combo ? Math.max(A.maal, AANVAL.zwaar.maal) : A.maal;
  const zones = zone ? [[zone, 1]] : Object.entries(ZONE).map(([z, Z]) => [z, Z.kans]);
  let s = 0;
  for (const [z, p] of zones) {
    const st = hij.stukken[ZONE[z].stuk];
    const ruw = ik.W.schade * ik.krachtMaal * maal * ZONE[z].maal * (hij.open ? RITME.openMaal : 1) * (1 + (KRIT - 1) * (ik.W.krit + RITME.woedeKrit * ik.woede));
    s += p * ruw * (1 - tegen(st && st.over > 0 ? st : null, ik.W)) * (1 - 0.25 * 0.5 + 0.2 * 0.3); // gemiddelde graad
  }
  const blok = hij.verdedigt && hij.schild?.over > 0 ? hij.schild.blok : 0;
  return k * s * (1 - blok);
}

// ── tactieken: wat een strijder doet als hij aan de beurt is ────────────────────────────────
// geven { actie: "aanval"|"rust"|"verdedig"|"ren"|"herlaad", soort?, zone? }
const kanAanval = (ik, soort) => ik.sta >= kost(ik, soort);
function vast(soort) {
  return (ik) => (kanAanval(ik, soort) ? { actie: "aanval", soort } : kanAanval(ik, "snel") ? { actie: "aanval", soort: "snel" } : { actie: "rust" });
}
export const TACTIEKEN = {
  snel: vast("snel"),
  normaal: vast("normaal"),
  zwaar: vast("zwaar"),
  // netjes afwisselen: snel, normaal, zwaar, … (wisselbonus elke klap, nooit saai)
  afwisselen(ik) {
    const rij = ["snel", "normaal", "zwaar"], volgende = rij[(rij.indexOf(ik.vorige) + 1) % 3];
    for (const s of [volgende, ...rij]) if (kanAanval(ik, s)) return { actie: "aanval", soort: s };
    return { actie: "rust" };
  },
  // slim: kiest de klap met de meeste verwachte schade per uithouding, mikt op een blote zone,
  // gebruikt combo's, ontwijkt saai, verdedigt met een schild als de ander een zware klap aankondigt,
  // en rust op tijd.
  slim(ik, hij, d) {
    if (hij.plan === "zwaar" && ik.schild?.over > 0 && !ik.verdedigtVorige) return { actie: "verdedig" };
    const combo = ik.reeks >= RITME.combo;
    let best = null;
    for (const soort of ["snel", "normaal", "zwaar"]) {
      if (!kanAanval(ik, soort)) continue;
      if (ik.zelfde >= RITME.saai - 1 && ik.vorige === soort && !combo) continue;
      for (const zone of [null, "romp", "hoofd", "armen", "benen"]) {
        const e = verwacht(ik, hij, soort, zone, d, combo);
        const w = e / (kost(ik, soort) + 10);                  // + 10: een beurt kost ook iets
        if (!best || w > best.w) best = { w, soort, zone };
      }
    }
    // weinig uithouding over en de ander staat er niet slecht voor: eerst rusten
    if (!best || (ik.sta < kost(ik, "normaal") && hij.hp > ik.W.schade)) return { actie: "rust" };
    return { actie: "aanval", soort: best.soort, zone: best.zone };
  },
};

// ── een duel ─────────────────────────────────────────────────────────────────────────────────
const kopie = (s) => ({ ...s, hp: s.maxHp, sta: s.maxSta, woede: 0, reeks: 0, zelfde: 0, vorige: null, open: false, verdedigt: false, verdedigtVorige: false,
  geraakt: false, verdoofd: false, herladen: 0, publiek: 0, plan: null, telling: { klappen: 0, raak: 0, schade: 0, rust: 0, sta: 0, stukkenEraf: 0 },
  stukken: Object.fromEntries(Object.entries(s.stukken).map(([k, p]) => [k, { ...p, over: p.S }])), schild: s.schild ? { ...s.schild, over: s.schild.S } : null });

function kiesZoneWillekeurig(R) { let r = R(); for (const [z, Z] of Object.entries(ZONE)) if ((r -= Z.kans) < 0) return z; return "romp"; }

function klap(ik, hij, soort, zone, d, R, combo) {
  const A = AANVAL[soort], k = trefkans(ik, hij, soort, zone, d), w = R();
  ik.telling.klappen++;
  if (w >= k) { ik.woede = Math.min(RITME.maxWoede, ik.woede + 1); ik.open = true; ik.reeks = 0; return; }
  const graad = w >= k * (1 - GRAAD.schampt.deel) ? "schampt" : w < k * GRAAD.voltreffer.deel ? "voltreffer" : "raak";
  hij.geraakt = true;
  const z = zone ?? kiesZoneWillekeurig(R);
  let ruw = ik.W.schade * ik.krachtMaal * (combo ? Math.max(A.maal, AANVAL.zwaar.maal) : A.maal) * ZONE[z].maal * (1 + PUBLIEK.max * Math.max(0, ik.publiek));
  if (hij.open) ruw *= RITME.openMaal;
  if (graad !== "schampt" && R() < ik.W.krit + RITME.woedeKrit * ik.woede) ruw *= KRIT;
  if (graad === "schampt") ruw *= GRAAD.schampt.maal; else if (graad === "voltreffer") ruw *= GRAAD.voltreffer.maal;
  ik.woede = 0; ik.reeks++;
  ik.publiek = Math.min(1, ik.publiek + (combo ? PUBLIEK.combo : PUBLIEK.raak));
  // schild (alleen als hij verdedigt): de klap komt helemaal op het schild
  if (hij.verdedigt && hij.schild?.over > 0 && R() < hij.schild.blok) {
    hij.schild.over -= ruw * ik.W.breek * (graad === "schampt" ? GRAAD.schampt.slijt : 1);
    if (hij.schild.over <= 0) hij.telling.stukkenEraf++;
    return;
  }
  const st = hij.stukken[ZONE[z].stuk];
  let door = ruw;
  if (st && st.over > 0) {
    door = ruw * (1 - tegen(st, ik.W, graad));
    st.over -= ruw * ik.W.breek * (graad === "schampt" ? GRAAD.schampt.slijt : graad === "voltreffer" ? GRAAD.voltreffer.slijt : 1);
    if (st.over <= 0) hij.telling.stukkenEraf++;
  }
  hij.hp -= door; ik.telling.raak++; ik.telling.schade += door;
  if (graad !== "schampt" && R() < ik.W.verdoof * (soort === "zwaar" || combo ? 1.5 : 1)) hij.verdoofd = true;
}

// Speelt één duel. Geeft { winnaar: 0|1|null, beurten, a, b } (a en b: tellingen en wat er over is).
export function duel(A, B, { seed = 1, maxBeurten = 200, afstand = null, begint = null } = {}) {
  const R = toeval(Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b));     // seed eerst husselen: opeenvolgende seeds lijken anders op elkaar
  const s = [kopie(A), kopie(B)];
  let d = afstand ?? AFSTAND.start;
  let beurt = begint ?? (R() < 0.5 ? 0 : 1), n = 0;
  for (; n < maxBeurten && s[0].hp > 0 && s[1].hp > 0; n++, beurt = 1 - beurt) {
    const ik = s[beurt], hij = s[1 - beurt];
    // begin van je beurt: verdedigde je en raakte niemand je, dan kom je op adem
    if (ik.verdedigt && !ik.geraakt) ik.sta = Math.min(ik.maxSta, ik.sta + ADEM * ik.maxSta);
    ik.verdedigtVorige = ik.verdedigt; ik.verdedigt = false; ik.geraakt = false;
    if (ik.verdoofd) { ik.verdoofd = false; hij.open = false; continue; }
    if (ik.herladen > 0) { ik.herladen--; hij.open = false; continue; }
    let keuze;
    if (d > ik.W.bereik) keuze = { actie: "ren" };
    else keuze = (TACTIEKEN[ik.tactiek] ?? TACTIEKEN.slim)(ik, hij, d);
    if (keuze.actie === "ren") {
      if (ik.sta >= renKost(ik)) { ik.sta -= renKost(ik); ik.telling.sta += renKost(ik); d = Math.max(ik.W.bereik, d - AFSTAND.ren); }
      else d = Math.max(ik.W.bereik, d - 1);
    } else if (keuze.actie === "rust") {
      ik.sta = Math.min(ik.maxSta, ik.sta + RUST * ik.maxSta); ik.telling.rust++; ik.publiek = Math.max(-1, ik.publiek + PUBLIEK.rust); ik.reeks = 0;
    } else if (keuze.actie === "verdedig") {
      ik.verdedigt = true;
    } else {
      const combo = ik.reeks >= RITME.combo;
      const c = kost(ik, keuze.soort); ik.sta -= c; ik.telling.sta += c;
      ik.zelfde = ik.vorige === keuze.soort ? ik.zelfde + 1 : 1;
      if (ik.zelfde >= RITME.saai) ik.publiek = Math.max(-1, ik.publiek + PUBLIEK.saai);
      klap(ik, hij, keuze.soort, keuze.zone ?? null, d, R, combo);
      if (combo) ik.reeks = 0;
      ik.vorige = keuze.soort;
      if (ik.W.herladen) ik.herladen = ik.W.herladen;
    }
    hij.open = false;                      // wie open stond, heeft dat gehad
    // aankondiging: wat ik volgende beurt van plan ben (de ander ziet het)
    const p = ik.hp > 0 && d <= ik.W.bereik ? (TACTIEKEN[ik.tactiek] ?? TACTIEKEN.slim)(ik, hij, d) : null;
    ik.plan = p?.actie === "aanval" ? p.soort : p?.actie ?? null;
  }
  const winnaar = s[0].hp <= 0 ? 1 : s[1].hp <= 0 ? 0 : null;
  return { winnaar, beurten: n, a: s[0], b: s[1] };
}

// Speelt n duels (vaste seeds, dus elke keer dezelfde uitkomst) en geeft de kansen.
export function simuleer(A, B, n = 1000, seed = 1) {
  let wa = 0, wb = 0, beurten = 0, klappenA = 0, raakA = 0, rustA = 0, staA = 0, raakB = 0;
  for (let i = 0; i < n; i++) {
    const u = duel(A, B, { seed: seed * 7919 + i, begint: i % 2 });   // om de beurt begint de een of de ander
    if (u.winnaar === 0) wa++; else if (u.winnaar === 1) wb++;
    beurten += u.beurten; klappenA += u.a.telling.klappen; raakA += u.a.telling.raak; rustA += u.a.telling.rust; staA += u.a.telling.sta; raakB += u.b.telling.raak;
  }
  return { winA: wa / n, winB: wb / n, gelijk: (n - wa - wb) / n, beurten: beurten / n, raakA: raakA / n, raakB: raakB / n,
    trefA: klappenA ? raakA / klappenA : 0, rustA: rustA / n, staA: staA / n };
}

// Een standaardset: alle vier plekken in dezelfde variant, plus een schild van die variant.
export const set = (v, schild = true) => ({ pantser: Object.fromEntries(PLEKKEN.map((p) => [p, v])), schild: schild ? v : null });
