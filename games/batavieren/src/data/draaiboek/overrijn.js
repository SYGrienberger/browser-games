// Over de Rijn (data/verhaal/rijn.js). Vorm: index.js.
const LEGER = { ding: "menigte", id: "leger", o: { n: 13, breed: 9, doet: "stap" }, z: -2.2 };
export const OVERRIJN = {
  "Alleen maar bomen. En ze kijken terug": [{ ding: "ogen", o: { n: 6 }, z: -4.2, ms: 3000 }, { ding: "boom", x: -170, z: -3, staat: true, stil: true }, { ding: "boom", id: "boom2", x: 190, z: -3.3, staat: true, stil: true }, { licht: 0.75, tint: [0.88, 0.96, 1.08] }],
  "Hun schilden hangen nu in de bomen": [{ ding: "boom", x: -60, z: -2.8, staat: true, stil: true }, { ding: "stapel", o: { wat: "schilden", n: 6 }, x: -30, z: -1.6, staat: true, stil: true }, { licht: 0.72, tint: [0.88, 0.96, 1.08] }],
  "Iets komt op je af, half man en half wolf": [{ op: "struik" }, { schok: 2, geluid: "grom" }, { ding: "ogen", o: { kleur: "#ff5a3a" }, z: -4 }],
  "Ulfhednar kijkt naar zijn wonden": [{ licht: 0.55, tint: [1.2, 0.7, 0.7] }, { schok: 2 }],
  "Hij rent lachend het bos in": [{ ding: "struik", x: 190, z: -1.2, geluid: "ritsel" }],
  "Achter hem buigen de bomen terug": [{ ding: "boom", x: 130, z: -2.4 }, { ding: "boom", id: "boom3", x: 230, z: -2.6 }, { weer: "blad", duur: 4000 }],
  "Het water breekt op haar benen": [{ ding: "vloed", o: { hoog: 0.22 }, staat: true, ms: 1200 }, { weer: "spetters", duur: 2500 }],
  "Hij schuift je een beker toe": [{ ding: "tafel", bij: "b", x: -70, z: -0.4, staat: true, stil: true }],
  "Dan opent de muur een oog": [{ ding: "oog", x: 20, z: -3.6, staat: true, ms: 2600, geluid: "grom", toon: 0.6 }, { kijk: [0, 6], ms: 6000 }, { licht: 0.66, tint: [1, 0.92, 0.85] }],
  "De draak die knaagt aan de wortels": [{ op: "grond", o: { kleur: "#4a5a48", rand: "#2a3428", maat: 1.6 } }, { kijk: [-36, 5], ms: 7000 }],
  "doen allemaal één stap achteruit": [{ ...LEGER, staat: true, ms: 1600, geluid: "blok" }, { kijk: [0, 14], ms: 5000 }],
  "De draak legt zijn kop neer": [{ schok: 2, geluid: "ko" }, { ding: "rook", o: { wolk: true, kleur: "#8a8492", licht: "#b0a8b8" }, bij: "b", z: 0.4, ms: 2000, weg: true }, { schok: 2, wacht: 1600 }],
  "Boven in de toren brandt licht": [{ licht: 0.6 }, { ding: "lampjes", o: { n: 5, breed: 3 }, x: 40, z: -2.4, staat: true, stil: true }],
  "ligt nog een plankje met runen": [{ ding: "runen", x: 10, z: -1.2, ms: 3000 }],
  "Aan de oever staan vrouwen met witte schilden": [{ ding: "menigte", id: "schildmaagden", o: { soort: "stam", n: 8, breed: 6, wit: true }, z: -2.6, stil: true }],
  "Een uil vliegt op": [{ ding: "vogel", o: { soort: "uil" }, ms: 3500 }], "In het bos trommelt iemand": [{ schok: true }, { ding: "boom", x: 150, ms: 2000, geluid: "ko" }],
  "Je mannen slaan op hun schilden": [{ ding: "menigte", id: "mannen", o: { n: 5, breed: 3.4, doet: "slaat" }, x: -110, z: -3, ms: 2500, geluid: "blok" }],
  "Runen op een boom lichten even op": [{ ding: "runen", x: 120, ms: 2200 }], "Een wolf huilt": [{ ding: "ogen", o: { n: 2 }, x: 100, z: -4, ms: 2500 }],
};
