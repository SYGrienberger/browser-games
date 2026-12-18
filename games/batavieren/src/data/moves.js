// Movesets: groepjes moves (vaardigheden die je leert, niet van je wapen) met een eigen stijl.
// Geen klassen: je kunt moves uit verschillende sets combineren. Wel loont het om bij een set te
// passen: zolang je een move uit een set gekozen hebt, gelden de aanpassingen van die set (met
// voorwaarden, spel/kenmerken.js). De monnik vecht het best licht gekleed en met blote handen.
//
//   MOVESETS[id] = { naam, icoon, uitleg, moves: [vaardigheid-ids], aanpassingen: [...] }
//   de moves zelf staan in VAARDIGHEDEN (spel/vaardigheden.js), met set: id
//
// Moves leer je via leer(save, id) (spel/moves.js), bv. als beloning van een missie of een
// verhaal (verwerk in de regels, dan doet de server het ook). Op dit moment geeft nog niets in
// het spel een move: de verhaallijn die ze geeft, komt later.
export const MOVESETS = {
  monnik: {
    naam: "De open hand", icoon: "vuist",
    uitleg: "Vechtkunst van de stille broeders: snelle stoten, trappen en ademhaling. Beter met behendigheid, licht gekleed en met blote handen.",
    moves: ["handpalm", "wervelschop", "drukpunt", "vuistenregen", "ijzerenadem"],
    aanpassingen: [
      { kenmerk: "martiaal", schade: 1.15, als: "lichtGekleed" },
      { kenmerk: "martiaal", kans: 0.06, als: "zonderWapen" },
      { kenmerk: "aanval", schade: 1.35, als: "zonderWapen" },
      { kenmerk: "schop", schade: 1.25 },
      { kenmerk: "martiaal", kost: 1.3, als: "zwaarGepantserd" },
    ],
  },
};

// Zoveel moves neem je mee een gevecht in (naast wat je wapen kan).
export const MAX_GEKOZEN = 3;
