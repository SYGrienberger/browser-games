// De koks van de voedselwinkels (schermen/herberg.js), een per gebied: hoe ze heten, klinken en eruitzien. Wat ze
// zeggen staat in data/kokpraat.js: zes regels per kok, minder dan een verkoper (data/winkels.js: VERKOPERS).
import { mens } from "./verkopers/mens.js";

export const KOKS = {
  woud: mens("Hilde Kookpot", "Maaike", [2, 0, 2, 1], ["knot", "#b0703a"], "geen", { boven: ["lang", "#7a5a3a", "#c9b48e"], onder: ["jurk", "#5a4430"], schoenen: "windsels" }),
  noviomagus: mens("Bibulus de Waard", "Alex", [4, 1, 2, 1], ["kalend", "#4a3a2e"], "kort", { boven: ["tuniek", "#e4dcc6", "#8a1e24"], onder: ["lendendoek", "#e4dcc6"], schoenen: "sandalen" }),
  castellum: mens("Crassus Pollepel", "Pieter", [3, 2, 2, 2], ["kort", "#3a2e26"], "geen", { boven: ["tuniek", "#8a3a2a", "#c9b48e"], onder: ["broek", "#4a3a2a"], schoenen: "laarzen" }),
  venen: mens("Griet van de Ketel", "Christel", [1, 0, 1, 0], ["vlechtkroon", "#8a8478"], "geen", { boven: ["lang", "#4f5f4a", "#a89a70"], onder: ["jurk", "#3a3a2e"], schoenen: "windsels" }),
  dorp: mens("Odo Halfgaar", "Ruben", [3, 1, 1, 1], ["opgeschoren", "#5a3a24"], "ruig", { boven: ["mouwloos", "#5a4a40", "#2e2a24"], onder: ["broek", "#3a322a"], schoenen: "laarzen" }),
  kust: mens("Jorn Rookvis", "Tom", [3, 2, 1, 2], ["staart", "#d8b86a"], "lang", { boven: ["mouwloos", "#4a6a7a", "#e4dcc6"], onder: ["broek", "#3a4450"], schoenen: "laarzen" }),
  hoogland: mens("Bertrada Geit", "Iris", [2, 1, 2, 2], ["vlechtkroon", "#c0581e"], "geen", { boven: ["lang", "#6a4a3a", "#e4dcc6"], onder: ["jurk", "#4a3a34"], schoenen: "laarzen" }),
  rijn: mens("Wolfram Spit", "John Stevens", [2, 2, 2, 2], ["kort", "#d8c8a0"], "lang", { boven: ["bloot"], onder: ["broek", "#4a4030"], schoenen: "laarzen", sieraad: "armbanden" }),
  colonia: mens("Philo de Fijnproever", "Hannes", [5, 0, 1, 0], ["kort", "#2e2624"], "kort", { boven: ["tuniek", "#c9a03a", "#6a3f8a"], onder: ["lendendoek", "#e4dcc6"], schoenen: "sandalen" }),
  vetera: mens("Ultimus de Kok", "Achmed", [4, 1, 2, 2], ["kalend", "#6a6460"], "geen", { boven: ["tuniek", "#e4dcc6", "#8a1e24"], onder: ["broek", "#4a3a2a"], schoenen: "laarzen" }),
};
for (const [gebied, K] of Object.entries(KOKS)) K.look.streek = gebied;      // gekleed zoals daar (data/stijlen.js)
