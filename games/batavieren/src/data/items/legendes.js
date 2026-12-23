// De legendarische stukken van gebied 4 tot en met 10. VERSTOPT: elk achter een zijmissie (data/missies/). RAIDBUIT:
// alleen uit de kist van een raid (data/kisten/raids.js). De getallen zijn die van het beste spul uit hun gebied
// (reeks, een trap boven het gebied); wat ze bijzonder maakt, is hun mod.
import { wapenWaarden, pantserWaarden } from "./reeks.js";
import { schildVan } from "../../spel/balans.js";
import { TRAPPEN } from "./gebied/trappen.js";

const EIS = { wapen: "aanval", schild: "verdediging", helm: "pantserdracht" };
const legende = (nr, id, slot, tab, naam, look, tekst, rest) => ({
  id, slot, tab, winkel: null, waar: [], buit: true, zeldzaam: "legendarisch", naam, prijs: Math.round(TRAPPEN[nr].prijs * 1.6 / 10) * 10,
  ...(EIS[slot] ? { eis: { [EIS[slot]]: TRAPPEN[nr].eis } } : {}), look, tekst, ...rest,
});
const wapen = (nr, id, cat, v, naam, look, tekst, bonus) => legende(nr, id, "wapen", cat === "bijl" ? "knots" : cat, naam, look, tekst, { bonus, wapen: wapenWaarden(cat, v, nr + 1, naam) });
const schild = (nr, id, v, naam, look, tekst, bonus) => legende(nr, id, "schild", "schild", naam, look, tekst, { bonus, blok: Math.round((1 - schildVan(v, nr + 1).blok) * 100) / 100, kleur: "schild" });

export const VERSTOPT = [
  wapen(4, "dwaallicht", "zwaard", "C", "Dwaallicht", { id: "pugio", stof: "runen" }, "Een mes dat groen gloeit in de mist. Je hebt nu zelf het lichtje waar iedereen achteraan loopt.", { beh: 1 }),
  wapen(5, "laatstespeer", "speer", "A", "De Laatste Speer", { id: "framea", stof: "brand" }, "Je vader smeedde hem in zijn laatste week. In de schacht staat, heel klein: voor als hij thuiskomt.", { hp: 8 }),
  schild(6, "golfbreker", "A", "Golfbreker", { id: "rond", stof: "zee" }, "Gemaakt van het roer van een schip dat nooit zonk. De kapitein wel, maar dat was zijn eigen schuld.", { hp: 14, sta: 5 }),
  wapen(7, "hartvandeberg", "knots", "B", "Hart van de Berg", { id: "hamer", stof: "berg" }, "Als je stil bent, hoor je hem kloppen. Als je slaat, hoort iedereen het.", { kracht: 1 }),
  wapen(8, "wolvenbijt", "bijl", "A", "Wolvenbijt", { id: "bijl", stof: "been" }, "Het blad heeft tanden. Letterlijk. Niemand weet van welk dier, en niemand vraagt het.", { beh: 1 }),
  legende(9, "gezichtvanrome", "helm", "helm", "Het Gezicht van Rome", { id: "galea", stof: "goud" }, "Een gouden masker dat altijd kalm kijkt. Erachter mag je zelf weten hoe je kijkt.", { bonus: { hp: 16, charisma: 4 }, pantser: pantserWaarden("helm", "B", 10, "Het Gezicht van Rome") }),
  legende(10, "leeuwenhuid", "mantel", "mantel", "De Leeuwenhuid", { id: "vel" }, "Hercules droeg er ook zo een. Deze leeuw spint nog, als je achter zijn oor krabt.", { bonus: { hp: 26, charisma: 3 } }),
];
export const RAIDBUIT = [
  wapen(4, "moerkloof", "bijl", "B", "Moerkloof", { id: "bijl", stof: "veen" }, "Gegroeid, niet gesmeed. Uit de steel komt elk voorjaar een blaadje.", { hp: 6 }),
  wapen(6, "wadtand", "speer", "B", "Tand van het Wad", { id: "ever", stof: "been" }, "Eén tand van de Wadworm, aan een mast gebonden. Hij heeft er nog zeshonderd.", { sta: 6 }),
  schild(8, "wereldschub", "B", "Schub van Nidhögg", { id: "scutum", stof: "staal" }, "Eén schub, zo groot als een deur. Hij is van binnen nog steeds warm.", { hp: 20 }),
  wapen(10, "knotsvanmagusanus", "knots", "A", "Knots van Magusanus", { id: "knots", stof: "goud" }, "De god gaf hem weg, met een klap op je schouder. Die schouder doet het bijna weer.", { kracht: 2 }),
];
