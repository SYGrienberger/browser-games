// Het einde van het verhaal (VERHAAL.md, gebied 10). Je wordt altijd generaal van Rome, maar waar je dat viert, wie er
// naast je staat en wat je meekrijgt, volgt uit de meter Germaan ↔ Romein. Drie eindes, met de grenzen van je bijnaam.
//   titel, sub   het eindscherm            item   het legendarische stuk dat je krijgt (één keer; vetera.regels.js)
//   scene        na de tent van Calvus (data/gebied/scene.js)
import { meter } from "../../spel/keuzes.js";

export const eindeVan = (save) => { const m = meter(save); return m <= -20 ? "germaan" : m > 20 ? "romein" : "midden"; };

const BRINNO = { als: { brinno: "laten" }, dan: [{ op: "brinno", x: -170, van: "links" }, "brinno: Generaal. Je vader had je uitgelachen. En daarna had hij je omhelsd."] };
const BRIEF = { als: { waar: "titus" }, dan: ["titus: Mijn moeder gelooft er niks van! Ik heb haar geschreven, en ze gelooft er NIKS van!"], anders: ["felix: Ik heb die brief gelezen. Die aan mijzelf. Er stond: het komt goed, sukkel."] };
const ZOON = "Je bent de zoon van Hartwig, uit het dorp aan de rivier. En iedereen weet het.";

export const EINDES = {
  germaan: {
    titel: "OP HET SCHILD GETILD", sub: "Einde van het verhaal: het dorp aan de rivier",
    item: { basis: "ringvanhartwig", zeldzaam: "legendarisch", mods: [{ id: "vlug", kracht: 1 }, { id: "taai", kracht: 4 }, { id: "adem", kracht: 4 }] },
    scene: [
      { toneel: "/bg/einde-dorp.webp", ik: -60 },
      "Rome houdt een optocht. Er is een wagen, een krans, en een plek voor jou. Jij bent er niet. Jij bent thuis.",
      { op: "cerialis", x: 140 }, "cerialis: Je was niet op je eigen feest. Dus kom ik het maar brengen. Lang eind lopen, trouwens.",
      "cerialis: Rome heeft een generaal nodig die de Bataven rustig houdt. Dat kan er maar één. Jij. Ik vind het ook vreemd.",
      { af: "cerialis" }, { op: "germaan", x: 110 },
      { als: { waar: "metGerulf" }, dan: ["gerulf: Een generaal die wegblijft van zijn eigen feest. Nu weet ik zeker dat je een van ons bent."] },
      { als: { waar: "metTammo" }, dan: ["tammo: Mijn moeder heeft die geit toch nog geofferd. Voor jou. Het was een oude geit. Maar toch."] },
      { als: { waar: "metEbbo" }, dan: ["ebbo: Thuis."] },
      BRINNO,
      "Ze leggen een schild op de grond, en jij moet erop gaan staan. Zo kiest je volk een leider, al zolang er schilden zijn.",
      "Vier man tillen je op. Eén van hen heeft een slechte rug. Hij zegt er niets van.",
      "Iemand legt een halsring in je hand. Hij lag in de as van de smidse. Je vader had er jouw naam in gezet.",
      "Rome noemt je generaal. Hier hebben ze een ander woord. Dat vertaal je voor niemand.", ZOON,
    ],
  },
  romein: {
    titel: "HELD VAN ROME", sub: "Einde van het verhaal: de optocht door Rome",
    item: { basis: "bandenvandekeizer", zeldzaam: "legendarisch", mods: [{ id: "ontzag", kracht: 2 }, { id: "taai", kracht: 4 }, { id: "adem", kracht: 4 }] },
    scene: [
      { toneel: "/bg/einde-rome.webp", ik: -60 }, { op: "cerialis", x: 60, van: "er" },
      "Rome. Thuis vertelden ze dat de straten er van goud zijn. Ze zijn van steen. Maar het zijn er wel veel.",
      "cerialis: Jij kwam zonder kleren. Je gaat als generaal. Rome vergeet veel, maar dit verhaal wil ik zelf vertellen.",
      "Er is een optocht, met trommels en een wagen. Iemand houdt een krans boven je hoofd. Hij kriebelt.",
      { op: ["decimus", "romein"], x: 120 },
      "decimus: Vijfentwintig jaar leger. En ik mag salueren voor een Bataaf. Doe niet zo trots. Je helm staat scheef.", BRIEF, BRINNO,
      "cerialis: Van de keizer. Twee gouden armbanden, voor moed. Hij vroeg hoe je heet. Ik heb het drie keer moeten spellen.",
      "Voor jouw volk is een hele rij vrijgehouden. Er ligt een groen kleed op. Verder niemand.",
      "De hele stad roept je naam. Bijna goed.",
      "Die avond zoek je op de kaart naar het dorp aan de rivier. Het staat er niet op. Je tekent het er zelf bij.",
    ],
  },
  midden: {
    titel: "GENERAAL VAN DE BATAVEN", sub: "Einde van het verhaal: tussen twee volken",
    item: { basis: "ringenbanden", zeldzaam: "legendarisch", mods: [{ id: "taai", kracht: 4 }, { id: "adem", kracht: 6 }, { id: "ontzag", kracht: 1 }] },
    scene: [
      { toneel: "/bg/vetera-triomf.webp", ik: -60 }, { op: "cerialis", x: 60, van: "er" },
      "cerialis: Rome heeft een generaal nodig die de Bataven rustig houdt. Dat kan er maar één. Jij. Ik vind het ook vreemd.",
      "Links hangen de adelaars van Rome. Rechts het witte paard van je volk. Jij staat er precies tussenin.",
      { op: ["decimus", "romein"], x: 120 },
      "decimus: Vijfentwintig jaar leger. En ik mag salueren voor een Bataaf. Doe niet zo trots. Je helm staat scheef.", BRIEF, BRINNO,
      "Van je volk krijg je een halsring. Van Rome twee armbanden. Je draagt ze samen. Nu kijkt iedereen verkeerd, en dat is precies eerlijk.",
      "Je heet nog steeds geen Romein. Je heet ook geen opstandeling meer.", ZOON,
    ],
  },
};
