// De school van het Woud: beesten en bomen. Een recept per spreuk: de velden staan boven bouw.js.
export const WOUD = {
  wolvenbeet: { naam: "Wolvenbeet", kort: "Wolf", eis: "metMantel", r: 5, d: "snij", na: ["bloed:3"], beeld: "dier grijs vooruit", leer: { n: 0 }, tekst: "Een grijze wolf van mist rent langs je heen en hapt." },
  berenklauw: { naam: "Berenklauw", kort: "Beer", eis: "zonderSchild", r: 2, d: "snij", sloop: 1, beeld: "zwaai bruin omhoog", leer: { n: 1 }, tekst: "Een klauw zo groot als een deur haalt één keer uit." },
  uilenblik: { naam: "Uilenblik", kort: "Uil", eis: "zonderHelm", r: 6, d: "doorboor", na: ["stil:2"], beeld: "oog maan borst", leer: { missie: "tuniek" }, tekst: "Twee gele ogen in het donker. Hij vergeet even wat hij kon." },
  hertensprong: { naam: "Hertensprong", kort: "Hert", eis: "lichtGekleed", r: 5, d: "stomp", eerst: ["naar"], na: ["duw:1"], beeld: "dier goud laden", leer: { vrij: 1 }, tekst: "Je springt mee met het witte hert, gewei vooruit." },
  zwijnenstorm: { naam: "Zwijnenstorm", kort: "Zwijnen", eis: "zwaarGepantserd", treft: "allen", r: 4, d: "stomp", na: ["mank"], beeld: "dier bruin stamp", leer: { vrij: 3 }, tekst: "Een hele rotte zwijnen, dwars door het gevecht heen." },
  doornhaag: { naam: "Doornhaag", kort: "Doorns", eis: "metSchild", treft: "allen", r: 2, d: "doorboor", zelf: ["schild"], beeld: "grond bos stamp", leer: { vrij: 6 }, tekst: "Om je heen groeit een haag met doornen als dolken. Jij staat er veilig achter." },
  spinnenweb: { naam: "Spinnenweb", kort: "Web", eis: "metMantel", r: 4, d: "stomp", zone: "armen", na: ["zwak", "moe:12"], beeld: "kooi wit vooruit", leer: { vrij: 10 }, tekst: "Kleverige draden om zijn armen. Slaan wordt opeens heel zwaar werk." },
  bijenzwerm: { naam: "Bijenzwerm", kort: "Bijen", eis: "metSieraad", keer: 4, r: 5, d: "doorboor", heen: 1, beeld: "wolk honing omhoog", leer: { rol: 40 }, tekst: "Vier keer prik, precies waar geen schild zit." },
  eikenhuid: { naam: "Eikenhuid", kort: "Eik", eis: "lichtGekleed", treft: "zelf", zelf: ["hp:0.1", "schild"], af: 5, beeld: "gloed hout borst", leer: { rol: 60 }, tekst: "Je huid wordt schors. Het kraakt als je lacht." },
  vossenlist: { naam: "Vossenlist", kort: "Vos", eis: "zonderSchild", r: 3, d: "snij", krit: 0.25, zelf: ["terug:2"], beeld: "dier vuur laden", leer: { rol: 80 }, tekst: "Een beet, een zwiep van een rode staart, en je staat alweer ergens anders." },
};
