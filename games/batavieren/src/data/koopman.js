// De kistenkoopman: in elk kamp dezelfde man, met dichte kisten vol spullen van dat gebied. Je weet nooit precies wat erin
// zit. Een legende zit er nooit in: die verdien je met vechten. Rekenen en loten: spel/koopman.js.
//
//   WAREN[id] = { naam, tekst, kleuren, slots, prijs, perDag, kans }
//     slots    welke soorten spullen erin kunnen zitten (weggelaten: alles)
//     prijs    zoveel keer wat een ding uit dat gebied gemiddeld kost
//     perDag   zoveel verkoopt hij er per dag; waren met dezelfde `pot` tellen samen
//     kans     gewicht per zeldzaamheid (samen 100), zoals in data/kisten.js
export const KOOPMAN = {
  naam: "Felix Zonderbodem", titel: "Weet ook niet wat erin zit",
  look: {
    ch: { huid: 2, lengte: 0, buik: 3, schouders: 1 }, haar: { id: "kort", kleur: "#2e2620" }, baard: { id: "lang" },
    boven: { id: "tuniek", kleur: "#7a2f5a", trim: "#e8b830" }, onder: { id: "broek", kleur: "#4a3a2a" }, schoenen: { id: "laarzen" }, sieraad: { id: "armbanden" },
  },
  welkom: "Alles eerlijk gevonden. Vraag alleen niet wie het kwijt was.",
  open: "Oei. Die had ik zelf moeten houden.",
  op: "Leeg voor vandaag. Morgen vind ik weer wat.",
};
const GEWONE_KANS = { goed: 62, zeldzaam: 30, episch: 8 };
export const PER_DAG = { gewoon: 3, duur: 1 };
export const WAREN = {
  wapenkist: { naam: "Wapenkist", tekst: "Een wapen, een boog of een schild.", pot: "gewoon", prijs: 1.2, slots: ["wapen", "afstand", "schild"], kans: GEWONE_KANS, kleuren: { B: "#7a4a2a", b: "#4a2c18", Y: "#c8d0dc" } },
  pantserkist: { naam: "Pantserkist", tekst: "Een helm, borststuk of stukken voor je armen en benen.", pot: "gewoon", prijs: 1.2, slots: ["pantser", "helm", "armen", "benen"], kans: GEWONE_KANS, kleuren: { B: "#6a7280", b: "#3e4450", Y: "#e8b830" } },
  kledingkist: { naam: "Kledingkist", tekst: "Kleren, schoenen, een mantel of een sieraad.", pot: "gewoon", prijs: 1.2, slots: ["boven", "onder", "schoenen", "mantel", "sieraad"], kans: GEWONE_KANS, kleuren: { B: "#7a2f5a", b: "#4a1a36", Y: "#ffe08a" } },
  pronkkist: { naam: "Pronkkist", tekst: "Kan alles zijn, en vaak iets bijzonders.", pot: "duur", prijs: 3, kans: { goed: 25, zeldzaam: 45, episch: 30 }, kleuren: { B: "#d9a441", b: "#8a5f1e", Y: "#fff4c8" } },
};
