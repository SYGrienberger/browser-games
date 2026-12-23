// De school van Colonia: zon, sterren en de goden van Rome. Een recept per spreuk: de velden staan boven bouw.js.
export const ZON = {
  zonnestraal: { naam: "Zonnestraal", kort: "Zon", eis: "zonderHelm", r: 7, d: "vuur", zone: "hoofd", na: ["zwak"], beeld: "straal zon omhoog", leer: { n: 0 }, tekst: "Recht in zijn ogen. Hij slaat naar drie van jou, en geen ervan klopt." },
  jupiter: { naam: "Vuist van Jupiter", kort: "Jupiter", eis: "metHelm", r: 6, d: "vuur", mits: ["gezond", 1.7], beeld: "val bliksem omhoog", leer: { n: 2 }, tekst: "Jupiter houdt niet van mensen die er te fris bij staan." },
  mars: { naam: "Zegen van Mars", kort: "Mars", eis: "zwaard", r: 1, d: "snij", mits: ["combo", 1.8], zelf: ["sta:8"], beeld: "zwaai zon omhoog", leer: { n: 3 }, tekst: "Na twee rake klappen kijkt de oorlogsgod even op. Doe er dan nog een." },
  arend: { naam: "Adelaar van het legioen", kort: "Adelaar", eis: "metHelm", r: 7, d: "snij", heen: 1, na: ["bloed:2"], beeld: "dier zon omhoog", leer: { missie: "veteranen" }, tekst: "Hij stort zich van de standaard, en heeft al jaren honger." },
  zegel: { naam: "Keizerlijk zegel", kort: "Zegel", eis: "metSieraad", r: 5, d: "stomp", na: ["stil:3"], sloop: 1, beeld: "rune zon stamp", leer: { missie: "zegel" }, tekst: "Vanaf nu is alles wat hij wil verboden. In drievoud." },
  venus: { naam: "Kus van Venus", kort: "Venus", eis: "lichtGekleed", r: 5, d: "stomp", na: ["moe:12", "publiek:18"], beeld: "bol roze borst", leer: { vrij: 4 }, tekst: "Hij moet even gaan zitten. Het publiek ook." },
  sterrenregen: { naam: "Sterrenregen", kort: "Sterren", eis: "metMantel", keer: 5, treft: "strooi", r: 7, d: "vuur", kans: 0.64, af: 5, beeld: "regen ster omhoog", leer: { vrij: 8 }, tekst: "Vijf sterren. Waar ze vallen, weten ze zelf ook pas op het laatst." },
  spiegel: { naam: "Schild van Minerva", kort: "Minerva", eis: "metSchild", treft: "allen", r: 4, d: "vuur", zelf: ["schild", "focus:1"], af: 5, beeld: "kring zon laden", leer: { rol: 2100 }, tekst: "Eén flits van gepoetst brons. Wie keek, heeft pech." },
  morgenrood: { naam: "Morgenrood", kort: "Dageraad", eis: "metSieraad", treft: "zelf", zelf: ["hp:0.07", "sta:12", "fris:1"], kost: 8, af: 5, beeld: "gloed roze omhoog", leer: { rol: 2900 }, tekst: "Er begint een nieuwe dag. Alleen voor jou, en alleen even." },
  vulkaan: { naam: "Smidse van Vulcanus", kort: "Vulkaan", eis: "bijl", treft: "allen", r: 3, d: "vuur", na: ["brand:2", "duw:1"], kost: 24, af: 5, beeld: "grond vuur stamp", leer: { rol: 3800 }, tekst: "Je hakt in de grond, tot onder de grond iemand terughakt." },
};
