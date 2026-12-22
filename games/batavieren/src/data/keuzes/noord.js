// De keuzes van de Venen, het dorp en de kust (gebied 4, 5 en 6). De velden: data/keuzes.js.
// stem: wie de regels tussen aanhalingstekens zegt (data/mensen.js), voor het inspreken.
export const KEUZES_4_6 = {
  pullo: {
    gebied: "venen", n: 1, stem: "Dex", vraag: "Wat doe je met Gnaeus Pullo?",
    terug: "Je denkt terug aan Gnaeus Pullo in het veen, elf dagen verdwaald en te moe om te staan.",
    opties: {
      laten: { tekst: "Laat hem liggen", schuif: -10, blijft: true, na: ["\"Ga maar. Ik hoor de lichten al. Ze zingen vandaag mooi.\"", "Je loopt door. Het pad is smal, en je eigen last is zwaar genoeg."] },
      dragen: { tekst: "Draag hem terug", schuif: 10, na: ["\"Een Bataaf draagt een Romein. Dat gelooft niemand. Ik vertel het aan iedereen.\"", "Hij is lichter dan je dacht. Hij praat de hele weg tegen je oor."] },
    },
  },
  brinno: {
    gebied: "venen", n: 2, stem: "Remko", vraag: "Je makkers komen eraan. Wat doe je met de man met het litteken?",
    terug: "Je denkt terug aan de man in de mist, met het litteken op zijn wang. Je makkers waren vlakbij.",
    opties: {
      laten: { tekst: "Laat hem gaan", schuif: -15, na: ["\"Je laat me lopen. Een Romein doet dat niet. Wie ben jij?\""] },
      roepen: { tekst: "Roep je makkers", schuif: 15, na: ["\"Dus toch een Romein. Jammer. Ik had bijna je naam.\"", "Hij springt de mist in. Drie speren vliegen hem na, en raken water."] },
    },
  },
  bevel: {
    gebied: "dorp", n: 1, stem: "Peter", vraag: "Wat doe je met het bevel?",
    terug: "Je denkt terug aan het brandende dorp. Jouw dorp. Er zaten nog mensen in de huizen, en jij had een bevel.",
    opties: {
      ontsnappen: { tekst: "Laat ze stiekem ontsnappen", schuif: -15, blijft: true, na: ["\"Achter de schuur zit een gat in het hek. Jij maakte dat gat zelf, toen je zes was.\"", "Je klopt op deuren. Je fluistert. Een voor een verdwijnen ze in de rook."] },
      uitvoeren: { tekst: "Voer het bevel uit", schuif: 15, blijft: true, na: ["\"Je vader smeedde hier dertig jaar. En jij brengt het vuur.\"", "Je loopt van deur tot deur. Je kijkt niet naar gezichten. Je kent ze toch."] },
    },
  },
  adalbert: {
    gebied: "dorp", n: 2, stem: "Wouter", als: { bevel: "uitvoeren" }, vraag: "De tribuun wijst naar Adalbert. Wat doe je?",
    terug: "Je denkt terug aan Adalbert, de jongen met de hooivork. De tribuun wees naar hem, en iedereen keek naar jou.",
    opties: {
      weigeren: { tekst: "Weiger het bevel", schuif: -15, na: ["\"Echt? Dan ren ik. Ik ren nu. Dank je. Ik ren!\""] },
      gehoorzamen: { tekst: "Gehoorzaam", schuif: 15, blijft: true, na: ["Je doet het snel. Dat is het enige wat je voor hem kunt doen.", "De hooivork valt. Het is het hardste geluid van de dag."] },
    },
  },
  buit: {
    gebied: "kust", n: 3, stem: "Ridge", vraag: "Het ruim van Okke ligt vol. Wat doe je met de buit?",
    terug: "Je denkt terug aan het ruim van Okke Zoutbaard. Zilver, graan en barnsteen, en jouw mannen die ernaar keken.",
    opties: {
      delen: { tekst: "Deel hem met je mannen", schuif: -10, goud: 200, blijft: true, na: ["\"Eerlijk delen? Jongen, aan jou is een goede zeerover verloren gegaan.\"", "Je mannen juichen. Iemand draagt een emmer barnsteen op zijn hoofd."] },
      afdragen: { tekst: "Draag hem af aan Rome", schuif: 10, blijft: true, na: ["\"Alles terug naar de keizer? Die man heeft al een zee.\"", "Alles gaat in kisten met een stempel erop. Je mannen kijken het schip lang na."] },
    },
  },
};
