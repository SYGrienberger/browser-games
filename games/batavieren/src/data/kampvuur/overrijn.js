// Wat je makkers bij het vuur zeggen in het Hoogland, over de Rijn, in Colonia en bij Vetera (data/kampvuur.js).
import { keus } from "./noord.js";
const koos = (id, optie) => (save) => save.keuzes?.[id] === optie;

export const VUUR_OVERRIJN = {
  hoogland: {
    titus: ["\"Er zat vanochtend ijs in mijn helm. Ik had hem op.\"", "\"Als jij decurio bent, mag ik dan je paard borstelen? Gewoon even. Voor de warmte.\""],
    felix: ["\"Ik kan mijn vingers niet meer voelen. Tel jij ze even voor me?\"", "\"Tien? Mooi. Dat is er één meer dan ik dacht.\""],
    decimus: ["\"Bergvolk. Die vechten niet voor goud. Die vechten voor uitzicht.\"", "\"Van zulke mensen win je alleen als je ze iets laat houden.\""],
    gerulf: ["\"De stam vroeg waarom ik een Romeinse mantel draag. Ik zei: omdat hij warm is.\"", "\"Dat was niet het goede antwoord. Maar het is wel waar.\""],
    tammo: ["\"Ze praten hier bijna zoals wij. Alleen boller. Alsof ze een steen in hun mond hebben.\"", "\"Een oude vrouw noemde me jongen. Ik moest bijna huilen. Door de kou, natuurlijk.\""],
    ebbo: ["Ebbo wijst naar de sterren. Hij wijst er één aan, en dan zichzelf.", "\"Mijn vader,\" zegt hij. Meer hoeft ook niet."],
  },
  rijn: {
    titus: ["\"Er zit iemand in die boom. Die zit daar al drie dagen. Ik heb hem brood gebracht.\"", "\"Hij zei niets. Maar het brood was weg. We zijn nu denk ik vrienden.\""],
    felix: ["\"Weet je wat het ergste is aan dit bos? Dat het luistert.\"", "\"HALLO BOS. Zie je? Nu is het beledigd.\""],
    decimus: ["\"Varus verloor hier drie legioenen, in de tijd van mijn grootvader. In zo'n bos als dit.\"", "\"Slaap maar met je laarzen aan. En met één oog open. Het linker. Het rechter doe ik.\""],
    gerulf: ["\"Hier is geen Rome. Geen weg, geen muur, geen belasting. Ik zou weg kunnen lopen.\"", "\"Ik zit hier nog. Zeg er maar niets van.\""],
    tammo: ["\"Aan deze kant ben ik geboren. Twee heuvels verderop. Ik rook het vanochtend.\"", "\"Ik ging niet kijken. Stel je voor dat ze me herkennen. Of dat ze me niet herkennen.\""],
    ebbo: ["\"Draak,\" zegt Ebbo.", "\"Ja,\" zeg jij.", "\"Groot,\" zegt Ebbo. Hij slijpt zijn bijl nog een keer."],
  },
  colonia: {
    titus: ["\"Heb je dat paleis gezien? Er is een kamer alleen voor schoenen! Schoenen hebben daar hun eigen kamer!\"", "\"Mijn moeder denkt dat ik overdrijf. Ik heb een schoen meegenomen. Als bewijs.\""],
    felix: ["\"Iemand noemde me vandaag heer. Ik keek achter me. Er stond niemand.\"", "\"Ik geloof dat ik het was. Heer Felix. Klinkt als een kip.\""],
    decimus: ["\"Calvus vroeg me iets over jou. Vriendelijk. Hij schonk wijn in.\"", "\"Ik zei dat je snurkt. Dat heeft hij opgeschreven.\""],
    gerulf: ["\"In deze stad stelen ze met een pen. Ik voel me een amateur.\"", "\"Ik heb voor de vorm één lepel gepakt. Hier. Hij is voor jou.\""],
    tammo: ["\"Een kind op straat vroeg of ik een echte barbaar was. Ik zei: alleen op werkdagen.\"", "\"Ze lachte. Toen trok haar moeder haar weg. Zo gaat dat dan ook weer.\""],
    ebbo: ["Ebbo heeft een standbeeld gevonden dat op hem lijkt. Hij zit er de hele avond naast.", "\"Goed gesprek,\" zegt hij als hij terugkomt."],
  },
  vetera: {
    titus: ["\"Als het morgen misgaat: het recept van het brood zit in mijn linkerlaars.\"", "\"Maar het gaat niet mis. Jij hielp me ooit overeind. Morgen ben ik aan de beurt.\""],
    felix: ["\"Ik heb de laatste brief geschreven. Aan mezelf. Er staat in: het komt goed, sukkel.\"", "\"Ik hoop dat ik hem krijg.\""],
    decimus: ["\"Morgen zit mijn tijd erop. Vijfentwintig jaar. Dan krijg ik een stukje land en een geit.\"", "\"Ik wil die geit graag zien. Dus blijf een beetje in mijn buurt.\""],
    gerulf: keus(koos("brinno", "laten"), ["\"Je liet Brinno gaan. Net als mij. Het wordt een gewoonte van je.\"", "\"Een dure gewoonte. Ik zou er niet mee stoppen.\""], ["\"Morgen staan er mannen tegenover me met wie ik gegeten heb.\"", "\"Ik sta aan jouw kant. Vraag me niet of het de goede is. Vraag het overmorgen.\""]),
    tammo: ["\"Aan de overkant branden ook vuren. Ze zitten daar net zo als wij. Met dezelfde soep.\"", "\"Ik hoop dat er morgen genoeg mensen struikelen. Struikelen is beter dan de rest.\""],
    ebbo: ["Ebbo kijkt je heel lang aan. Je ziet dat hij aan het oefenen is.", "\"Het was,\" zegt hij, \"een eer.\"", "Dan gaat hij slapen. Hij is er moe van."],
  },
};
