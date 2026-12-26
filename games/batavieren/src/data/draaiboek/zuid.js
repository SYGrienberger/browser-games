// Het Hoogland (data/verhaal/hoogland.js) en Colonia (verhaal/colonia.js). Vorm: index.js.
const STAM = { ding: "menigte", id: "stam", o: { soort: "stam", n: 15, hoe: "kring" }, staat: true, stil: true };
const DONKER = { licht: 0.34, tint: [0.85, 0.92, 1.15] };
const KETENS = { ding: "ketens", x: 60, z: -2.6 };
export const ZUID = {
  "Het land gaat omhoog. Eerst een beetje": [{ kantel: -2.5 }, { kantel: 0, wacht: 3500 }, { ding: "rolsteen", x: 150, z: -1, ms: 2200 }],
  "Die stam daarboven wil niet werken": [{ ding: "menigte", id: "boven", o: { soort: "stam", n: 6, breed: 4 }, z: -3.8, stil: true }],
  "Langs de rots staan mensen aan een ketting": [{ ding: "menigte", id: "keten", o: { soort: "geketend", n: 7, breed: 5 }, x: 10, z: -2.1, staat: true, stil: true }],
  "Je maakt de kettingen los": [{ ding: "ketens", o: { los: true }, id: "los", x: 10, z: -1.3, ms: 1800, geluid: "blok" }, { ding: "menigte", id: "vrij", o: { soort: "dorp", n: 7, breed: 5, doet: "juicht" }, x: 10, z: -2.1, ms: 3000 }],
  "op de rots, staat Adelmar": [{ op: "rots" }, STAM, { kijk: [-26, 6], ms: 5000 }],
  "Adelmar slaat zijn hamer op de rots": [{ schok: 2, geluid: "ko" }, { ding: "rolsteen", x: 90, z: 0.4, ms: 1500 }, { ding: "rolsteen", id: "steen2", x: -120, z: -0.6, wacht: 400, ms: 1500 }],
  "In de mijn is het donkerder dan de nacht": [{ ...DONKER, licht: 0.3 }, { ding: "fakkel", x: -120, z: -2.4, staat: true, stil: true }, { op: "mist" }],
  "Je hoort een houweel": [{ weer: "vonken", duur: 500, geluid: "blok", toon: 1.4 }, { geluid: "blok", toon: 1.4, wacht: 800 }],
  "hangen twee ketens aan de muur": [{ ...DONKER }, { ...KETENS, staat: true, stil: true }, { ding: "fakkel", x: -120, z: -2.4, staat: true, stil: true }],
  "Dan is het voorbij, en het wordt heel stil in de mijn": [{ licht: 0.32, tint: [0.8, 0.88, 1.1] }],
  "In de ingang van de mijn staat een jongen": [{ ding: "lichtbaan", bij: "b", z: -0.6, ms: 2000 }, { op: "mist" }],
  "Aan het eind van de gang schijnt daglicht": [{ ding: "lichtbaan", x: 130, z: -1.8, ms: 2500 }, { licht: 1.15, tint: [1.08, 1.03, 0.92] }],
  "Er staan stenen, in een kring": [{ ding: "stenen", z: -2.6 }], "Er brandt een vuurtje": [{ ding: "kampvuur", id: "steenvuur", x: 70, z: -1.2, geluid: "vlam", vol: 0.3 }],
  "Tussen de staande stenen zit een oude vrouw": [{ ding: "stenen", z: -2.7, staat: true, stil: true }, { op: "lag" }, { nevel: 0.2 }],
  "Ze schenkt twee kommen in": [{ ding: "tafel", bij: "b", x: -66, z: -0.7, staat: true, stil: true }],
  "Achter de stenen staat iemand te praten": [{ ding: "menigte", id: "drie", o: { soort: "stam", n: 3, breed: 2.2 }, x: 60, z: -2.4, stil: true }, { ding: "stenen", z: -3 }],
  "drinkt een flesje leeg dat meer kostte": [{ schok: 2 }, { weer: "juich", duur: 2500, geluid: "munten" }],
  "Terwijl jullie praten, klinken er ketens": [{ ding: "menigte", id: "vast", o: { soort: "geketend", n: 8, breed: 5.4 }, x: 20, z: -2.4, staat: true, stil: true, geluid: "blok" }],
  "De stam staat om jullie heen": [STAM, { kijk: [28, 18], ms: 6000 }],

  // Colonia
  "Ze gooien bloemen. Eentje gooit een ui": [{ weer: "bloemen", duur: 8000, geluid: "juich", vol: 0.4 }, { ding: "menigte", id: "straat", o: { soort: "dorp", n: 12, breed: 9, doet: "juicht" }, z: -3, staat: true, ms: 9000 }, { ding: "rolsteen", id: "ui", o: { groot: 0.08, van: -3 }, x: -20, z: 0.5, wacht: 2500, ms: 1300 }],
  "ligt senator Venenus op een bank": [{ op: "lag" }, { ding: "tafel", bij: "b", x: -70, z: -0.6, staat: true, stil: true }],
  "Op de kade wacht een gladiator": [{ ding: "boot", x: 60, z: -2.4, staat: true, stil: true }],
  "Hij zet zijn helm af": [{ ding: "valt", o: { wat: "helm" }, bij: "b", x: -20, z: 0.3, ms: 900, geluid: "blok" }],
  "Toen zat hij bij een vuurtje": [{ ding: "kampvuur", bij: "b", x: 60, z: -1.3, weg: true, ms: 4000 }],
  "met een vis onder zijn arm": [{ ding: "golf", z: -1.4, ms: 3500 }],
  "laadt de man met de visserspet een boot uit": [{ ding: "boot", x: 60, z: -2.2, stil: true }],
  "Hij legt zijn helm op de kade": [{ ding: "valt", o: { wat: "helm" }, x: 80, z: 0.3, ms: 900, geluid: "blok" }],
  "staat iemand voor de deur. Severus Ferro": [{ ding: "poort", o: { dicht: true }, bij: "b", x: 0, z: -2.4, staat: true, ms: 1800, geluid: "blok" }],
  "Draco laat zijn schild vallen": [{ ding: "valt", o: { wat: "schild", kleur: "#3f7a4a" }, bij: "b", x: -40, z: 0.4, ms: 800, geluid: "blok" }, { schok: 2 }],
  "Het toernooi van de stadhouder": [{ weer: "juich", duur: 7000, geluid: "juich" }, { ding: "standaard", o: { wat: "vaandel", n: 4 }, z: -4, staat: true, stil: true }],
  "ligt een plankje op je kussen": [{ ding: "tafel", o: { met: "brief" }, x: 0, z: -0.8, staat: true, stil: true }, { licht: 0.75 }],
  "Dan stop je het in het vuur": [{ ding: "kampvuur", id: "plankvuur", x: 50, z: -0.6, ms: 3500, geluid: "vlam" }, { ding: "rook", x: 50, z: -0.8, wacht: 900 }],
  "Dan staat de stadhouder op, als eerste": [{ weer: "bloemen", duur: 9000, wacht: 2200, geluid: "juich", vol: 0.9 }, { kijk: [-20, 20], ms: 6000 }],
  "betaalde zijn soldaten met vals zilver": [{ ding: "stapel", o: { wat: "munten", n: 14 }, x: 10, z: 0.4, ms: 1200, geluid: "munten" }],
};
