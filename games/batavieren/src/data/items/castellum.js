// Gebied 3, Castellum: legerijzer. De smid heeft een hele reeks (getallen uit het balansmodel, namen uit
// data/spullen.js); hier staat wat elk stuk zegt, en wat de kwartiermeester aan kleding heeft.
import { reeks } from "./reeks.js";
import { bonusVan } from "./gebied/bouw.js";

const C = ["castellum"], ijzer = (id) => ({ id, stof: "ijzer" });
const LEGERSMID = reeks({
  gebied: "castellum", T: 3, sterk: 4, prijs: 260, eis: 5,
  anders: {
    "speer-A": { tekst: "De stootspeer van de derde linie. Houdt alles op twee vakken afstand, ook je meerderen." },
    "speer-B": { tekst: "De zware speer van de hulptroepen, met een dwarshout. Lelijk, maar hij komt altijd terug." },
    "speer-C": { tekst: "Een loden bal achter een dunne ijzeren punt. Gaat door een schild alsof het er niet is." },
    "zwaard-A": { wapen: { door: 0.3 }, tekst: "Kort, recht en scherp. Met dit zwaard werd de halve wereld Romeins." },
    "zwaard-B": { wapen: { schade: [10, 16], door: 0.35 }, tekst: "Lang genoeg om vanaf een paard te hakken. Zonder paard hak je gewoon harder." },
    "zwaard-C": { look: ijzer("pugio"), tekst: "Voor als het zwaard kwijt is. Of als iemand anders het zwaard kwijt moet." },
    "knots-A": { tekst: "Officieel een paaltjesklopper. Het paaltje mag ook een Germaan zijn, of een Romein." },
    "knots-B": { tekst: "Gemaakt om poorten open te slaan. Een helm is ook een soort poort." },
    "knots-C": { tekst: "Hout met spijkers. De wapenmeester noemt het geen wapen, maar achterstallig onderhoud." },
    "bijl-A": { tekst: "Overdag bouw je er een brug mee. Daarna verdedig je hem." },
    "bijl-B": { tekst: "Bijl en houweel ineen. Graaft greppels, en vult ze ook." },
    "bijl-C": { wapen: { schade: [9, 14], krit: 0.12 }, tekst: "Licht en snel. Gooien mag nog niet van de wapenmeester: hij wil hem terug." },
    "helm-A": { bonus: bonusVan("helm-A", 3), tekst: "De eenvoudige helm van de hulptroepen. Zonder kam: die moet je verdienen." },
    "helm-B": { bonus: bonusVan("helm-B", 3), tekst: "Met nekplaat, wangkleppen en kam. Je hoort bevelen iets slechter. Dat is ook bescherming." },
    "helm-C": { bonus: bonusVan("helm-C", 3), tekst: "Vilt en leer, voor onder een helm. Of in plaats van." },
    "borst-A": { bonus: bonusVan("borst-A", 3), look: ijzer("malien"), tekst: "Dertigduizend ringetjes. De wapenmeester heeft ze geteld." },
    "borst-B": { bonus: bonusVan("borst-B", 3), tekst: "IJzeren banden met leren riemen. Hiermee sta je op elke muur in het hele rijk." },
    "borst-C": { bonus: bonusVan("borst-C", 3), tekst: "Dik gestikt linnen. Knotsen haten het, en in de zomer jij ook." },
    "armen-A": { bonus: bonusVan("armen-A", 3), tekst: "Leren platen voor je zwaardarm." },
    "armen-B": { bonus: bonusVan("armen-B", 3), tekst: "IJzeren schubben van schouder tot pols. Knarst als je salueert." },
    "armen-C": { bonus: bonusVan("armen-C", 3), tekst: "Dikke wol onder je tuniek. Niemand die het ziet." },
    "benen-A": { bonus: bonusVan("benen-A", 3), tekst: "Leer met ijzeren strips. Voor wie nog moet marcheren." },
    "benen-B": { bonus: bonusVan("benen-B", 3), tekst: "Gepoetste scheenplaten. Je kunt je eigen kin erin zien." },
    "benen-C": { bonus: bonusVan("benen-C", 3), tekst: "Een Germaanse uitvinding: een broek. Rome lacht erom, tot het vriest." },
    "schild-A": { bonus: bonusVan("schild-A", 3), tekst: "Plat en ovaal, met een ijzeren knop. Het schild van de hulptroepen." },
    "schild-B": { bonus: bonusVan("schild-B", 3), tekst: "Je halve lijf erachter, en de andere helft past ook wel." },
    "schild-C": { bonus: bonusVan("schild-C", 3), tekst: "Klein en rond, van de ruiterij. Je blijft er snel mee." },
  },
});
// bij de kwartiermeester
const PLUNJE = [
  { id: "soldatentuniek", slot: "boven", naam: "Soldatentuniek", prijs: 75, look: { id: "lang" }, kleur: "boven", bonus: { sta: 3 }, tekst: "Dikke wol, in één maat: die van iemand anders." },
  { id: "bracae", slot: "onder", naam: "Ruiterbroek", prijs: 80, look: { id: "korte" }, kleur: "onder", bonus: { beh: 1, sta: 2 }, tekst: "Tot over de knie. De ruiters wilden hem eerst, nu wil iedereen hem." },
  { id: "caligae", slot: "schoenen", naam: "Marsschoenen", prijs: 110, look: { id: "laarzen" }, bonus: { sta: 9 }, tekst: "Met spijkers onder de zool. Dertig kilometer per dag, en de vijand hoort je komen.", aanpassingen: [{ kenmerk: "ren", kost: 0.82 }] },
  { id: "sagum", slot: "mantel", naam: "Soldatenmantel", prijs: 160, look: { id: "mantel" }, kleur: "mantel", bonus: { hp: 6, charisma: 1 }, tekst: "Overdag je mantel, 's nachts je deken. Ruikt naar vorige eigenaars." },
  { id: "phalerae", slot: "sieraad", naam: "Onderscheidingen", prijs: 190, look: { id: "beide" }, bonus: { charisma: 3, hp: 3 }, tekst: "Niet van jou, maar dat hoeft niemand te weten." },
].map((i) => ({ winkel: "kleermaker", waar: C, ...i }));

export const CASTELLUM = [...LEGERSMID, ...PLUNJE];
