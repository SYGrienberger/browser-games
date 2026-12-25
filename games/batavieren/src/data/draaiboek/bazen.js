// De grote bazen: hoe ze opkomen en wat er verandert als ze kwaad worden (data/monsters.js, monsters/raidbazen.js). Vorm: index.js.
const LAAG = { kijk: [-36, 4], ms: 7000 };
export const BAZEN = {
  "Uit de rook stapt iets": [{ op: "rook" }, { ding: "rook", x: 120, z: -2.6, staat: true, stil: true }, LAAG],
  "Schubben als schilden": [{ weer: "vonken", duur: 5000, geluid: "vlam" }],
  "Smeul spreidt zijn vleugels": [{ schok: 2 }, { weer: "vonken", duur: 3500, geluid: "vlam" }],
  "spuwt de draak alles wat hij heeft": [{ schok: 2 }, { ding: "brand", id: "drakenvuur", x: 0, z: -2.8, geluid: "vlam" }, { licht: 0.75, tint: [1.25, 0.85, 0.65] }],
  "De poel borrelt. Dan komt de grond omhoog": [{ ding: "poel", o: { breed: 2 }, bij: "b", z: 0, staat: true, ms: 4000 }, { op: "grond" }, LAAG],
  "trekt een halve boom uit de grond": [{ ding: "boom", bij: "b", x: 70, z: -1.7 }, { schok: 2, geluid: "ko" }, { ding: "boomstam", bij: "b", x: 0, z: -1.6, ms: 1200 }],
  "Het zand trilt. Iets heel groots heeft honger": [{ schok: 2 }, { op: "zand" }, LAAG],
  "Het water stijgt tot je knieën": [{ ding: "vloed", ms: 4000, geluid: "zoef" }, { weer: "spetters", duur: 3000 }],
  "Tussen de wortels gaat een oog open": [{ licht: 0.6 }, { ding: "oog", x: 30, z: -3.6, staat: true, ms: 2600, geluid: "grom", toon: 0.6 }, { op: "grond", wacht: 1400 }, LAAG],
  "Nidhögg stijgt op": [{ schok: 2 }, { nevel: 0.45, kleur: "#2a2430" }, { weer: "blad", duur: 4000 }],
  "De draak haalt adem": [{ licht: 0.35, tint: [1.25, 0.75, 0.6] }, { ding: "schalen", o: { uit: true, n: 5 }, z: -3.2, ms: 2500, geluid: "zoef" }],
  "Het beeld in de tempel haalt adem": [{ op: "rook" }, { ding: "schalen", o: { aan: true, n: 4 }, z: -3.2, staat: true, ms: 1800, geluid: "vlam" }, LAAG],
  "Het wordt dag, midden in de nacht": [{ licht: 1.35, tint: [1.12, 1.05, 0.85] }, { schok: 2 }, { ding: "lichtbaan", x: 60, z: -2 }],
};
