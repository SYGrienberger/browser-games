// De school van Over de Rijn: runen, raven en Wodans grillen. Een recept per spreuk: de velden staan boven bouw.js.
export const RUNEN = {
  runekracht: { naam: "Rune van kracht", kort: "Kracht", eis: "speer", treft: "zelf", zelf: ["focus:2", "lading:0.5"], kost: 6, af: 4, beeld: "rune goud laden", leer: { n: 0 }, tekst: "Je krast hem in je schacht. De volgende keer mis je niet." },
  runevuur: { naam: "Rune van het lot", kort: "Lot", eis: "metSieraad", keer: 2, r: 5, d: "vuur", mits: ["gok", 1.9], beeld: "rune paars vooruit", leer: { n: 1 }, tekst: "Twee stenen op de grond. Soms staat er 'vuur'. Soms 'soep'." },
  wodansspeer: { naam: "Speer van Wodan", kort: "Gungnir", eis: "speer", r: 7, d: "doorboor", kans: 0.95, beeld: "straal goud omhoog", leer: { n: 2 }, tekst: "Gungnir mist niet. Dat is het hele idee." },
  galgenstrop: { naam: "Galgenstrop", kort: "Strop", eis: "lichtGekleed", r: 4, d: "stomp", zone: "hoofd", na: ["stil:2", "moe:12"], beeld: "kooi hout omhoog", leer: { n: 3 }, tekst: "Wodan hing negen nachten. Hij houdt het negen tellen vol." },
  mededrank: { naam: "Dichtersmede", kort: "Mede", eis: "metHelm", treft: "zelf", zelf: ["hp:0.05", "sta:14", "publiek:25"], kost: 2, af: 5, beeld: "gloed honing omhoog", leer: { missie: "drinkgelag" }, tekst: "Eén slok en je spreekt in verzen. Het publiek is er stil van. Daarna niet meer." },
  achtbenig: { naam: "Sleipnir", kort: "Sleipnir", eis: "zwaarGepantserd", treft: "allen", eerst: ["naar"], r: 7, d: "stomp", af: 5, beeld: "dier paars omhoog", leer: { vrij: 4 }, tekst: "Acht benen, geen remmen. Jij zit erop." },
  drakenbloed: { naam: "Adem van Nidhögg", kort: "Nidhögg", eis: "metSieraad", treft: "allen", r: 4, d: "vuur", na: ["gif:3", "zwak"], kost: 24, af: 6, beeld: "straal gif laden", leer: { raid: "nidhogg" }, tekst: "Hij knaagt al eeuwen aan de wereld. Je mag zijn adem even lenen." },
  bessengang: { naam: "Berserkerrune", kort: "Razend", eis: "zonderSchild", keer: 5, r: 1, d: "snij", kans: 0.6, na: ["moe:4"], beeld: "zwaai paars draai", leer: { rol: 1500 }, tekst: "Vijf klappen voor je weer weet hoe je heet." },
  runeketen: { naam: "Runenband", kort: "Band", eis: "metMantel", treft: "keten", r: 5, d: "stomp", na: ["zwak", "mank"], af: 5, beeld: "keten paars vooruit", leer: { rol: 2000 }, tekst: "Eén woord bindt hen allemaal, aan armen en aan benen." },
};
