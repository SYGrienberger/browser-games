// De school van de Kust: storm, zee en zout. Een recept per spreuk: de velden staan boven bouw.js.
export const STORM = {
  vloed: { naam: "Springvloed", kort: "Vloed", eis: "metMantel", treft: "allen", r: 5, d: "stomp", na: ["duw:2"], af: 5, beeld: "golf zee omhoog", leer: { n: 0 }, tekst: "De zee komt kijken. Ze neemt iedereen mee terug." },
  harpoen: { naam: "Harpoen", eis: "speer", r: 5, d: "doorboor", na: ["trek:3"], beeld: "bol staal laden", leer: { n: 1 }, tekst: "Eén worp, en dan rustig binnenhalen." },
  wervelwind: { naam: "Wervelwind", kort: "Wervel", eis: "zonderSchild", treft: "allen", keer: 2, r: 4, d: "stomp", na: ["duw:1"], af: 5, beeld: "wervel wit draai", leer: { n: 2 }, tekst: "Je draait één keer rond. De wind draait door." },
  zoutstorm: { naam: "Zout in de wonden", kort: "Zout", eis: "metSieraad", treft: "allen", r: 5, d: "snij", mits: ["bloedt", 1.7], beeld: "wolk wit vooruit", leer: { missie: "snoet" }, tekst: "Op een gave huid voel je niets. Op de rest wel." },
  zeemansgeluk: { naam: "Zeemansgeluk", kort: "Geluk", eis: "lichtGekleed", r: 5, d: "stomp", mits: ["gok", 2], beeld: "val goud borst", leer: { missie: "fles" }, tekst: "Kop: een anker op zijn hoofd. Munt: ook een anker, maar een kleintje." },
  donderklap: { naam: "Donderklap", kort: "Donder", eis: "knots", treft: "allen", r: 2, d: "stomp", dwars: 1, na: ["suf:0.15"], beeld: "kring bliksem stamp", leer: { vrij: 4 }, tekst: "Je slaat op niets, en het niets slaat terug." },
  wadworm: { naam: "Muil van de Wadworm", kort: "Worm", eis: "zwaarGepantserd", r: 5, d: "snij", sloop: 1, na: ["slurp:10"], af: 5, beeld: "grond modder omhoog", leer: { raid: "wadworm" }, tekst: "Eerst trilt het zand. Dan is er opeens een muil waar net nog grond was." },
  kettingbliksem: { naam: "Kettingbliksem", kort: "Ketting", eis: "metHelm", treft: "keten", r: 5, d: "vuur", dwars: 1, na: ["moe:8"], beeld: "keten bliksem omhoog", leer: { rol: 700 }, tekst: "Hij springt van man tot man, als een roddel." },
  oogvandestorm: { naam: "Oog van de storm", kort: "Stilte", eis: "metMantel", treft: "allen", r: 3, d: "stomp", zelf: ["schild", "fris:2"], af: 5, beeld: "wervel zee stamp", leer: { rol: 950 }, tekst: "Om je heen raast alles. Waar jij staat is het stil, en je denkt eindelijk na." },
};
