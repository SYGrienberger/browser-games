// Welke stijl bij welk gebied hoort. Een look heeft drie delen: id (de klasse: daar rekent het gevecht mee), stof (de
// kleur, data/stoffen.js) en stijl (het model, spel/figuur/stijl/). Zo ziet een veenboer er anders uit dan een legionair,
// zonder dat er één getal verandert. Puur.
//
//   een item       krijgt zijn stijl in data/items.js: EIGEN[id] (stijlen/eigen.js), anders de rij van zijn gebied (A, B, C)
//   een persoon    stijlVan(slot, look, streek): streek = T.streek, of het gebied van de stof die hij draagt
//   vrij spel      stijlUit(slot, look, streek, r): willekeurig een van de stijlen van dat gebied
//
// STREEK[gebied] (stijlen/streek.js): van de smid per soort drie modellen [A, B, C]; kleding per klasse één model of een lijst; mens: wat een
// persoon daar liever draagt bij die klasse (een Romein in een galea krijgt geen reigerkop op). Wie wat in de winkel vindt:
// data/items/stijlkleren.js. Een nieuw model: een regel in spel/figuur/stijl/, en hier zijn plek.
import { TRAP } from "./spullen.js";
import { STREEK } from "./stijlen/streek.js";
import { EIGEN } from "./stijlen/eigen.js";

export { STREEK, EIGEN };

// klasse → [soort, plek in de rij]
const rij = (soort, ...lijst) => lijst.flatMap((ids, i) => ids.map((id) => [id, [soort, i]]));
const KLASSE = Object.fromEntries([
  ...rij("speer", ["hasta", "framea", "steenspeer"], ["ever", "everspies"], ["pilum"]), ...rij("zwaard", ["gladius"], ["spatha"], ["seax", "pugio", "steenmes"]), ...rij("knots", ["knots", "steenknots"], ["hamer", "keihamer"], ["vleugel", "knuppel"]), ...rij("bijl", ["bijl", "steenbijl"]),
  ...rij("helm", ["brons"], ["galea"], ["kap"]), ...rij("borst", ["malien", "schubben"], ["lorica"], ["wambuis", "leer"]), ...rij("armen", ["armstukken"], ["manica"]), ...rij("benen", ["beenkappen"], ["ocreae"]), ...rij("schild", ["rond"], ["scutum"], ["parma"]),
]);
const FAMILIE = { korte: "broek", ruit: "broek", beide: "torques", hoornboog: "boog", stokslinger: "slinger" };       // geen eigen model? dan dat van zijn familie
const STOF = { ...Object.fromEntries(TRAP.map((t) => [t.stof, t.id])), hout: "woud", been: "woud", koper: "noviomagus", wolf: "woud", arena: "noviomagus", adelaar: "castellum", veenlijk: "venen", as: "dorp", zeewolf: "kust", berghart: "hoogland", nacht: "rijn", maan: "colonia", triomf: "vetera" };
const KLEDING = new Set(["boven", "onder", "schoenen", "mantel", "sieraad", "afstand"]), BLIJFT = new Set(["geen", "bloot", "blootsvoets", "jurk", "wolf", "gewaad", "kaproen", "amulet"]);

export const streekVan = (stof) => STOF[stof];
// de streek van een heel persoon: die van de eerste stof die hij draagt
export const streekVanLook = (look) => look.streek ?? ["wapen", "pantser", "schild", "helm"].map((s) => STOF[look[s]?.stof]).find(Boolean);
const kies = (x, kleur = "") => (Array.isArray(x) ? x[[...kleur].reduce((a, c) => a + c.charCodeAt(0), 0) % x.length] : x);

// Welk model hoort bij deze look in deze streek? undefined: het gewone model van zijn klasse. item: geen voorkeuren van mensen.
export function stijlVan(slot, look, streek, item = false) {
  const G = STREEK[streek], id = look?.id; if (!G || !id || BLIJFT.has(id)) return undefined;
  if (!item && G.mens[id]) return G.mens[id];
  if (KLEDING.has(slot)) return kies(G[slot][id] ?? G[slot][FAMILIE[id]], look.kleur);
  const [soort, i] = KLASSE[id] ?? []; return G[soort]?.[i];
}
// Vrij spel: willekeurig (r: 0..1) een van de stijlen van dat gebied, binnen dezelfde soort.
export function stijlUit(slot, look, streek, r) {
  const G = STREEK[streek], id = look?.id; if (!G || !id || BLIJFT.has(id)) return undefined;
  const lijst = KLEDING.has(slot) ? (slot === "afstand" ? [] : Object.values(G[slot]).flat()) : G[KLASSE[id]?.[0]] ?? [];
  return lijst[Math.floor(r * lijst.length)] ?? stijlVan(slot, look, streek);
}
// De stijl van een item uit de catalogus (data/items.js).
export function stijlVanItem(i) {
  if (EIGEN[i.id]) return EIGEN[i.id];
  const [, gebied, soort, v] = /^([a-z]+)-([a-z]+)-([abc])$/.exec(i.id) ?? [], n = "abc".indexOf(v);
  if (soort === "afstand") return stijlVan("afstand", i.look, gebied, true);
  if (soort) return STREEK[gebied]?.[soort]?.[n];
  return i.zeldzaam === "gewoon" ? undefined : stijlVan(i.slot, i.look, streekVan(i.look.stof), true);
}
