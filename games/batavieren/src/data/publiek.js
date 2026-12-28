// Wie er bij een gevecht staat te kijken. Alleen waar in het verhaal ook echt mensen zijn: op een oefenveld, een kade of
// een markt. Diep in het moeras of 's nachts in de mijn kijkt er niemand, en dan juicht er ook niemand.
//
//   wie     hoe ze heten, enkelvoud ("Het kamp juicht"). Dat staat ook boven de meter
//   soort   romein, stam, dorp of geketend (kern/ruimte/stukken/mensen.js)      wit: met witte schilden
//   n, hoe  hoeveel, en in een "kring" om het veld of een "rij" erachter
//   voor    "a" (jij) of "b" (hij): voor wie ze juichen. Leeg: ze juichen voor elke mooie klap
//   stil    ze kijken alleen: geen gejuich, geen confetti
//   plaat   het publiek is geschilderd (de tribunes van een arena)
// Het beeld: schermen/gevecht/publiek.js. scripts/check/publiek.js kijkt of iedereen die hier staat ook bestaat.
import { plaatNaam } from "./rondom.js";

const ARENA = { wie: "Het publiek", plaat: true }, ARENAS = ["arena1", "arena2", "colonia-arena"];
const kamp = (meer) => ({ wie: "Het kamp", soort: "romein", n: 9, ...meer });

// per gebied: de naam van de tegenstander, "vrij" (het vrije gevecht op de kaart) of "missie:<id>"
export const PUBLIEK = {
  castellum: {
    vrij: kamp(), "Servius Bruto": kamp({ voor: "b" }), Wulfric: kamp({ n: 6 }), Decimus: kamp({ voor: "a" }),
    "Optio Rufus Tertius": kamp({ n: 17, hoe: "kring" }),
  },
  noviomagus: { "missie:gokschuld": { wie: "De markt", soort: "dorp", n: 10 } },
  dorp: {
    vrij: { wie: "Het dorp", soort: "dorp", n: 7, voor: "a" }, "Pomponius de Hyena": { wie: "Het dorp", soort: "dorp", n: 6, voor: "a" },
    "Flavius Afer": { wie: "Het dorp", soort: "dorp", n: 8, voor: "a" }, "Septimius Saturninus": { wie: "De eenheid", soort: "romein", n: 11, stil: true },
  },
  kust: {
    vrij: { wie: "De haven", soort: "dorp", n: 9 }, "Sextus Navius": { wie: "De haven", soort: "dorp", n: 9, voor: "a" },
    "Okke Zoutbaard": { wie: "De bemanning", soort: "stam", n: 9, voor: "b" },
  },
  hoogland: {
    vrij: { wie: "De groeve", soort: "dorp", n: 7, voor: "a" }, "Cornelius Vulpes": { wie: "De stam", soort: "geketend", n: 8, stil: true },
    "Adelmar Rotsvast": { wie: "De stam", soort: "stam", n: 15, hoe: "kring", stil: true },
  },
  rijn: {
    vrij: { wie: "De hal", soort: "stam", n: 9 }, "missie:drinkgelag": { wie: "De hal", soort: "stam", n: 7 },
    Sigrun: { wie: "De oever", soort: "stam", n: 8, wit: true, voor: "b" }, "Nidhögg": { wie: "Het leger", soort: "romein", n: 13, voor: "a" },
  },
  colonia: { "Lucius de Deserteur": { wie: "De kade", soort: "dorp", n: 9 }, Spiculus: { wie: "De kade", soort: "dorp", n: 9 } },
  vetera: {
    vrij: { wie: "Het kamp", soort: "stam", n: 10 }, "Adelmar Rotsvast": { wie: "De stam", soort: "stam", n: 11, voor: "b" },
    Sigrun: { wie: "De oever", soort: "stam", n: 8, wit: true, voor: "b" }, Brinno: { wie: "Het leger", soort: "stam", n: 13, stil: true },
  },
};

// Het publiek van dit gevecht, of null. n: zoals bij ga("gevecht", gebied, n); naam: van je tegenstander; bg: de plaat.
export function publiekBij(gebied, n, naam, bg = "") {
  if (n?.modus === "stropop") return null;
  if (ARENAS.includes(plaatNaam(bg))) return ARENA;
  const P = PUBLIEK[gebied] ?? {};
  return (n?.modus === "missie" ? P[`missie:${n.id}`] : n?.modus ? null : P[n === "vrij" ? "vrij" : naam]) ?? null;
}

// Gooit het publiek van dit gevecht geld (data/gebied/beloning.js)? De server kent de platen niet: vandaar de lijst van
// gevechten in een arena. Wie alleen stil toekijkt, gooit niets.
const IN_ARENA = { noviomagus: () => true, colonia: (n) => n === "vrij" || n === 3 };
export const gooitGeld = (gebied, n, naam) => { const P = IN_ARENA[gebied]?.(n) ? ARENA : publiekBij(gebied, n, naam); return !!P && !P.stil; };

const SCHRIK = ["schrikt", "kreunt", "valt stil"];
// Wat er in beeld komt als de meter schuift: de tekst van de motor, met wie er echt staat te kijken. Kijkt er niemand
// (of zijn ze stil), dan blijft over wat er gebeurde: "Raak! Het publiek juicht." wordt "Raak!".
// Krijgt hun eigen held de klap (hoe: stemming), dan schrikken ze.
export function publiekZin(tekst, P, hoe = "juich") {
  if (P && !P.stil && hoe !== "schrik") {
    const klein = P.wie[0].toLowerCase() + P.wie.slice(1);
    return P.plaat ? tekst : tekst.replaceAll("Het publiek", P.wie).replaceAll("het publiek", klein).replace("staat op de banken", "juicht");
  }
  const kaal = tekst.split(/([.!?…]+) /).reduce((l, z, i, a) => (i % 2 ? l : [...l, z + (a[i + 1] ?? "")]), []).filter((z) => !/publiek/i.test(z));
  return [...kaal, ...(P && !P.stil ? [`${P.wie} ${SCHRIK[Math.floor(Math.random() * SCHRIK.length)]}.`] : [])].join(" ");
}

// Hoe het publiek reageert: "juich", "boe" (saai, laf of mis) of "schrik" (hun held krijgt een klap).
export function stemming(e, P) {
  if (e.saai) return "boe";
  return !P.voor || (e.delta >= 0) === (P.voor === "a") ? "juich" : "schrik";
}
