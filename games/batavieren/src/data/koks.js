// De koks van de voedselwinkels (schermen/herberg.js), een per gebied: hoe ze heten en eruitzien. Ze hebben nog geen stem en
// zeggen dus niets; daarom staan ze niet bij VERKOPERS (data/winkels.js), want die hebben allemaal ingesproken regels.
import { mens } from "./verkopers/mens.js";

const kok = (naam, ...rest) => mens(naam, null, ...rest);
export const KOKS = {
  woud: kok("Hilde Kookpot", [2, 0, 2, 1], ["knot", "#b0703a"], "geen", { boven: ["lang", "#7a5a3a", "#c9b48e"], onder: ["jurk", "#5a4430"], schoenen: "windsels" }),
  noviomagus: kok("Bibulus de Waard", [4, 1, 2, 1], ["kalend", "#4a3a2e"], "kort", { boven: ["tuniek", "#e4dcc6", "#8a1e24"], onder: ["lendendoek", "#e4dcc6"], schoenen: "sandalen" }),
  castellum: kok("Crassus Pollepel", [3, 2, 2, 2], ["kort", "#3a2e26"], "geen", { boven: ["tuniek", "#8a3a2a", "#c9b48e"], onder: ["broek", "#4a3a2a"], schoenen: "laarzen" }),
  venen: kok("Griet van de Ketel", [1, 0, 1, 0], ["vlechtkroon", "#8a8478"], "geen", { boven: ["lang", "#4f5f4a", "#a89a70"], onder: ["jurk", "#3a3a2e"], schoenen: "windsels" }),
  dorp: kok("Odo Halfgaar", [3, 1, 1, 1], ["opgeschoren", "#5a3a24"], "ruig", { boven: ["mouwloos", "#5a4a40", "#2e2a24"], onder: ["broek", "#3a322a"], schoenen: "laarzen" }),
  kust: kok("Jorn Rookvis", [3, 2, 1, 2], ["staart", "#d8b86a"], "lang", { boven: ["mouwloos", "#4a6a7a", "#e4dcc6"], onder: ["broek", "#3a4450"], schoenen: "laarzen" }),
  hoogland: kok("Bertrada Geit", [2, 1, 2, 2], ["vlechtkroon", "#c0581e"], "geen", { boven: ["lang", "#6a4a3a", "#e4dcc6"], onder: ["jurk", "#4a3a34"], schoenen: "laarzen" }),
  rijn: kok("Wolfram Spit", [2, 2, 2, 2], ["kort", "#d8c8a0"], "lang", { boven: ["bloot"], onder: ["broek", "#4a4030"], schoenen: "laarzen", sieraad: "armbanden" }),
  colonia: kok("Philo de Fijnproever", [5, 0, 1, 0], ["kort", "#2e2624"], "kort", { boven: ["tuniek", "#c9a03a", "#6a3f8a"], onder: ["lendendoek", "#e4dcc6"], schoenen: "sandalen" }),
  vetera: kok("Ultimus de Kok", [4, 1, 2, 2], ["kalend", "#6a6460"], "geen", { boven: ["tuniek", "#e4dcc6", "#8a1e24"], onder: ["broek", "#4a3a2a"], schoenen: "laarzen" }),
};
