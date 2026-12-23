// De school van de Venen: moeras, gif en dwaallicht. Een recept per spreuk: de velden staan boven bouw.js.
export const VEEN = {
  dwaallicht: { naam: "Dwaallicht", eis: "zonderHelm", r: 6, d: "vuur", eerst: ["trek:2"], na: ["moe:10"], beeld: "om veen vooruit", leer: { n: 0 }, tekst: "Een lichtje dat wenkt. Hij weet dat hij niet moet gaan, en gaat." },
  gifkus: { naam: "Paddenkus", kort: "Pad", eis: "metSieraad", r: 3, d: "stomp", na: ["gif:4"], beeld: "bol gif vooruit", leer: { n: 2 }, tekst: "Een dikke natte pad, recht in zijn gezicht. Het duurt even voor het erger wordt." },
  moerasdamp: { naam: "Moerasdamp", kort: "Damp", eis: "metMantel", treft: "allen", r: 4, d: "stomp", na: ["gif:2"], af: 5, beeld: "wolk gif omhoog", leer: { missie: "koe" }, tekst: "Ruikt naar eieren, kikkers en spijt." },
  drijfzand: { naam: "Drijfzand", kort: "Zand", eis: "lichtGekleed", r: 5, d: "stomp", zone: "benen", na: ["mank"], mits: ["metaal", 1.5], beeld: "grond modder grond", leer: { vrij: 2 }, tekst: "Hoe zwaarder je harnas, hoe sneller je zakt." },
  bloedzuigers: { naam: "Bloedzuigers", kort: "Zuigers", eis: "metMantel", r: 4, d: "doorboor", keer: 3, na: ["zuig:0.4"], beeld: "bol bloed omhoog", leer: { vrij: 6 }, tekst: "Drie stuks. Ze komen vol terug, en wat ze hebben is voor jou." },
  moerreus: { naam: "Vuist van Moerwortel", kort: "Moervuist", eis: "zwaarGepantserd", r: 4, d: "stomp", na: ["duw:1", "moe:14"], af: 5, beeld: "grond bos omhoog", leer: { raid: "moerwortel" }, tekst: "Uit het veen komt een vuist van wortels, zo groot als een kar." },
  ettering: { naam: "Rotte wond", kort: "Rot", eis: "zwaard", r: 2, d: "snij", mits: ["giftig", 1.9], af: 3, beeld: "zwaai gif laden", leer: { rol: 350 }, tekst: "Voor wie al ziek is, is één krasje genoeg." },
  kikkerbad: { naam: "Heksensoep", kort: "Soep", eis: "metSieraad", treft: "zelf", zelf: ["schoon", "hp:0.09", "sta:10"], kost: 8, af: 5, beeld: "rune gif borst", leer: { rol: 470 }, tekst: "Drie slokken uit Wiskes ketel. Niet vragen wat erin drijft." },
};
