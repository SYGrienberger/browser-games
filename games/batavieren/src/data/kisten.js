// Kisten: buit waarvan je vooraf niet weet wat erin zit. Je krijgt er een als beloning (beloning.kist van
// een missie, of geefKist(save, id) in een verwerk-functie) en maakt hem open met de handeling "open".
// Wat erin zit loot de server, met toeval dat de speler niet kent (spel/buit.js).
//
//   naam
//   kans    hoeveel gewicht elke zeldzaamheid heeft (ZELDZAAM in spel/inventaris.js); samen hoeft geen 100
//   uit     (it) => bool: uit welke items (ITEMS) een gewone vondst komt
//   vast    [{ basis, kans, mods? }] losse stukken met een eigen kleine kans (0..1), vóór de rest geloot:
//           de echt zeldzame dingen. mods: precies deze; weggelaten: geloot zoals bij de rest.
// Een nieuwe kist = een regel hier. Kansen nakijken: scripts/inhoud.js drukt ze af met --kisten.
export const KISTEN = {
  // nog nergens te krijgen: het voorbeeld waar scripts/check.js het loten mee test
  legioenskist: {
    naam: "Legioenskist",
    kans: { gewoon: 60, goed: 29, zeldzaam: 9.5, legendarisch: 1.5 },
    uit: (it) => it.winkel === "smid" && it.waar.includes("noviomagus"),
    vast: [{ basis: "drakentand", kans: 0.002, mods: [{ id: "drakenvuur" }] }],
  },
};
