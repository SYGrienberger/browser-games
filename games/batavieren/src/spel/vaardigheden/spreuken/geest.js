// De school van het Dorp: geesten, bloed en wat er in de put lag. Een recept per spreuk: de velden staan boven bouw.js.
export const GEEST = {
  schim: { naam: "Schimmenhand", kort: "Schim", eis: "metMantel", r: 5, d: "stomp", dwars: 1, na: ["zwak"], beeld: "trek geest vooruit", leer: { n: 0 }, tekst: "Een koude hand, dwars door zijn harnas heen, die even knijpt." },
  huilebalk: { naam: "Klaagzang", kort: "Klaag", eis: "zonderHelm", treft: "allen", r: 5, d: "stomp", na: ["moe:16"], beeld: "kring geest borst", leer: { n: 1 }, tekst: "Je huilt met de stem van wie er niet meer is. Armen worden zwaar." },
  bloedpact: { naam: "Bloedpact", kort: "Pact", eis: "lichtGekleed", treft: "zelf", eerst: ["offer:0.07"], zelf: ["lading:0.8"], kost: 0, af: 5, beeld: "rune bloed laden", leer: { n: 3 }, tekst: "Een druppel voor de put. De put geeft altijd terug, op zijn manier." },
  spokenhond: { naam: "Hond van de put", kort: "Spookhond", eis: "metSieraad", r: 6, d: "snij", mits: ["gewond", 1.6], beeld: "dier geest omhoog", leer: { vrij: 2 }, tekst: "Hij ruikt wie er zwak voor staat. Daar gaat hij het eerst heen." },
  dodendans: { naam: "Dodendans", kort: "Doden", eis: "zonderSchild", treft: "allen", keer: 2, r: 3, d: "snij", beeld: "om been draai", leer: { vrij: 5 }, tekst: "Oude buren komen dansen. Ze dansen net zo slecht als vroeger, maar nu met messen." },
  bloedbron: { naam: "Bloedbron", kort: "Bron", eis: "metSieraad", r: 3, d: "snij", na: ["zuig:0.3"], mits: ["bloedt", 1.6], beeld: "trek bloed laden", leer: { vrij: 10 }, tekst: "Een open wond is een bron. Je hoeft alleen maar te drinken." },
  wraakgeest: { naam: "Wraakgeest", kort: "Wraak", eis: "zwaard", r: 3, d: "snij", mits: ["ikgewond", 1.7], beeld: "zwaai geest omhoog", leer: { rol: 475 }, tekst: "Hoe meer je bloedt, hoe harder iemand achter je meeslaat." },
  grafkou: { naam: "Grafkou", kort: "Graf", eis: "metMantel", r: 4, d: "stomp", na: ["slurp:16"], beeld: "grond been grond", leer: { rol: 650 }, tekst: "Vingers van been om zijn enkels. Zijn kracht loopt weg, en komt bij jou aan." },
  voorouders: { naam: "Voorouders", kort: "Ouders", eis: "metHelm", treft: "zelf", zelf: ["hp:0.08", "focus:2"], af: 6, beeld: "gloed geest omhoog", leer: { rol: 850 }, tekst: "Je vader, zijn vader en diens moeder. Ze hebben allemaal advies." },
};
