// De school van Vetera: schaduw, tijd en het lot. Een recept per spreuk: de velden staan boven bouw.js.
export const SCHADUW = {
  nachtmes: { naam: "Nachtmes", kort: "Nacht", eis: "zonderSchild", r: 5, d: "doorboor", krit: 0.45, beeld: "bol schaduw laden", leer: { n: 1 }, tekst: "Je gooit een stukje nacht. Het heeft een punt." },
  schaduwbeeld: { naam: "Schaduwbeeld", kort: "Beeld", eis: "lichtGekleed", treft: "zelf", zelf: ["terug:2", "schild", "lading:0.5"], kost: 4, af: 5, beeld: "gloed schaduw laden", leer: { n: 2 }, tekst: "Hij vecht nog een tel door met wat jij net was." },
  noodlot: { naam: "Noodlot", eis: "metSieraad", r: 6, d: "stomp", dwars: 1, mits: ["laat", 1.7], beeld: "oog paars omhoog", leer: { n: 3 }, tekst: "Het lot heeft geen haast. Hoe langer het duurt, hoe zekerder het wordt." },
  tempelvloek: { naam: "Tempelvloek", kort: "Vloek", eis: "metMantel", r: 5, d: "stomp", na: ["vloek:4", "stil:1"], beeld: "oog schaduw vooruit", leer: { missie: "tempel" }, tekst: "Een naam die je niet hardop mag zeggen. Jij zegt hem hardop." },
  zwartgat: { naam: "Zwart gat", kort: "Gat", eis: "zonderHelm", treft: "allen", eerst: ["trek:3"], r: 6, d: "stomp", af: 5, beeld: "wervel schaduw omhoog", leer: { vrij: 3 }, tekst: "Een gat in de wereld, niet groter dan een munt. Alles wil erin." },
  slangenbeet: { naam: "Schaduwslang", kort: "Slang", eis: "metSieraad", r: 4, d: "doorboor", na: ["vloek:2", "zuig:0.35"], beeld: "slang schaduw grond", leer: { vrij: 6 }, tekst: "Hij kruipt uit jouw schaduw in de zijne, en neemt iets mee terug." },
  ommekeer: { naam: "Ommekeer", kort: "Keer", eis: "metHelm", r: 4, d: "stomp", mits: ["focus", 1.9], beeld: "om schaduw draai", leer: { vrij: 10 }, tekst: "Net gemist? Mooi. Dan gebeurt het nu opnieuw, maar goed." },
  godenhamer: { naam: "Hamer van Magusanus", kort: "Magusan", eis: "knots", r: 5, d: "stomp", kans: 0.6, na: ["duw:2", "suf:0.3"], kost: 26, af: 6, beeld: "val zon stamp", leer: { raid: "magusanus" }, tekst: "Hij heeft hem je geleend. Eén klap. Niet krassen." },
  tijdzand: { naam: "Zand van de tijd", kort: "Tijd", eis: "metMantel", treft: "zelf", zelf: ["fris:3", "hp:0.07"], kost: 6, af: 6, beeld: "wolk zon borst", leer: { rol: 3000 }, tekst: "Je draait het glas om. Wat je net deed, kun je bijna weer." },
  laatstewoord: { naam: "Laatste woord", kort: "Einde", eis: "zwaard", r: 3, d: "snij", dwars: 1, mits: ["gewond", 1.9], kost: 24, af: 5, beeld: "zwaai schaduw omhoog", leer: { rol: 4200 }, tekst: "Je zegt het zacht. Het is meestal ook echt het laatste." },
};
