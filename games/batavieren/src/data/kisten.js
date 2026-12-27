// Kisten: buit waarvan je vooraf niet weet wat erin zit. Je verdient ze met vechten (spel/buit.js: verdienKist,
// en beloning.kist van een missie of raid) en maakt ze open in het scherm Kisten (schermen/kisten.js).
// Wat erin zit loot de server, met toeval dat de speler niet kent (spel/buit.js).
//
//   naam
//   gebied  de kist die je met vechten in dit gebied verdient (één per gebied; weggelaten: alleen als beloning.kist)
//   kleuren hout en beslag in beeld: { B, b, K, Y } zoals in ui/pixel.js (optioneel)
//   kans    hoeveel gewicht elke zeldzaamheid heeft (ZELDZAAM in spel/inventaris.js); samen hoeft geen 100
//   uit     (it) => bool: uit welke items (ITEMS) een gewone vondst komt
//   vast    [{ basis, kans, mods? }] losse stukken met een eigen kleine kans (0..1), vóór de rest geloot:
//           de echt zeldzame dingen. mods: precies deze; weggelaten: die van het item, anders geloot zoals bij de rest.
//   streek  uit welk gebied de epische stukken komen (standaard: gebied)
//   zeker   de zoveelste kist zonder iets episch geeft het altijd (save.pech)
// Episch is altijd een vast stuk van dat gebied (data/items/episch/), eerst wat je nog niet hebt. Legendarisch staat
// nooit in kans: dat zijn alleen de stukken in vast. metVondsten zet er het legendarische stuk van het gebied bij.
// Een nieuwe kist = een regel hier. Kansen nakijken: scripts/inhoud.js drukt ze af met --kisten.

import { maakKisten, metVondsten } from "./kisten/gebieden.js";

// Wat de winkels van een gebied niet hebben (de zware en lichte varianten), en opsmuk waar een betovering op past.
const MET_BETOVERING = ["schoenen", "mantel", "sieraad"];
const uitGebied = (gebied) => (it) => it.waar.includes(gebied) && (it.buit || it.tab === "tover" || MET_BETOVERING.includes(it.slot));

export const KISTEN = metVondsten({
  ...maakKisten(uitGebied),                      // gebied 4 tot en met 10 en de raids (data/kisten/gebieden.js)
  woudkist: {
    naam: "Woudkist", gebied: "woud",
    kans: { gewoon: 53, goed: 27, zeldzaam: 10, episch: 10 },
    uit: uitGebied("woud"),
    vast: [{ basis: "donarhamer", kans: 0.004, mods: [{ id: "donder" }, { id: "woest", kracht: 1 }] }],
  },
  legerkist: {
    naam: "Legerkist", gebied: "castellum", kleuren: { B: "#6a7280", b: "#3e4450", Y: "#c8d0dc" },
    kans: { gewoon: 47, goed: 31, zeldzaam: 12, episch: 10 },
    uit: uitGebied("castellum"),
  },
  legioenskist: {
    naam: "Legioenskist", gebied: "noviomagus", kleuren: { B: "#b8323a", b: "#7a1e24", Y: "#ffe08a" },
    kans: { gewoon: 50, goed: 30, zeldzaam: 10, episch: 10 },
    uit: uitGebied("noviomagus"),
    vast: [
      { basis: "drakentand", kans: 0.002, mods: [{ id: "drakenvuur" }] },
      { basis: "ruitermasker", kans: 0.004, mods: [{ id: "gehard", kracht: 3 }, { id: "taai", kracht: 4 }, { id: "ontzag", kracht: 2 }] },
    ],
  },
});
