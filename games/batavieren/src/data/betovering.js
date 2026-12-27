// De magiewinkels: wie er spreuken op je spullen legt, en wat het kost. Bij Moeder Wiske (de Venen) en Oude Gunna (het
// Hoogland). Op een ding past één gekochte spreuk; een nieuwe komt in de plaats van de vorige. Spreuken die al op je
// spullen zaten (uit een kist of van een missie) blijven gewoon zitten. Puur: de server rekent ermee (spel/betoveren.js).
//
//   MAGIE[gebied] = { open(save), spreuken: [{ id: mod (spel/mods.js), kracht?, op: slots, prijs, icoon, kort, tekst, gratis? }] }
//     gratis   de eerste keer kost hij niets
export const MAGIE = {
  venen: {
    open: (save) => (save.voortgang?.venen ?? 0) >= 5,
    spreuken: [
      { id: "gif", kracht: 2, op: ["wapen"], prijs: 420, icoon: "druppel", kort: "Gif", gratis: true, tekst: "Sap van Moerwortel zelf. Niet likken. Er is altijd iemand die likt." },
      { id: "scherp", kracht: 2, op: ["wapen"], prijs: 520, icoon: "zwaard", kort: "Scherp", tekst: "Ze fluistert tegen het blad tot het zich schaamt. Daarna snijdt het beter." },
      { id: "taai", kracht: 6, op: ["helm", "pantser", "armen", "benen", "schild", "mantel"], prijs: 380, icoon: "hart", kort: "Taai", tekst: "Een smeersel van veen en gans. Het beschermt je. Het ruikt ook naar veen en gans." },
      { id: "vlug", kracht: 1, op: ["schoenen", "benen", "sieraad"], prijs: 460, icoon: "ren", kort: "Vlug", tekst: "Ze bindt er een haar van een haas aan. De haas vindt het best." },
      { id: "bezeten", kracht: 4, op: ["helm", "pantser", "mantel", "sieraad"], prijs: 440, icoon: "ster", kort: "Tover", tekst: "Ze ademt erop en zegt een woord dat je meteen vergeet. Je spreuken niet." },
    ],
  },
  hoogland: {
    open: (save) => (save.voortgang?.hoogland ?? 0) >= 2,
    spreuken: [
      { id: "vurig", op: ["wapen"], prijs: 1300, icoon: "vuur", kort: "Vuur", tekst: "Bergvuur, in een rune gevangen. Je wapen gloeit. Leg het niet in het hooi." },
      { id: "dorst", op: ["wapen"], prijs: 1500, icoon: "fles", kort: "Dorst", tekst: "Een oude rune, met een kleine tand erin. Wat je slaat, geeft jou kracht." },
      { id: "doornen", op: ["pantser", "schild"], prijs: 1400, icoon: "ster", kort: "Doorn", tekst: "Wie je aanraakt, heeft daar spijt van. Dat geldt ook voor knuffels." },
      { id: "gehard", kracht: 4, op: ["helm", "pantser", "armen", "benen"], prijs: 1100, icoon: "schild", kort: "Hard", tekst: "Gunna laat het een nacht in de sneeuw liggen. Meer wil ze er niet over zeggen." },
      { id: "ontzag", kracht: 3, op: ["helm", "mantel", "sieraad", "schild"], prijs: 1200, icoon: "blij", kort: "Ontzag", tekst: "Mensen gaan rechtop staan als je binnenkomt. Honden ook." },
      { id: "bezeten", kracht: 8, op: ["helm", "pantser", "mantel", "sieraad"], prijs: 1400, icoon: "ster", kort: "Tover", tekst: "Een rune die alleen in het donker te lezen is. Je spreuken kennen hem al." },
    ],
  },
};
export const spreukIn = (gebied, id) => (Object.hasOwn(MAGIE, gebied) ? MAGIE[gebied].spreuken.find((s) => s.id === id) : null) ?? null;
