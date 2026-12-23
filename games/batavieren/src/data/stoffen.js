// Stoffen: waar iets van gemaakt is. Eén model (spel/figuur/) krijgt er tientallen uiterlijken door:
//   look: { id: "gladius", stof: "brons" }
// Een stof vervangt de basiskleuren van het model (C in spel/figuur/bouw.js): metal, metalD (donker),
// gold, goldD, wood, woodD, leather, leatherD, fur, furD, red, linen. Wat je weglaat blijft gewoon.
// Een nieuwe stof = een regel hier; naam is voor de speler ("Bronzen …").
const metaal = (naam, licht, donker, rest = {}) => ({ naam, kleuren: { metal: licht, metalD: donker, ...rest } });
export const STOFFEN = {
  hout: metaal("Houten", "#a8835a", "#6e4c2c"),
  been: metaal("Benen", "#d8ccac", "#9a8c6c"),
  steen: metaal("Stenen", "#8d8c86", "#5c5b57", { gold: "#a39c8a", goldD: "#6e6858" }),
  koper: metaal("Koperen", "#d0754a", "#8c4426", { gold: "#d98a58", goldD: "#984c2a" }),
  brons: metaal("Bronzen", "#c99a48", "#80581f"),
  ijzer: metaal("IJzeren", "#b2bcc8", "#76808e"),
  roest: metaal("Roestig", "#a0705a", "#6a4030", { leather: "#5a4636", leatherD: "#3a2c22" }),
  veen: metaal("Veen-", "#8d9a7e", "#56644c", { wood: "#4a3a2c", woodD: "#2e241c", leather: "#4c4a34", leatherD: "#312f20" }),
  staal: metaal("Stalen", "#dfe7ee", "#93a1b0"),
  berg: metaal("Berg-", "#a9b8c8", "#5f7188", { leather: "#6a5a4c", fur: "#c8c4b8", furD: "#8e8a80" }),
  brand: metaal("Geblakerd", "#6a6468", "#383438", { gold: "#e87a3a", goldD: "#a04a1c", wood: "#4a2e20", woodD: "#2c1a12" }),
  zee: metaal("Zee-", "#9cc4c4", "#4f8088", { wood: "#b8a888", woodD: "#82745a" }),
  zilver: metaal("Zilveren", "#f2f4f8", "#b0b8c8", { gold: "#d8dce8", goldD: "#8e96a8" }),
  runen: metaal("Runen-", "#8fb0d8", "#4a5f98", { gold: "#8ae0e8", goldD: "#3f8f9e", wood: "#5a4638" }),
  goud: metaal("Gouden", "#f0c84a", "#b0822a", { gold: "#fff0b0", goldD: "#d0a040" }),
  drakenbot: metaal("Drakenbenen", "#e8dcc0", "#b09a74", { gold: "#c8323c", goldD: "#7a2a24", wood: "#5a2a24", woodD: "#3a1a18" }),
  // de sets (data/items/episch/): één stof per set, zodat je hem van ver herkent
  wolf: metaal("Wolven-", "#8c9099", "#4a4e58", { gold: "#d8dce4", goldD: "#8a909c", wood: "#5a4a3e", woodD: "#362c24", leather: "#565a64", leatherD: "#34373f", fur: "#7c818c", furD: "#4a4e58" }),
  arena: metaal("Arena-", "#e0a04a", "#944a22", { gold: "#e8404a", goldD: "#8c1e28", leather: "#9a2c30", leatherD: "#5e181c" }),
  adelaar: metaal("Adelaars-", "#c4ccd8", "#6a7484", { gold: "#f2c84a", goldD: "#a87a18", leather: "#8a2a2e", leatherD: "#541a1e" }),
  veenlijk: metaal("Veenlijk-", "#6e8a4a", "#36482a", { gold: "#b8ff5a", goldD: "#6a9a2e", wood: "#3a3020", woodD: "#221c12", leather: "#3e3a26", leatherD: "#262416", linen: "#a8a878" }),
  as: metaal("As-", "#4a4648", "#242224", { gold: "#ff6a2a", goldD: "#b0381a", wood: "#2e2220", woodD: "#1a1312", leather: "#3a2e2c", leatherD: "#201918" }),
  zeewolf: metaal("Zeewolf-", "#4f9aa8", "#245868", { gold: "#e8f4ff", goldD: "#8ab0c0", wood: "#c8b898", woodD: "#8a7a5e", leather: "#2f4a5a", leatherD: "#1c2e3a" }),
  berghart: metaal("Berghart-", "#dce8f4", "#7a94b0", { gold: "#8ad8ff", goldD: "#3a7aa8", leather: "#7a8494", leatherD: "#4a525e", fur: "#f0f4f8", furD: "#b0bcc8" }),
  nacht: metaal("Nacht-", "#4a4a80", "#26264a", { gold: "#a88aff", goldD: "#5e48b0", wood: "#3a2e4a", woodD: "#221a2e", leather: "#34304e", leatherD: "#1e1c30" }),
  maan: metaal("Maan-", "#f4f6ff", "#a8b0d0", { gold: "#c08ae8", goldD: "#7a4aa8", leather: "#6a3f8a", leatherD: "#44265c" }),
  triomf: metaal("Triomf-", "#ffd85a", "#b8801e", { gold: "#e8404a", goldD: "#8a1e24", leather: "#8a1e24", leatherD: "#5a1218", linen: "#fff4d8" }),
};
