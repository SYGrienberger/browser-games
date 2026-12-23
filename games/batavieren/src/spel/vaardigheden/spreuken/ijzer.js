// De school van Castellum: ijzer, dat luistert naar wie het draagt. Een recept per spreuk: de velden staan boven bouw.js.
export const IJZER = {
  magneet: { naam: "Magneetsteen", kort: "Magneet", eis: "zwaarGepantserd", r: 6, d: "stomp", eerst: ["trek:4"], beeld: "trek staal vooruit", leer: { n: 2 }, tekst: "Alles van ijzer wil naar je toe. Hij zit er toevallig in." },
  roest: { naam: "Roestvloek", kort: "Roest", eis: "metSieraad", r: 5, d: "stomp", sloop: 1, mits: ["metaal", 1.4], beeld: "wolk roest vooruit", leer: { missie: "zwaard" }, tekst: "Duizend jaar regen in één tel. Zijn pantser huilt bruine tranen." },
  zwaardendans: { naam: "Zwaardendans", kort: "Zwaarden", eis: "zwaard", keer: 3, r: 4, d: "snij", beeld: "om staal omhoog", leer: { missie: "wacht" }, tekst: "Drie zwaarden zonder hand eraan. Ze weten zelf waar ze heen moeten." },
  ijzerenmuur: { naam: "IJzeren muur", kort: "Muur", eis: "metSchild", treft: "zelf", zelf: ["schild", "sta:18"], kost: 4, af: 4, beeld: "rune staal stamp", leer: { vrij: 2 }, tekst: "Schild na schild schuift voor je. Erachter kun je rustig ademhalen." },
  speerregen: { naam: "Speerregen", kort: "Speren", eis: "speer", treft: "allen", r: 5, d: "doorboor", na: ["mank"], af: 5, beeld: "regen staal omhoog", leer: { vrij: 5 }, tekst: "Eén speer gaat omhoog. Er komen er heel veel naar beneden." },
  klok: { naam: "Bronzen klok", kort: "Klok", eis: "metHelm", treft: "allen", r: 3, d: "stomp", na: ["suf:0.2"], beeld: "kring goud borst", leer: { vrij: 10 }, tekst: "Boem. In je helm hoor je het bijna niet. Zij wel." },
  smidshamer: { naam: "Smidshamer", kort: "Smid", eis: "knots", r: 3, d: "stomp", mits: ["blokt", 1.7], beeld: "val staal omhoog", leer: { vrij: 15 }, tekst: "De hamer van de oude smid valt het liefst op iets dat stilhoudt." },
  kettingen: { naam: "Kettingen", eis: "zonderSchild", r: 4, d: "stomp", zone: "armen", na: ["vast"], af: 5, beeld: "kooi staal vooruit", leer: { rol: 240 }, tekst: "Ze komen uit de grond en klikken dicht. De sleutel heb jij." },
  splinters: { naam: "IJzersplinters", kort: "Splinters", eis: "bijl", treft: "allen", r: 4, d: "doorboor", na: ["bloed:2"], beeld: "bol staal vooruit", leer: { rol: 330 }, tekst: "Je bijl spat uiteen in de lucht, en is daarna gewoon weer heel." },
  legioensgeest: { naam: "Geest van het legioen", kort: "Legioen", eis: "zwaarGepantserd", treft: "zelf", zelf: ["combo", "lading:0.5"], kost: 6, af: 5, beeld: "gloed goud omhoog", leer: { rol: 430 }, tekst: "Tachtig man die er niet zijn, stampen met je mee. Je volgende klap telt voor allemaal." },
};
