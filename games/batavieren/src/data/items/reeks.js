// Een hele reeks spullen voor één gebied: 27 stuks (4 soorten wapens, helm, borst, armen, benen en
// schild, elk in drie varianten: A gebalanceerd, B zwaar, C specialist). In data/items.js:
//
//   ...reeks({ gebied: "castellum", T: 3, prijs: 260, eis: 5 })
//
//   T      de tier van het gebied (1, 2, 3 …): bepaalt de getallen, met het balansmodel (spel/balans.js)
//   sterk  reken met een andere tier dan T (het brons van Noviomagus is met de hand sterker gemaakt dan het model)
//   stof   hoe het eruitziet (data/stoffen.js), op de modellen die er al zijn; standaard die van de trap (data/spullen.js)
//   prijs  de middelste prijs; varianten en soorten zitten daar omheen
//   eis    zoveel punten in aanval, verdediging of pantserdracht
//   slag   { "zwaard-B": 1.15 } zoveel harder slaat dat wapen dan het model zegt
//   anders { "zwaard-B": { naam, tekst, look, … } } wat je voor één stuk zelf wilt zeggen
//          (wapen: { door } verandert alleen dat getal)
//
// Alleen variant A is te koop; B en C zitten in de kisten van het gebied.
//
// De namen komen uit data/spullen.js (een rij per gebied). De getallen zijn een beginpunt: daarna
// `npm run balans`, zoals bij elk item. De afstandswapens (SPULLEN.afstand) staan in items/afstand.js, al voor
// alle gebieden.
import { SPULLEN, TRAP } from "../spullen.js";
import { wapenVan, pantserVan, schildVan } from "../../spel/balans.js";

const r2 = (x) => Math.round(x * 100) / 100;
const PRIK = { prik: "doorboor" };                 // het model zegt prik, het gevecht doorboor
const delen = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [PRIK[k] ?? k, r2(v)]));
const HOUDT = 0.6;                                 // stevigheid: de schaal van het spel ten opzichte van het model
export const LOOK = {
  speer: { A: "hasta", B: "ever", C: "pilum" }, zwaard: { A: "gladius", B: "spatha", C: "seax" }, knots: { A: "knots", B: "hamer", C: "vleugel" }, bijl: { A: "bijl", B: "bijl", C: "bijl" },
  helm: { A: "brons", B: "galea", C: "kap" }, borst: { A: "schubben", B: "lorica", C: "wambuis" }, armen: { A: "armstukken", B: "manica", C: "armstukken" }, benen: { A: "beenkappen", B: "ocreae", C: "beenkappen" },
  schild: { A: "rond", B: "scutum", C: "parma" },
};
// soort → [slot, tab, prijsfactor, stat van de eis]
const SOORT = {
  speer: ["wapen", "speer", 1, "aanval"], zwaard: ["wapen", "zwaard", 1, "aanval"], knots: ["wapen", "knots", 1, "aanval"], bijl: ["wapen", "knots", 1, "aanval"],
  helm: ["helm", "helm", 0.7, "pantserdracht"], borst: ["pantser", "pantser", 1.2, "pantserdracht"], armen: ["armen", "leden", 0.5, "pantserdracht"], benen: ["benen", "leden", 0.5, "pantserdracht"], schild: ["schild", "schild", 0.7, "verdediging"],
};
const PRIJS = { A: 1, B: 1.15, C: 0.95 };
const DEKT = { helm: { hoofd: 0.85 }, borst: { romp: 0.95, armen: 0.3 }, armen: { armen: 0.75 }, benen: { benen: 0.65 } };
const SCHILD_WEG = { knots: 0.35, bijl: 0.3, speer: 0.05, zwaard: 0 };       // zoveel van een schild telt niet

export function wapenWaarden(cat, v, T, naam) {
  const W = wapenVan(cat, v, T);
  return { naam, cat, schade: [Math.round(W.schade * 0.78), Math.round(W.schade * 1.22)], bereik: W.bereik, soort: cat === "knots" || cat === "bijl" ? "slag" : "steek",
    delen: delen(W.delen), door: W.door, breek: W.breek, schild: SCHILD_WEG[cat], krit: W.krit, verdoof: W.verdoof };
}
export function pantserWaarden(plek, v, T, naam) {
  const P = pantserVan(plek, v, T);
  return { naam, plek: plek === "borst" ? "pantser" : plek, dekt: { ...DEKT[plek] }, weer: { ...delen(P.b), vuur: v === "C" ? 0.15 : 0.05 }, houdt: Math.round(P.S * HOUDT) };
}

export function reeks({ gebied, T, sterk = T, stof = TRAP[T - 1]?.stof, prijs, eis = 0, anders = {}, slag = {} }) {
  const uit = [];
  for (const [soort, [slot, tab, maal, stat]] of Object.entries(SOORT)) {
    const namen = SPULLEN[soort][T - 1];
    if (!namen) throw new Error(`data/spullen.js: ${soort} heeft geen namen voor tier ${T}`);
    ["A", "B", "C"].forEach((v, i) => {
      const naam = namen[i], it = { id: `${gebied}-${soort}-${v.toLowerCase()}`, slot, tab, winkel: "smid", waar: [gebied], naam, prijs: Math.round((prijs * maal * PRIJS[v]) / 5) * 5, look: { id: LOOK[soort][v], ...(stof ? { stof } : {}) } };
      if (eis) it.eis = { [stat]: eis };
      if (v !== "A") it.buit = true;               // de smid verkoopt alleen de gewone; zwaar en licht vind je in kisten
      if (slot === "wapen") {
        const W = it.wapen = wapenWaarden(soort, v, sterk, naam), maal = slag[`${soort}-${v}`] ?? 1;
        W.schade = W.schade.map((x) => Math.round(x * maal));
      }
      else if (slot === "schild") { it.blok = r2(1 - schildVan(v, sterk).blok); it.kleur = "schild"; }
      else { it.pantser = pantserWaarden(soort, v, sterk, naam); if (v === "B") it.zwaar = true; }
      const { wapen, ...eigen } = anders[`${soort}-${v}`] ?? {};
      if (wapen) Object.assign(it.wapen, wapen);
      uit.push({ ...it, ...eigen });
    });
  }
  return uit;
}
