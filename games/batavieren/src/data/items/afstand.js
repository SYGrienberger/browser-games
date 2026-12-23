// De afstandswapens van alle tien de gebieden: je tweede wapen, naast je gewone (spel/regels/schieten.js).
// Per gebied drie, met de namen uit data/spullen.js: een boog, iets zwaars en iets om te slingeren of te gooien.
// De getallen volgen vanzelf: de waarden van het model × de groei per gebied (tierMaal, net als elk ander
// wapen). scripts/balans/afstand.js speelt ze in elk gebied na.
import { SPULLEN, TRAP } from "../spullen.js";
import { tierMaal } from "../../spel/balans.js";
import { trapVan } from "./gebied/trappen.js";
import { schietWaarden } from "../../spel/regels.js";

// per gebied: [model, tekst] × 3 (boog, iets zwaars, iets om te slingeren of te gooien). Prijs en eis volgen het gebied
// (gebied/trappen.js); de eis is iets lager dan die van een gewoon wapen, want het is je tweede.
const RIJ = [
  [["boog", "Taxushout en een pees van darm. Tien pijlen in je koker, meer niet: mik dus."], ["stokslinger", "Een slinger aan een stok. Lomp, maar de kei die eruit komt voel je drie dagen."], ["slinger", "Een reep leer en acht gladde stenen uit de beek. Het wapen van herders, en van wie niks heeft."]],
  [["hoornboog", "Hout, hoorn en pees op elkaar gelijmd. Klein, maar hij trekt als een os."], ["kruisboog", "Handwerk van de legersmid. Spannen kost een beurt, maar de bout gaat dwars door brons."], ["plumbata", "Werppijlen met een bol lood. Legionairs klemmen er vijf achter hun schild."]],
  [["hoornboog", "Van een Syrische hulptroep. Schiet verder dan de poortwachter kan kijken."], ["kruisboog", "Zoals ze op de wal staan, maar dan om zelf te dragen."], ["slinger", "Uit de Balearen: daar krijgt een kind pas brood als het raak slingert."]],
  [["boog", "Van buigzaam moerashout. Trekt zacht, laat niets horen."], ["kruisboog", "Ingesmeerd met turfvet, zodat het vocht er geen vat op krijgt."], ["werpspies", "Dunne spiesen, gehard in het veen. Je ziet ze pas als ze er zijn."]],
  [["boog", "Hartwig maakte hem voor de jacht. Nu jaag je op iets anders."], ["kruisboog", "Met veren uit de smidse van je vader."], ["brandpot", "Pek in een aarden pot, met een lont. Gooien, en dan achteruit."]],
  [["boog", "Geteerd tegen het zout. Zeerovers schieten er zeilen mee kapot."], ["kruisboog", "Bedoeld om touwen over te schieten. Doet het ook met mensen."], ["harpoen", "Met weerhaken. Wat hij pakt, laat hij niet meer los."]],
  [["hoornboog", "Van gemzenhoorn. De wind in de bergen zegt je waar je moet mikken."], ["kruisboog", "Zuiver genoeg om een gems aan de overkant van het dal te raken."], ["werpsteen", "Stenen uit de mijn, precies zo zwaar als je kunt gooien."]],
  [["boog", "Taxus met runen erin gekerfd. Ze zeggen: ik mis niet."], ["kruisboog", "De runen lichten op als de pees strak staat."], ["werpspies", "Voor in het bos, waar je maar één keer kunt gooien voor ze je zien."]],
  [["hoornboog", "Voor ruiters van de lijfwacht. Zilver op de punten."], ["kruisboog", "De Griekse buikboog: je spant hem met je hele gewicht."], ["slinger", "Kogels van lood met een tekst erop. Meestal een belediging."]],
  [["hoornboog", "Verguld, en nog steeds de beste boog van de wereld."], ["kruisboog", "Een scorpioen van het geschut, klein genoeg voor één man."], ["slinger", "Een generaal met een slinger. Ze lachen precies één keer."]],
];
const PRIJS = [1, 1.2, 0.5], EIS = ["behendigheid", "aanval", "kracht"];
export const AFSTAND = [
  { id: "geen-afstand", slot: "afstand", tab: "afstand", winkel: "smid", waar: TRAP.map((t) => t.id), naam: "Geen afstandswapen", prijs: 0, look: { id: "geen" }, tekst: "Je gaat er gewoon op af." },
  ...RIJ.flatMap((drie, i) => drie.map(([model, tekst], j) => {
    const { id: gebied, stof } = TRAP[i], { prijs, eis: gewoon, sterk } = trapVan(i + 1), eis = gewoon > 2 ? gewoon - 2 : gewoon, naam = SPULLEN.afstand[i][j];
    return {
      id: `${gebied}-afstand-${"abc"[j]}`, slot: "afstand", tab: "afstand", winkel: "smid", waar: [gebied], naam, tekst,
      prijs: Math.round((prijs * PRIJS[j]) / 5) * 5, ...(eis ? { eis: { [EIS[j]]: eis } } : {}),
      look: { id: model, stof }, wapen: schietWaarden(model, tierMaal(sterk), { naam }),
    };
  })),
];
