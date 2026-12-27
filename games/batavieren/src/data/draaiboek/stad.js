// Noviomagus en Castellum (data/verhaal.js, verhaal/stad.js, verhaal/castellum.js). Vorm: index.js.
const JUICH = { weer: "juich", duur: 4500, geluid: "juich", vol: 0.5 };
const DEKEN = { ding: "bundel", o: { n: 4 }, x: 55, z: 0.45, staat: true, stil: true };
export const STAD = {
  "langs de Waal. Dan zie je het liggen": [{ weer: "blad", duur: 3000 }],
  "een markt vol Romeinen": [{ ding: "menigte", o: { soort: "dorp", n: 9, doet: "loopt" }, z: -2.6, ms: 9000, weg: true }, { ding: "kar", o: { lading: "potten" }, x: 170, z: -1.9, staat: true, stil: true }],
  "Hier betalen ze in zilver": [{ ding: "stapel", o: { wat: "munten", n: 8 }, x: 0, z: 0.4, ms: 900, geluid: "munten" }],
  "verdwijnt in de drukte": [{ ding: "menigte", id: "drukte", o: { soort: "dorp", n: 10, doet: "loopt" }, z: -1.4, ms: 5000, weg: true }],

  "Je eerste tegenstander staat al in het zand": [JUICH],
  "Zijn knieën trillen": [{ kijk: [-30, 6] }],
  "tien sestertii op mezelf gezet": [{ ding: "stapel", o: { wat: "munten", n: 10 }, bij: "b", x: -44, z: 0.5, ms: 800, geluid: "munten" }],
  "Tien sestertii kwijt": [{ ding: "stapel", o: { wat: "munten", n: 10 }, bij: "b", x: -44, z: 0.5, ms: 800, geluid: "munten" }],
  "vocht in de opstand tegen de Bataven": [{ ding: "standaard", bij: "b", x: 50, z: -1.6, staat: true }],
  "Dan gaan de grote poorten open": [{ op: "poort" }, { kijk: [0, 6], ms: 4500 }, { schok: true }],
  "Het hele publiek scandeert": [JUICH], "Het publiek scandeert zijn naam": [JUICH, { schok: 2 }],
  "staart een man je aan": [{ ding: "menigte", o: { soort: "stam", n: 1 }, x: 40, z: -4.6, stil: true }, { kijk: [0, 9], ms: 5000 }],
  "is zijn plek leeg": [{ ding: "menigte", x: 40, z: -4.6, ms: 100, weg: true }],
  "zo lang als hij is, in het zand": [{ schok: 2, geluid: "ko" }, { ding: "rook", o: { wolk: true, kleur: "#d8b878", licht: "#ecd4a0" }, bij: "b", z: 0.3, ms: 1500, weg: true }],
  "Dan ontploft de arena": [{ weer: "bloemen", duur: 9000, geluid: "juich", vol: 0.9 }, { weer: "juich", duur: 7000 }, { schok: 2 }],
  "stapt een bekende het zand in": [{ ding: "standaard", x: 190, z: -1.8 }],
  "Morgen vertrek je naar Castellum": [{ ding: "wapenrek", x: 20, z: -2.2, stil: true }],

  // Castellum
  "de wallen, de torens en de adelaar": [{ ding: "standaard", x: 60, z: -2.6, staat: true, ms: 2200 }, { ding: "menigte", o: { n: 7 }, x: -30, z: -3.4, staat: true, stil: true }],
  "met het stempel van het kamp": [{ ding: "wapenrek", x: 130, z: -1.9, staat: true, stil: true }],
  "drie mannen en één pan": [{ ding: "kampvuur", o: { pan: true }, x: 120, z: -1.1 }],
  "Buiten telt iemand de zwaarden": [{ ding: "wapenrek", x: 130, z: -1.9, ms: 2600 }],
  "zo breed als een poort": [{ ding: "menigte", id: "oefen", o: { n: 8, doet: "slaat" }, z: -3.6, staat: true, ms: 2500 }],
  "zijn er weer zwaarden verdwenen": [{ ding: "wapenrek", x: 60, z: -2, ms: 1200 }],
  "telt een Bataaf zijn munten": [{ ding: "stapel", o: { wat: "munten", n: 12 }, bij: "b", x: -46, z: 0.4, ms: 900, geluid: "munten" }],
  "wacht op het veld voor de poort": [{ ding: "poort", x: 60, z: -4.4, staat: true, ms: 2600 }],
  "staat in rijen rond het plein": [{ ding: "menigte", o: { n: 17, hoe: "kring" }, staat: true, stil: true, id: "plein" }, { kijk: [-30, 20], ms: 6000 }],
  "Rufus gooit zijn mantel af": [{ ding: "valt", o: { wat: "mantel", kleur: "#8a1e24" }, bij: "b", z: 0.2, ms: 1300, geluid: "zwaai" }],
  "telt de wapenmeester zijn rekken": [{ ding: "wapenrek", x: 110, z: -2, staat: true, ms: 2500 }],
  "ijzer tegen ijzer, achter de tenten": [{ licht: 0.62 }, { weer: "vonken", duur: 900, geluid: "blok" }, DEKEN],
  "met vier zwaarden in een paardendeken": [{ ...DEKEN, staat: false }],
  "komt een lantaarn dichterbij": [{ ding: "lantaarn", o: { naar: 3 }, x: 200, z: -4.4, ms: 6000 }, { kijk: [-26, 11], ms: 5000 }],
  "staat iemand met een bundel onder zijn arm": [{ licht: 0.62 }, { ding: "poort", x: 90, z: -3.6, staat: true, ms: 2600 }],
  "Rufus zakt op één knie": [{ ding: "menigte", id: "plein", o: { n: 17, hoe: "kring" }, stil: true }],
  "Achter hem glimt de adelaar": [{ ding: "standaard", id: "eed", x: 170, z: -1.5, ms: 2600 }, { ding: "menigte", id: "plein", o: { n: 17, hoe: "kring" }, stil: true }],
  "Ik leef en ik sterf voor Rome": [{ geluid: "juich", vol: 0.3 }, { ding: "menigte", id: "eedrij", o: { n: 9, doet: "slaat" }, z: -3, ms: 3000 }],
};
