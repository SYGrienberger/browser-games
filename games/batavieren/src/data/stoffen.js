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
};
