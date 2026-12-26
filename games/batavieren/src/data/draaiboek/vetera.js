// Vetera en de eindes (data/verhaal/vetera.js, eindes.js). Vorm: index.js.
const VLAGGEN = { ding: "standaard", id: "vlaggen", o: { wat: "vaandel", n: 7, zakt: true }, z: -3.4 };
const OPTOCHT = { ding: "menigte", id: "optocht", o: { n: 11, doet: "loopt" }, z: -2.2, ms: 9000, weg: true };
export const VETERA = {
  "Vorig jaar brandde hier een legerkamp af": [{ ding: "rook", x: 150, z: -3.2, staat: true, stil: true }, { ding: "brand", o: { uit: true }, x: 80, z: -3.2, ms: 4500, geluid: "vlam" }, { weer: "as", duur: 6000 }],
  "In de ruïne van het oude kamp": [{ ding: "rook", bij: "b", x: 40, z: -2.4, staat: true, stil: true }, { ding: "stapel", o: { wat: "schilden", n: 5 }, bij: "b", x: 70, z: -1.2, staat: true, stil: true }],
  "Hij telt geen munten meer": [{ ding: "stapel", id: "geld", o: { wat: "munten", n: 9 }, bij: "b", x: -40, z: 0.5, ms: 900, geluid: "munten" }],
  "De muur is lager dan je je herinnert": [{ ding: "hek", x: 0, z: -2.4 }],
  "Tussen de schilden staat een stam uit de bergen": [{ ding: "menigte", id: "bergstam", o: { soort: "stam", n: 11, breed: 8 }, z: -2.4, staat: true, stil: true }],
  "Iemand rent dwars door de slag": [{ op: "rook" }, { ding: "menigte", id: "slag", o: { soort: "stam", n: 9, doet: "loopt" }, z: -2.6, ms: 6000, weg: true }, { schok: 2 }],
  "Vlaggen gaan omlaag, en weer omhoog": [{ ...VLAGGEN, staat: true, ms: 3200 }],
  "Aan de rivier staat een wit schild": [{ ding: "vloed", o: { hoog: 0.16 }, staat: true, ms: 1200 }],
  "Ze legt haar schild plat op het water": [{ ding: "vloed", o: { hoog: 0.14 }, ms: 1200 }, { ding: "valt", o: { wat: "schild", kleur: "#f3efe4", weg: 1.6 }, x: 80, z: 0.4, ms: 2400 }],
  "Op de heuvel staat Brinno. Alleen": [{ ding: "menigte", id: "opstand", o: { soort: "stam", n: 13, breed: 10 }, z: -4.4, staat: true, stil: true }, { nevel: 0.18 }, { kijk: [-40, 6], ms: 6000 }],
  "Brinno gooit zijn mantel af": [{ ding: "valt", o: { wat: "mantel", kleur: "#3f7a4a" }, bij: "b", z: 0.2, ms: 1300, geluid: "zwaai" }, { schok: true }],
  "Hij legt zijn speer voor je voeten": [{ ding: "valt", o: { wat: "speer", van: 0.9 }, bij: "a", x: 60, z: 0.4, ms: 900, geluid: "blok" }],
  "gaan de schilden naar de grond": [{ ding: "menigte", id: "opstand2", o: { soort: "stam", n: 13, breed: 10, doet: "knielt" }, z: -3.6, ms: 3500, geluid: "blok" }],
  "Het gaat regenen, zie je hem denken": [{ licht: 0.7, tint: [0.88, 0.94, 1.1] }], "tot het echt regent": [{ weer: "regen", duur: 9000 }, { licht: 0.55, tint: [0.82, 0.92, 1.15] }],
  "ligt een verslag op tafel": [{ ding: "tafel", o: { met: "brief" }, x: 0, z: -0.9, staat: true, stil: true }],
  "Het verslag van Saturninus waait de modder in": [{ weer: "papier", duur: 7000, geluid: "zoef" }, { schok: 2 }],
  "Calvus ligt in de modder": [{ weer: "papier", duur: 7000 }, { ding: "stapel", o: { wat: "brieven", n: 12 }, bij: "b", x: -20, z: 0.5, ms: 1200 }],
  "laat de Bataven in rijen": [{ ding: "menigte", id: "rijen", o: { soort: "geketend", n: 9 }, z: -2.8, stil: true }],
  "Een hoorn schalt over de heuvel": [{ ding: "standaard", o: { wat: "vaandel", n: 2 }, x: 120, ms: 2500 }],
  "Je ruiters slaan op hun schilden": [{ ding: "menigte", id: "ruiters", o: { n: 5, breed: 3.4, doet: "slaat" }, x: -110, z: -3, ms: 2500, geluid: "blok" }],
  "Een vaandel valt, en wordt opgeraapt": [{ ding: "standaard", id: "valvlag", o: { wat: "vaandel", n: 3, zakt: true }, x: 80, ms: 2600 }],
  "Kraaien wachten geduldig": [{ ding: "vogel", o: { n: 4, zit: true }, x: 110, ms: 4000 }],

  // de eindes
  "Rome houdt een optocht": [{ weer: "blad", duur: 3000 }],
  "Ze leggen een schild op de grond": [{ ding: "valt", o: { wat: "schild", kleur: "#3f7a4a", weg: 0.3 }, x: -60, z: 0.3, ms: 900, geluid: "blok" }, { ding: "menigte", id: "volk", o: { soort: "dorp", n: 13, hoe: "kring" }, stil: true }],
  "Vier man tillen je op": [{ ding: "menigte", id: "volk", o: { soort: "dorp", n: 13, hoe: "kring", doet: "juicht" }, ms: 5000 }, { weer: "bloemen", duur: 6000, geluid: "juich", vol: 0.5 }],
  "Hij lag in de as van de smidse": [{ weer: "as", duur: 2500 }],
  "Er is een optocht, met trommels": [OPTOCHT, { ding: "kar", o: { lading: "hooi", weg: true }, x: -260, z: -1.4, ms: 8000 }, { weer: "bloemen", duur: 9000, geluid: "juich", vol: 0.5 }],
  "Er ligt een groen kleed op": [{ ding: "tafel", o: { met: "bekers" }, x: 170, z: -1.8 }], "De hele stad roept je naam": [{ weer: "juich", duur: 7000, geluid: "juich", vol: 0.8 }],
  "Links hangen de adelaars van Rome": [{ ding: "standaard", id: "rome", o: { n: 3 }, x: -170, z: -2.4, staat: true, ms: 2500 }, { ding: "standaard", id: "volksvlag", o: { wat: "paard", n: 3 }, x: 170, z: -2.4, staat: true, stil: true }],
};
