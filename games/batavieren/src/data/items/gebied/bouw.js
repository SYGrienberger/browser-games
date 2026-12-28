// Alles wat er in één gebied is, vanaf gebied 4: de reeks van de smid (27 stuks, waarvan 9 te koop en de rest in kisten) en vijf dingen van de
// kleermaakster. Een gebied is dan alleen nog tekst en een paar uitzonderingen (data/items/gebied/<id>.js):
//   spullen("venen", 4, { smid: { speer: [A, B, C], … }, anders: { "zwaard-C": { look } }, kleren: [boven, onder, schoenen, mantel, sieraad] })
//   kleren: [id, naam, look, tekst, { bonus?, aanpassingen?, slot? }]
// Prijs en eis volgen het gebied (TRAPPEN in trappen.js); de bonussen van kleren groeien mee, een kleren-bonus hier komt erbij.
import { reeks } from "../reeks.js";
import { TRAPPEN } from "./trappen.js";

const LETTER = ["A", "B", "C"];
// slot → [prijs ten opzichte van de smid, te verven als, bonus in gebied T]
const KLEREN = {
  boven: [0.3, "boven", (T) => ({ sta: T })], onder: [0.3, "onder", (T) => ({ sta: T - 1, beh: 1 })], schoenen: [0.42, null, (T) => ({ sta: 6 + T })],
  mantel: [0.6, "mantel", (T) => ({ hp: 2 * T, charisma: 1 })], sieraad: [0.7, null, (T) => ({ hp: T, charisma: 3 })],
};
// wat een stuk van de smid er nog bij geeft (in gebied T, vanaf Castellum): vooral leven, en elk gebied een kwart meer dan het
// vorige. Zo is nieuw pantser ook in je leven te zien. deel: hoeveel van het borststuk.
export const pantserLeven = (T, deel = 1) => Math.round(11 * 1.25 ** (T - 3) * deel);
const hp = (deel, rest = {}) => (T) => ({ hp: pantserLeven(T, deel), ...rest });
const SMID = {
  "helm-A": hp(0.75), "helm-B": hp(0.85, { charisma: 1 }), "helm-C": hp(0.75), "borst-A": hp(1), "borst-B": hp(1.15), "borst-C": hp(1, { sta: 4 }), "schild-A": hp(1), "schild-B": hp(0.9), "schild-C": hp(0.8, { beh: 1 }),
  "armen-A": hp(0.4), "armen-B": hp(0.5), "armen-C": hp(0.4), "benen-A": hp(0.4), "benen-B": hp(0.5), "benen-C": hp(0.4),
};
// het model rekent zwaarden en kleine bijlen te licht voor het echte gevecht: die slaan zoveel harder
export const SLAG = { "zwaard-A": 1.16, "zwaard-B": 1.19, "zwaard-C": 1.09, "knots-B": 0.97, "bijl-A": 1.07, "bijl-C": 1.17 };
export const bonusVan = (soort, T) => SMID[soort]?.(T) ?? {};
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
