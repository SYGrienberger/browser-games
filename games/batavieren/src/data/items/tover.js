// Toverkleding: wie op spreuken bouwt, ruilt er zijn pantser voor in. Vanaf Noviomagus verkoopt de kleermaakster per gebied
// een gewaad (borst), een kap (helm) en een amulet (sieraad). Alle drie geven ze spreukkracht (bonus: spreuk; elke punt is 1%
// sterkere spreuken) en vragen ze punten in Spreukkunst; met een amulet begin je ook met wat bezieling. Een gewaad houdt weinig tegen: driekwart van licht pantser.
// Prijs en eis volgen het gebied (gebied/trappen.js). Wat het waard is meet scripts/balans/tover.js.
import { TRAP } from "../spullen.js";
import { trapVan } from "./gebied/trappen.js";
import { pantserWaarden } from "./reeks.js";

const r2 = (x) => Math.round(x * 100) / 100;
// per gebied: [stof, kleur, rand, steen], en dan gewaad, kap en amulet: [naam, tekst]
const RIJ = {
  noviomagus: [["#7a2e24", "#e8a03a", "#ff6a2a"],
    ["Roetgewaad", "Grove wol, zwart van de rook. Wie met vuur speelt, kan er maar beter naar ruiken."], ["Roetkap", "Diep over je ogen. Niemand ziet dat je je wenkbrauwen kwijt bent."], ["Kooltje aan een koord", "Het gloeit nog. Al drie jaar."]],
  castellum: [["#46505e", "#b2bcc8", "#8fb8e8"],
    ["Mantel van de smidspriester", "Met ijzeren draden erdoor. Kompassen worden er gek van."], ["Kap met ijzerdraad", "Hij trekt spelden aan. En soms een lepel."], ["Magneetsteen", "Hij wijst altijd dezelfde kant op: naar de volgende ruzie."]],
  venen: [["#3f4a2c", "#8fd05a", "#b8ff5a"],
    ["Gewaad van de veenheks", "Nooit helemaal droog. Er groeit iets op de zoom."], ["Moskap", "Zacht, warm, en er woont een kikker in."], ["Oog van een pad", "In een druppel hars. Het knippert als je niet kijkt."]],
  dorp: [["#3a3444", "#c8c0dc", "#d8e4ff"],
    ["Rouwkleed", "Van de vrouw die de doden waste. Zij praatten altijd terug."], ["Sluier van as", "Je ziet minder van de levenden, en meer van de rest."], ["Vingerkootje", "Van een voorouder. Hij wijst je graag de weg."]],
  kust: [["#24506a", "#e8e0c8", "#7fe0f0"],
    ["Stormkleed", "Genaaid van een zeil dat drie schipbreuken overleefde."], ["Kap van zeehondenvel", "Het water glijdt eraf. De bliksem ook, meestal."], ["Druppel barnsteen", "Er zit een golfje in dat maar niet stilvalt."]],
  hoogland: [["#dfe8f2", "#6a8ab0", "#9adcff"],
    ["IJswit gewaad", "Je adem maakt wolkjes, ook bij het vuur."], ["Kap van sneeuwhaas", "De oren zitten er nog aan. Ze horen een lawine eerder dan jij."], ["Splinter gletsjer", "Hij smelt niet. Vraag Gunna niet waarom."]],
  rijn: [["#2c3560", "#8ae0e8", "#7fd0ff"],
    ["Runenkleed", "Elke steek is een letter. Achterstevoren lezen is op eigen risico."], ["Kap van de zieneres", "Uit de toren van Veleda. Hij fluistert als je hem opzet."], ["Runensteen", "Er staat iets op, maar telkens iets anders."]],
  colonia: [["#f0e4c0", "#d08a1e", "#ffe07a"],
    ["Zonnegewaad", "Van een priester van Sol. In de schaduw geeft het licht."], ["Kap met zonnestralen", "Gouddraad, met de hand gestikt. Ga er niet mee in de regen staan."], ["Zonneschijf", "Klein, goud, en altijd een beetje te warm."]],
  vetera: [["#221a30", "#b86ae8", "#d08aff"],
    ["Schaduwgewaad", "Je schaduw loopt niet meer achter je aan. Hij loopt voorop."], ["Kap zonder gezicht", "Wie erin kijkt, ziet niemand. Wie erin zit, ziet alles."], ["Zwarte parel", "Hij slikt het licht in. Bewaar hem niet naast je geld."]],
};
// deel → [slot, model, prijs, spreukkracht in gebied T, plek in het balansmodel, andere bonus, aanpassingen]
const DEEL = [
  ["gewaad", "pantser", "gewaad", 1.1, (T) => 15 + Math.round(T * 0.4), "borst", (T) => ({ hp: 6 + 2 * T, sta: 2 + T })],
  ["kap", "helm", "kaproen", 0.65, (T) => 8 + Math.round(T * 0.3), "helm", (T) => ({ hp: 4 + 2 * T })],
  ["amulet", "sieraad", "amulet", 0.7, (T) => 7 + Math.round(T * 0.3), null, (T) => ({ hp: T }), [{ stat: "begin", plus: 1 }]],
];
// een gewaad is stof: het dekt goed, maar houdt driekwart tegen van licht pantser (en iets meer vuur)
const stofWaarden = (plek, T, naam) => { const P = pantserWaarden(plek, "C", T, naam); return { ...P, weer: { ...Object.fromEntries(Object.entries(P.weer).map(([k, v]) => [k, r2(v * 0.75)])), vuur: 0.2 } }; };

export const TOVER = TRAP.flatMap(({ id: gebied }, i) => {
  if (!RIJ[gebied]) return [];
  const T = i + 1, { prijs, eis, sterk } = trapVan(T), [[kleur, trim, steen], ...stukken] = RIJ[gebied];
  return DEEL.map(([deel, slot, model, maal, spreuk, plek, bonus, aanpassingen], j) => ({
    id: `${gebied}-${deel}`, slot, tab: "tover", winkel: "kleermaker", waar: [gebied], naam: stukken[j][0], tekst: stukken[j][1],
    prijs: Math.round((prijs * maal) / 5) * 5, eis: { spreukkunst: eis }, look: { id: model, kleur, trim, steen },
    bonus: { spreuk: spreuk(T), ...bonus(T) }, ...(aanpassingen ? { aanpassingen } : {}), ...(plek ? { pantser: stofWaarden(plek, sterk, stukken[j][0]) } : {}),
  }));
});
export const isTover = (it) => it?.tab === "tover";
