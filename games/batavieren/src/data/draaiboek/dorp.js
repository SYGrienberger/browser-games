// Het dorp (data/verhaal/dorp.js). Vorm: index.js.
const ROOK = { ding: "rook", x: 170, z: -3.6, o: { hoog: 4.5, breed: 0.8 }, staat: true, stil: true };
const BRAND = { ding: "brand", x: 160, z: -3, staat: true, stil: true };
export const DORP = {
  "Je ziet de rook": [ROOK, { ...ROOK, id: "rook2", x: -170 }, { weer: "as", duur: 0 }, { licht: 0.85, tint: [1.1, 0.95, 0.85] }],
  "Ik wil as zien": [{ ding: "fakkel", x: 175, z: -0.9 }, { weer: "vonken", duur: 3000, geluid: "vlam" }],
  "Je weet waar de put is": [{ ding: "put", x: 40, z: -1.4 }],
  "Uit een brandende schuur komt gelach": [BRAND, { op: "rook" }, { weer: "vonken", duur: 5000, geluid: "vlam" }],
  "laadt een kar vol": [{ ding: "kar", o: { lading: "potten" }, bij: "b", x: 20, z: -1.6, staat: true, stil: true }, { ding: "mand", bij: "b", x: -60, z: -0.7, staat: true, stil: true }],
  "Neem de kar maar": [{ ding: "kar", o: { lading: "potten", weg: true }, id: "wegkar", x: 60, z: -1.6, ms: 3500 }],
  "Je zet de wieg terug": [{ ding: "mand", id: "wieg", x: 0, z: 0.3, ms: 2500 }],
  "In de deur van de smidse staat een man": [{ ding: "kampvuur", id: "smidsvuur", bij: "b", x: 50, z: -1.7, staat: true, geluid: "vlam", vol: 0.3 }],
  "door een gat in het hek": [{ ding: "hek", x: 30, z: -2.1, staat: true, stil: true }, { ding: "menigte", o: { soort: "dorp", n: 10, doet: "loopt" }, z: -2.7, ms: 9000, weg: true }, { ding: "geit", o: { weg: true, kant: -1 }, x: 120, z: -2.4, ms: 5000 }],
  "Er blijft één jongen staan": [{ kijk: [-32, 7], ms: 5000 }],
  "tussen de rook, staat een man met een litteken": [{ ding: "hek", x: 100, z: -1.4 }, { ding: "rook", id: "hekrook", x: 130, z: -1.8 }],
  "En dan is alles er. In één keer": [{ licht: 1.5, tint: [1.2, 1.1, 0.9] }, { licht: 0.8, wacht: 900 }, { weer: "vonken", duur: 5000 }, { ding: "brand", id: "herinnering", x: 0, z: -3.4, geluid: "vlam" }],
  "Hij schrijft het op": [{ weer: "papier", duur: 2500 }],
  "loopt een oude man met een koe": [{ ding: "koe", o: { op: true, kant: -1 }, x: 110, z: -1.1, ms: 3500 }, { ding: "menigte", id: "vlucht", o: { soort: "dorp", n: 7, doet: "loopt" }, z: -2.8, ms: 9000, weg: true }],
  "Bij de put staan gevangen opstandelingen": [{ ding: "put", x: 90, z: -2.3 }, { ding: "menigte", id: "gevangen", o: { soort: "geketend", n: 6, breed: 3.4 }, x: 20, z: -1.8, stil: true }],
  "wijst de tribuun naar het laatste huis": [{ ding: "fakkel", x: 120, z: -0.6 }, { kijk: [24, 10] }],
  "drukt je een fakkel in de hand": [{ ding: "fakkel", bij: "a", x: 34, z: 0.3, geluid: "vlam" }, { ding: "menigte", id: "eenheid", o: { n: 9 }, z: -3.4, staat: true, stil: true }],
  "Je steekt hem niet aan": [{ ding: "fakkel", o: { uit: true }, id: "uit", bij: "a", x: 34, z: 0.3, ms: 900, geluid: "zoef" }],
  "De tribuun gooit zijn mantel af": [{ ding: "valt", o: { wat: "mantel", kleur: "#6a2a5a" }, bij: "b", z: 0.2, ms: 1300, geluid: "zwaai" }],
  "De hele eenheid maakt een kring": [{ ding: "menigte", id: "kring", o: { n: 17, hoe: "kring" }, stil: true }, { kijk: [-30, 22], ms: 5000 }],
  "Saturninus trekt zijn helm recht": [{ schok: 2 }, { weer: "vonken", duur: 3000, geluid: "vlam" }],
  "De tribuun ligt in de as": [{ weer: "as", duur: 6000 }, { ding: "rook", id: "aswolk", o: { wolk: true }, bij: "b", z: 0.2, ms: 1500, weg: true }],
  "brandt er een klein vuur": [{ ding: "kampvuur", id: "klein", x: -20, z: -0.7, staat: true, stil: true }, { ding: "brand", id: "ver", x: 190, z: -5, staat: true, stil: true }, { licht: 0.7 }],
};
