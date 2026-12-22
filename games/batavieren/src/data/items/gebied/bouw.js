// Alles wat er in één gebied te koop is, vanaf gebied 4: de reeks van de smid (27 stuks) en vijf dingen van de
// kleermaakster. Een gebied is dan alleen nog tekst en een paar uitzonderingen (data/items/gebied/<id>.js):
//   spullen("venen", 4, { smid: { speer: [A, B, C], … }, anders: { "zwaard-C": { look } }, kleren: [boven, onder, schoenen, mantel, sieraad] })
//   kleren: [id, naam, look, tekst, { bonus?, aanpassingen?, slot? }]
// Prijs en eis volgen het gebied (TRAPPEN); de bonussen van kleren groeien mee, een kleren-bonus hier komt erbij.
import { reeks } from "../reeks.js";

export const TRAPPEN = { 4: { prijs: 380, eis: 6 }, 5: { prijs: 550, eis: 7 }, 6: { prijs: 790, eis: 8 }, 7: { prijs: 1150, eis: 9 }, 8: { prijs: 1650, eis: 10 }, 9: { prijs: 2400, eis: 11 }, 10: { prijs: 3500, eis: 12 } };
const LETTER = ["A", "B", "C"];
// slot → [prijs ten opzichte van de smid, te verven als, bonus in gebied T]
const KLEREN = {
  boven: [0.3, "boven", (T) => ({ sta: T })], onder: [0.3, "onder", (T) => ({ sta: T - 1, beh: 1 })], schoenen: [0.42, null, (T) => ({ sta: 6 + T })],
  mantel: [0.6, "mantel", (T) => ({ hp: 2 * T, charisma: 1 })], sieraad: [0.7, null, (T) => ({ hp: T, charisma: 3 })],
};
// wat een stuk van de smid er nog bij geeft (in gebied T): dezelfde stukken als het ijzer van Castellum, en het groeit mee
const hp = (n, rest = {}) => (T) => ({ hp: n + 3 * (T - 3), ...rest });
const SMID = { "zwaard-A": () => ({ beh: 1 }), "helm-A": hp(9), "helm-B": hp(11, { charisma: 1 }), "helm-C": hp(9), "borst-A": hp(9), "borst-B": hp(11), "borst-C": hp(9, { sta: 4 }), "schild-A": hp(15), "schild-B": hp(12), "schild-C": hp(9, { beh: 1 }) };
// het model rekent zwaarden en kleine bijlen te licht voor het echte gevecht: die slaan zoveel harder
const SLAG = { "zwaard-A": 1.07, "zwaard-B": 1.19, "zwaard-C": 1.09, "knots-B": 0.97, "bijl-A": 1.07, "bijl-C": 1.17 };
const rond = (x) => Math.round(x / 5) * 5;
const tel = (a, b = {}) => { const uit = { ...a }; for (const [k, v] of Object.entries(b)) uit[k] = (uit[k] ?? 0) + v; return uit; };

export function spullen(gebied, T, { smid, anders = {}, kleren }) {
  const { prijs, eis } = TRAPPEN[T], per = {};
  for (const [soort, teksten] of Object.entries(smid)) teksten.forEach((tekst, i) => { const k = `${soort}-${LETTER[i]}`; per[k] = { tekst, ...(SMID[k] ? { bonus: SMID[k](T) } : {}), ...anders[k] }; });
  return [
    ...reeks({ gebied, T, sterk: T + 1, prijs, eis, slag: SLAG, anders: per }),
    ...["boven", "onder", "schoenen", "mantel", "sieraad"].map((slot, i) => {
      const [id, naam, look, tekst, { bonus, aanpassingen } = {}] = kleren[i], [maal, verf, basis] = KLEREN[slot];
      return { id, slot, winkel: "kleermaker", waar: [gebied], naam, prijs: rond(prijs * maal), look: typeof look === "string" ? { id: look } : look, ...(verf && look !== "vel" ? { kleur: verf } : {}), bonus: tel(basis(T), bonus), tekst, ...(aanpassingen ? { aanpassingen } : {}) };
    }),
  ];
}
