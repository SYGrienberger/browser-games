// Het woud (data/verhaal.js). Vorm: index.js.
const RITSEL = { ding: "struik", geluid: "ritsel", ms: 1600 };
export const WOUD = {
  "Je krabbelt overeind": [{ weer: "blad", duur: 3500 }],
  "stapt een kale man tevoorschijn": [{ op: "struik" }],
  "In de struiken liggen zijn eigen lompen": [{ ding: "struik", id: "lompenstruik", x: 170, z: -1.5, staat: true, geluid: "ritsel" }, { ding: "stapel", o: { wat: "lompen", n: 5 }, x: 150, z: -0.7 }],
  "fluisteren ze één naam": [{ licht: 0.6, tint: [0.8, 0.9, 1.15] }, { ding: "ogen", x: 60, z: -4, geluid: "ritsel" }],
  "Alles wordt zwart": [{ licht: 0.04, ms: 1000 }],
  // terwijl je vecht ritselt er iemand (de ronselaar)
  "Ergens in de struiken ritselt": [RITSEL],
  "Hoorde je daar iemand fluiten": [{ ...RITSEL, x: -190 }],
  "Er kijkt iemand mee": [{ ...RITSEL, id: "kijkstruik", o: { ogen: true }, x: 140, ms: 3000 }],
  "Een tak kraakt": [{ ...RITSEL, x: 200 }, { schok: true }],

  "Er zit een haas in": [{ ding: "strik", bij: "b", x: -78, z: -0.8, staat: true, stil: true }, { ding: "haas", bij: "b", x: -78, z: -0.55, staat: true, ms: 1200 }, { ding: "boom", x: 210, z: -3.4, staat: true, stil: true }],
  "Het is maar een haas": [{ ding: "haas", o: { weg: true, kant: 1 }, id: "vlucht", x: 60, z: -0.8, ms: 1700, geluid: "ritsel" }],
  "zit een Romein te eten bij een vuurtje": [{ ding: "kampvuur", o: { pan: true }, bij: "b", x: -86, z: -0.9, staat: true, geluid: "vlam", vol: 0.3 }],
  "ligt het hol van de struikrovers": [{ licht: 0.62, tint: [0.85, 0.92, 1.1] }, { ding: "fakkel", x: -150, z: -2.6, staat: true }, { ding: "fakkel", id: "fakkel2", x: 200, z: -2.6, staat: true }, { ding: "ogen", o: { n: 4 }, x: 20, z: -4.2 }],
  "Daar zit hij. Gerulf Wolfshoofd": [{ licht: 0.9 }, { op: "lag" }, { kijk: [-24, 7] }],
  "Gerulf huilt als een wolf": [{ licht: 0.5, tint: [1.2, 0.7, 0.7] }, { schok: 2 }, { ding: "ogen", o: { n: 5, kleur: "#ff5a3a" }, x: 0, z: -4 }],
  "Zijn bijl valt in het mos": [{ ding: "valt", o: { wat: "bijl" }, bij: "b", x: -40, z: 0.35, ms: 700, geluid: "blok" }],
  "Het woud is stil": [{ licht: 0.8 }, { weer: "blad", duur: 5000 }],
  "applaus vanachter een eik": [{ ding: "boom", x: 230, z: -1.4, geluid: "juich", vol: 0.25 }],
  "Hij was het die ritselde in de struiken": [{ ding: "struik", id: "wiedan", x: 120, z: -2.4, geluid: "ritsel" }],
};
