// Hoe een aanval eruitziet. Alleen beeld: of hij raakt en hoe hard, beslist strijd.js.
//
//   SLAGEN      de bewegingen: sleutelhoudingen waartussen gemengd wordt (per wapensoort in aanvallen/)
//   PER_WAPEN   welke beweging bij welke aanval hoort, per wapensoort (cat in WAPENS) of per wapen
//   aanvalVan   kiest de beweging en richt hem op de hoogte waar je op mikt
//
// Regels (scripts/check/aanvallen.js bewaakt ze): speren steken alleen, knotsen en bijlen slaan alleen, zwaarden
// kunnen allebei, en binnen een wapensoort ziet elke aanval er anders uit.
//
// Een houding is een (deel van een) pose uit POSES (figuur.js), plus:
//   draai  romp om zijn as (+ = uithalen)       wy    wapen opzij (graden)
//   hop    omhoog (meter)                       stap  naar voren, 1 = tot waar het wapen raakt
//   twee   linkerhand aan de steel (0..1)       greep waar op de steel (meter vanaf de rechterhand)
// Een sleutel is [tijd in s, houding, verloop]: "hard" versnelt tot de klap, "uit" remt af, anders vloeiend.
// raak: wanneer de klap valt (daar is ook een sleutel); stop: hoe lang alles dan even stilstaat.
import { POSES, blendPose } from "./figuur.js";

import { speer } from "./aanvallen/speer.js";
import { zwaard } from "./aanvallen/zwaard.js";
import { bijl } from "./aanvallen/bijl.js";
import { knots } from "./aanvallen/knots.js";
import { vuist } from "./aanvallen/vuist.js";
import { monster } from "./aanvallen/monster.js";
import { kunsten } from "./aanvallen/kunsten.js";

export const SLAGEN = { ...speer, ...zwaard, ...bijl, ...knots, ...vuist, ...monster, ...kunsten };

// Per aanval: een beweging, of per zone een andere (rest = de overige zones), of een rij: de zoveelste klap
// van een vaardigheid. Een vaardigheid zonder regel valt terug op zijn anim (snel, normaal, zwaar).
export const PER_WAPEN = {
  speer: { snel: "prik", normaal: { hoofd: "bovenhands", benen: "lageSteek", rest: "stoot" }, zwaar: "uitval", doorsteek: "stormsteek" },
  zwaard: { snel: "korteSteek", normaal: "dwarsslag", zwaar: "schuineHouw", flits: ["korteSteek", "opwaarts"], bloedhaal: "bloedhaal" },
  pugio: { snel: "korteSteek", normaal: "onderhands", zwaar: "dolkstoot", flits: ["onderhands", "korteSteek"], bloedhaal: "bloedhaal" },
  bijl: { snel: "hak", normaal: "bijlzwaai", zwaar: "klapVanBoven", splijt: "terugslag" },
  knots: { snel: "tik", normaal: { benen: "benenzwaai", rest: "zwaai" }, zwaar: "beuk", verpletter: "sprongklap", aardbeving: "grondklap" },
  vuist: { snel: "linkse", normaal: "rechtse", zwaar: "opstoot" },
  klauw: { snel: "hap", normaal: "hap", zwaar: "hap" },
};
// Vaardigheden die met het lijf gaan, welk wapen je ook draagt.
const LIJF = { handpalm: "handpalm", drukpunt: "drukpunt", wervelschop: "wervelschop", vuistenregen: ["linkse", "rechtse", "opstoot"], schildstoot: "schildstoot", stormram: "ram" };

// Hoger of lager mikken: dit komt bij de houding op (de uithaal krijgt er een deel van).
const HOOGTE = {
  steek: { hoofd: { R: -34, w: -5, lean: -3 }, armen: { R: -12, w: -2 }, romp: {}, benen: { R: 14, w: 12, lean: 10, zak: 1 } },
  slag: { hoofd: { R: -30, w: -14, lean: -4 }, armen: { R: -10, w: -4 }, romp: {}, benen: { R: 18, w: 14, lean: 10, zak: 1 } },
  stoot: { hoofd: { R: -20, lean: -2 }, armen: { R: -6 }, romp: { R: 4 }, benen: { R: 26, lean: 16, zak: 1 } },
};
function richt(S, zone) {
  const H = HOOGTE[S.soort]?.[zone];
  if (S.hoog || S.vast || !H) return S.k;                // deze beweging heeft al zijn eigen hoogte
  const arm = S.hand ?? "R";
  return S.k.map(([t, h, v], i) => {
    const deel = t < S.raak ? 0.35 : 1, p = { ...h };
    p[arm] = [h[arm][0] + (H.R ?? 0) * deel, ...h[arm].slice(1)];
    p.w = (h.w ?? POSES.staan.w) + (H.w ?? 0) * deel; p.lean = (h.lean ?? POSES.staan.lean) + (H.lean ?? 0) * deel;
    if (H.zak) for (const [b, dij, knie] of [["Rl", -24, 44], ["Ll", 2, 42]]) { const [a, c] = h[b] ?? POSES.staan[b]; p[b] = [Math.max(-72, a + dij * deel), Math.min(96, c + knie * deel)]; }
    return [t, p, v];
  });
}

// w: { cat, wapen (id) }; soort: snel | normaal | zwaar; vaardigheid: id of null; keer: de hoeveelste klap
// daarvan; schild: dan blijft de linkerhand aan het schild.
export function aanvalVan({ cat, wapen, soort = "normaal", vaardigheid = null, zone = "romp", keer = 0, schild = false }) {
  const T = PER_WAPEN[wapen] ?? PER_WAPEN[cat] ?? PER_WAPEN.vuist;
  let id = LIJF[vaardigheid] ?? T[vaardigheid] ?? T[soort] ?? T.normaal;
  if (Array.isArray(id)) id = id[keer % id.length];
  if (typeof id === "object") id = id[zone] ?? id.rest;
  const S = SLAGEN[id];
  const k = richt(S, zone).map(([t, h, v]) => [t, { ...POSES.staan, ...h, ...(schild ? { twee: 0 } : null) }, v]);
  return { ...S, id, k, duur: k.at(-1)[0] + S.stop };
}

const VERLOOP = { hard: (t) => t * t * t, uit: (t) => 1 - (1 - t) ** 3, zacht: (t) => t * t * (3 - 2 * t) };
// De houding op tijd t (s), beginnend vanuit de houding van.
export function houdingOp(a, t, van) {
  if (t > a.raak) t = Math.max(a.raak, t - a.stop);
  let t0 = 0;
  for (const [tijd, naar, verloop] of a.k) {
    if (t <= tijd) return blendPose(van, naar, VERLOOP[verloop ?? "zacht"](Math.max(0, (t - t0) / (tijd - t0))));
    t0 = tijd; van = naar;
  }
  return van;
}
