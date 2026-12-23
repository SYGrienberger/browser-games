// De school van het Hoogland: ijs, steen en oude bergen. Een recept per spreuk: de velden staan boven bouw.js.
export const WINTER = {
  ijspegel: { naam: "IJspegel", kort: "Pegel", eis: "metSieraad", r: 6, d: "doorboor", na: ["vorst:3"], beeld: "bol ijs vooruit", leer: { n: 0 }, tekst: "Lang, recht en heel erg koud. Hij smelt pas als hij binnen is." },
  sneeuwstorm: { naam: "Sneeuwstorm", kort: "Sneeuw", eis: "metMantel", treft: "allen", r: 6, d: "stomp", na: ["vorst:2", "mank"], af: 6, beeld: "regen ijs omhoog", leer: { n: 2 }, tekst: "Drie tellen winter. Lang genoeg." },
  rotsblok: { naam: "Rotsblok", kort: "Rots", eis: "knots", r: 5, d: "stomp", mits: ["ver", 1.5], beeld: "bol steen omhoog", leer: { n: 3 }, tekst: "Hoe verder hij rolt, hoe minder hij van plan is te stoppen." },
  glasijs: { naam: "Splijtend ijs", kort: "Splijt", eis: "bijl", r: 3, d: "snij", mits: ["koud", 1.9], af: 3, beeld: "zwaai ijs laden", leer: { missie: "mijnlicht" }, tekst: "Wat bevroren is, breekt." },
  bronwater: { naam: "Bergbron", kort: "Bergbron", eis: "metSieraad", treft: "zelf", zelf: ["hp:0.12", "schoon"], af: 6, beeld: "rune ijs omhoog", leer: { missie: "waterval" }, tekst: "Zo koud dat de pijn het opgeeft." },
  lawine: { naam: "Lawine", eis: "zwaarGepantserd", treft: "allen", r: 7, d: "stomp", kans: 0.62, na: ["duw:1", "suf:0.2"], kost: 26, af: 6, beeld: "golf ijs stamp", leer: { vrij: 4 }, tekst: "Je stampt één keer. De berg stampt terug, over iedereen heen." },
  steenhuid: { naam: "Trollenhuid", kort: "Trol", eis: "metSchild", r: 1, d: "stomp", zelf: ["schild"], na: ["duw:1"], beeld: "kring steen laden", leer: { vrij: 9 }, tekst: "Een stomp van steen, en daarna sta je er als een rots bij." },
  ijskooi: { naam: "IJskooi", eis: "zonderHelm", r: 4, d: "stomp", na: ["vast", "vorst:2"], kost: 24, af: 6, beeld: "kooi ijs omhoog", leer: { rol: 1000 }, tekst: "Hij kan alles nog zien. Dat maakt het erger." },
  noordenwind: { naam: "Noordenwind", kort: "Noord", eis: "lichtGekleed", treft: "allen", r: 5, d: "stomp", na: ["slurp:7"], beeld: "wervel ijs vooruit", leer: { rol: 1400 }, tekst: "De wind neemt hun adem mee, en brengt hem netjes bij jou." },
};
