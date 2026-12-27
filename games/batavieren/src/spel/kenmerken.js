// Kenmerken en aanpassingen: hoe je uitrusting en je punten je in een gevecht veranderen, zonder
// dat de motor (strijd.js) iets van items of levels weet.
//
// Een KENMERK is een label op wat je doet: "ren", "snel", "zwaar", "schop", "vaardigheid" … Elke
// actie heeft er een paar (ACTIE_KENMERKEN), een vaardigheid zet ze zelf in VAARDIGHEDEN
// (kenmerken: [...]), en de schadesoorten (snij, stomp, vuur …) tellen ook als kenmerk van een klap.
//
// Een AANPASSING verandert iets, eventueel alleen als een voorwaarde klopt:
//   { stat: "kracht", plus: 2 }            een waarde van de strijder (hp, sta, kracht, beh, charisma, pantser)
//   { stat: "sta", maal: 1.1 }
//   { stat: "spreuk", plus: 4 }            spreukkracht: elke punt maakt je spreuken 1% sterker (ook gif en genezen)
//   { stat: "begin" | "balk" | "plekken", plus }   je bezieling: waarmee je begint, hoe lang de balk is, en hoeveel moves je meeneemt (spel/moves.js: plekken)
//   { kenmerk: "ren", kost: 0.85 }         wat acties met dit kenmerk aan uithouding kosten (×)
//   { kenmerk: "zwaar", schade: 1.1 }      hoe hard ze aankomen (×); bij een schadesoort naar zijn deel van de klap
//   { kenmerk: "snel", kans: 0.03 }        trefkans erbij
//   …, als: "zonderSchild"                 alleen als de voorwaarde (VOORWAARDEN) klopt
// Aanpassingen komen van items (ITEMS: aanpassingen: [...]), van je punten (spel/level.js) en later
// van mods, talenten of tijdelijke effecten. bouwAanpassingen() telt ze op tot strijder.aanp.
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { SOORTEN } from "./regels.js";

export const KENMERKEN = {
  aanval: "aanvallen", snel: "snelle aanvallen", zwaar: "zware aanvallen", schiet: "schieten", schop: "schoppen",
  lopen: "lopen", ren: "rennen", verdedig: "verdedigen", rust: "rusten", publiek: "het publiek opzwepen",
  vaardigheid: "vaardigheden", martiaal: "vechtkunst", spreuk: "spreuken",
  ...Object.fromEntries(Object.entries(SOORTEN).map(([k, S]) => [k, `${S.naam.toLowerCase()}`])),
};
export const ACTIE_KENMERKEN = {
  snel: ["aanval", "snel"], normaal: ["aanval"], zwaar: ["aanval", "zwaar"], schop: ["schop"], schiet: ["aanval", "schiet"],
  vooruit: ["lopen"], terug: ["lopen"], renvooruit: ["ren"], renterug: ["ren"],
  verdedig: ["verdedig"], rust: ["rust"], uitdagen: ["publiek"],
};
// (een spreuk is geen "vaardigheid": die wordt sterker van spreukkunst, niet van wapenkunst)
export const kenmerkenVan = (type) => ACTIE_KENMERKEN[type] ?? (VAARDIGHEDEN[type] ? [...(VAARDIGHEDEN[type].set === "spreuk" ? [] : ["vaardigheid"]), type, ...(VAARDIGHEDEN[type].kenmerken ?? [])] : []);

// Voorwaarden: kijken naar wat je draagt (c = { aan: per slot het item-id, zwaar: hoeveel zware stukken }).
// Moves gebruiken ze ook: hun eis (spel/vaardigheden/). Ze gelden voor het hele gevecht, zodat de opzet gewone JSON blijft.
const draagt = (c, slot) => !!c.aan[slot] && c.aan[slot] !== `geen-${slot}`;
export const VOORWAARDEN = {
  zonderSchild: { tekst: "zonder schild", als: (c) => c.aan.schild === "geen-schild" },
  metSchild: { tekst: "met schild", als: (c) => c.aan.schild && c.aan.schild !== "geen-schild" },
  lichtGekleed: { tekst: "zonder zwaar pantser", als: (c) => c.zwaar === 0 },
  zwaarGepantserd: { tekst: "met twee zware stukken pantser", als: (c) => c.zwaar >= 2 },
  zwaard: { tekst: "met een zwaard of dolk", als: (c) => c.wapenCat === "zwaard" },
  bijl: { tekst: "met een bijl", als: (c) => c.wapenCat === "bijl" },
  metAfstand: { tekst: "met een afstandswapen", als: (c) => draagt(c, "afstand") },
  metSieraad: { tekst: "met een sieraad om", als: (c) => draagt(c, "sieraad") },
  metMantel: { tekst: "met een mantel om", als: (c) => draagt(c, "mantel") },
  metHelm: { tekst: "met een helm op", als: (c) => draagt(c, "helm") },
  zonderHelm: { tekst: "zonder helm", als: (c) => !draagt(c, "helm") },
  speer: { tekst: "met een speer", als: (c) => c.wapenCat === "speer" },
  knots: { tekst: "met een knots of hamer", als: (c) => c.wapenCat === "knots" },
  zonderWapen: { tekst: "met blote handen", als: (c) => c.wapenCat === "vuist" },
};

// blok: wat er bij blokken nog doorkomt (lager = beter); slijt: hoe snel je pantser slijt (×)
const STATS = ["hp", "sta", "kracht", "beh", "charisma", "pantser", "blok", "slijt", "spreuk", "begin", "balk"];
// Alle aanpassingen samen: stats (plus en maal) en per kenmerk kost, schade en kans.
// s: de waarden tot nu toe (wordt aangepast); c: de context voor de voorwaarden.
export function bouwAanpassingen(s, lijst, c) {
  const aanp = { kost: {}, schade: {}, kans: {} }, maal = {};
  for (const a of lijst) {
    if (a.als && !VOORWAARDEN[a.als]?.als(c)) continue;
    if (a.stat && STATS.includes(a.stat)) { if (a.plus) s[a.stat] += a.plus; if (a.maal) maal[a.stat] = (maal[a.stat] ?? 1) * a.maal; }
    if (a.kenmerk) {
      if (a.kost) aanp.kost[a.kenmerk] = (aanp.kost[a.kenmerk] ?? 1) * a.kost;
      if (a.schade) aanp.schade[a.kenmerk] = (aanp.schade[a.kenmerk] ?? 1) * a.schade;
      if (a.kans) aanp.kans[a.kenmerk] = (aanp.kans[a.kenmerk] ?? 0) + a.kans;
    }
  }
  for (const [k, m] of Object.entries(maal)) s[k] = k === "slijt" ? rond(s[k] * m) : Math.round(s[k] * m);
  if (s.spreuk) aanp.schade.spreuk = rond((aanp.schade.spreuk ?? 1) * Math.max(0.5, 1 + s.spreuk / 100));
  if (s.begin || s.balk) aanp.bezieling = { begin: s.begin, balk: s.balk };
  return aanp;
}

// ---- voor de motor (strijd.js): wat een strijder met zijn aanpassingen betaalt, raakt en doet
const rond = (v) => Math.round(v * 1000) / 1000;
export const kostMaal = (x, kenm) => rond(kenm.reduce((m, k) => m * (x.aanp?.kost?.[k] ?? 1), 1));
export const kostVan = (x, type, basis) => Math.max(0, Math.round(basis * kostMaal(x, kenmerkenVan(type))));
export const kansErbij = (x, kenm) => rond(kenm.reduce((t, k) => t + (x.aanp?.kans?.[k] ?? 0), 0));
// schade: de kenmerken van de actie, en de schadesoorten van de klap naar hun deel (delen)
export function schadeMaal(x, kenm, delen = {}) {
  const S = x.aanp?.schade; if (!S) return 1;
  const actie = kenm.reduce((m, k) => m * (S[k] ?? 1), 1);
  const soort = Object.entries(delen).reduce((t, [k, d]) => t + d * (S[k] ?? 1), 0) || 1;
  return rond(actie * soort);
}

// Een aanpassing in woorden (voor de winkel en het strijderscherm).
const pct = (m) => `${m > 1 ? "+" : "−"}${Math.round(Math.abs(m - 1) * 100)}%`;
const STATNAAM = { hp: "leven", sta: "uithouding", kracht: "kracht", beh: "behendigheid", charisma: "charisma", pantser: "pantser", spreuk: "spreukkracht" };
const BEZIELD = { begin: (n) => `Je begint elk gevecht met ${n} bezieling`, balk: (n) => `Je balk is ${-n} korter: eerder een move`, plekken: (n) => `+${n} move mee` };
export function aanpassingTekst(a) {
  const k = KENMERKEN[a.kenmerk] ?? a.kenmerk, als = a.als ? ` (${VOORWAARDEN[a.als]?.tekst ?? a.als})` : "";
  if (a.stat === "blok") return `Blokken: ${Math.round(Math.abs(a.plus) * 100)}% ${a.plus < 0 ? "minder" : "meer"} schade erdoor${als}`;
  if (a.stat === "slijt") return `Pantser slijt ${Math.round(Math.abs(1 - a.maal) * 100)}% ${a.maal < 1 ? "minder" : "meer"}${als}`;
  if (BEZIELD[a.stat]) return BEZIELD[a.stat](a.plus);
  if (a.stat) return `${a.plus ? `${a.plus > 0 ? "+" : ""}${a.plus}` : pct(a.maal)} ${STATNAAM[a.stat] ?? a.stat}${als}`;
  if (a.kost) return `${k[0].toUpperCase()}${k.slice(1)} kost ${Math.round(Math.abs(1 - a.kost) * 100)}% ${a.kost < 1 ? "minder" : "meer"}${als}`;
  if (a.schade) return `${k[0].toUpperCase()}${k.slice(1)}: ${pct(a.schade)} schade${als}`;
  if (a.kans) return `${k[0].toUpperCase()}${k.slice(1)}: ${a.kans > 0 ? "+" : ""}${Math.round(a.kans * 100)}% raakkans${als}`;
  return "";
}
