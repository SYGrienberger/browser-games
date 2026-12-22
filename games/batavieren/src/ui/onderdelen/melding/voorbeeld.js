import { melding } from "./melding.js";

export default {
  apart: true,                          // hangt boven elk scherm: ?demo&galerij=melding
  podium: ({ niks, LANG }) => melding({ naam: LANG, tekst: "daagt je uit voor een tweegevecht!", knoppen: [["Vecht!", niks, { hoofd: true, toets: "enter" }], ["Nee", niks, { toets: "n" }]] }),
};
