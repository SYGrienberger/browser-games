// Zijmissie van Noviomagus (velden: data/missies.js): Gaius Ferox heeft bij twee knokploegen tegelijk schuld.
import { gekozen } from "../../spel/keuzes.js";
import { STAD } from "../verhaal.js";

const brons = (id, rest = {}) => ({ id, stof: "brons", ...rest });
const zware = (rest) => ({
  haar: { id: "kaal", kleur: "#2e2624" }, baard: { id: "ring" }, ...rest,
  uitrusting: { boven: { id: "mouwloos", kleur: "#4a3a5a", trim: "#d9b44a" }, onder: { id: "broek", kleur: "#3a3a3a" }, schoenen: { id: "laarzen" }, sieraad: { id: "armbanden" }, ...rest.uitrusting },
  stats: { hp: 98, sta: 60, kracht: 7, beh: 5, pantser: 0, charisma: 2, blok: 0.75 },
});
const PLOEGEN = [
  zware({ naam: "Dikke Rullus", titel: "Int voor de woekeraar", ch: { huid: 4, lengte: 1, buik: 2, schouders: 2 }, uitrusting: { pantser: { id: "wambuis" }, wapen: brons("knots") } }),
  zware({ naam: "Lange Lepidus", titel: "Int voor de andere woekeraar", ch: { huid: 5, lengte: 2, buik: 0, schouders: 1 }, haar: { id: "kort", kleur: "#2e2624" }, uitrusting: { boven: { id: "mouwloos", kleur: "#2f5d8a", trim: "#d9b44a" }, wapen: brons("pugio"), helm: { id: "kap" } } }),
];

export const STADMISSIES = {
  gokschuld: {
    naam: "De gokschuld van Gaius", gebied: "noviomagus", icoon: "dobbel", bg: "/bg/stad1.webp",
    tekst: "Gaius Ferox heeft gegokt. Met geld van twee woekeraars tegelijk. Hij zoekt iemand die naast hem wil staan.",
    open: (save) => (save.voortgang.noviomagus ?? 0) >= 2,
    ploeg: () => ({ bondgenoten: [{ ...STAD[1], titel: "Heeft schulden", fases: [] }], vijanden: PLOEGEN }),
    intro: (save) => [
      "Gaius Ferox staat met zijn rug tegen een muur. Links komt een knokploeg aan. Rechts ook.",
      gekozen(save, "gaius") === "zilver" ? "\"Die veertig sestertii, weet je nog? Die waren geleend. Van hen.\"" : "\"Een eerlijke vechter! Precies wat ik nu nodig heb. Ik heb alles al geprobeerd. Behalve betalen.\"",
      "\"Achteraan aansluiten,\" zegt de lange tegen de dikke. Dan zien ze jou.",
    ],
    beloning: { goud: 350, kist: "legioenskist" },
    klaarTekst: "De knokploegen dragen elkaar naar huis. Gaius straalt. \"Mooi! Nu heb ik nog maar één schuld. Bij jou.\" Hij betaalt meteen. Vraag niet waarvan.",
  },
};
