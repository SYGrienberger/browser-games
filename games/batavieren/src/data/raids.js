// Raids: gevechten met meer echte spelers samen (2 tot 4) tegen een sterke vijand. Om de beurt,
// zoals altijd; de server (worker/raid.js) houdt het gevecht bij en stuurt elke zet naar iedereen.
// Je vindt ze op de kaart van hun gebied (data/plaatsen.js) zodra ze open zijn, en in het kamp bij Raids.
// Alleen begin je er nooit aan: je hebt minstens één vriend nodig. Je mag ze zo vaak doen als je wilt.
//
// Een raid:
//   naam, tekst          in het kamp
//   gebied               bij welk gebied hij hoort (publiek van het gevecht)
//   icoon, bg            een eigen icoon (ui/pixel/missies.js) en een eigen achtergrond
//   min, max             hoeveel spelers
//   open(save)           vanaf wanneer je mee mag doen
//   baan                 aantal vakken
//   vijanden(n)          de vijanden bij n spelers (sterker met meer spelers)
//   level                voor welk level hij bedoeld is. Is de sterkste verder, dan groeien de
//                        vijanden voor een deel mee (raidOpzet: MEEGROEI), zodat het spannend blijft
//   intro                regels voor de verteller aan het begin
//   beloning             { goud, kist } per speler (goud: de eerste overwinning, daarna de helft; een kist elke keer)
//                        de kist heeft precies één vast stuk: de legende van deze baas (data/kisten/gebieden.js). De
//                        ZEKER-ste overwinning geeft hem altijd (modi/raid.regels.js)
// Een nieuwe raid = een regel hier, een plek op de kaart, een kist en een legende. Lobby, server en beloning volgen vanzelf.
import { MONSTERS } from "./monsters.js";
import { BAASRAIDS } from "./raids/bazen.js";
import { legionair, sterker } from "./missies.js";

export const RAIDS = {
  cohort: {
    naam: "De zevende cohort", gebied: "noviomagus", icoon: "adelaar", bg: "/bg/arena1.webp", level: 10, min: 2, max: 4, baan: 13,
    tekst: "Een afdeling legionairs wil de Bataven een lesje leren. Samen met andere Bataven ga je de arena in.",
    open: (save) => (save.voortgang.noviomagus ?? 0) >= 1,
    // spelers helpen elkaar (SAMEN in spel/strijd.js), dus met meer spelers zijn de legionairs ook taaier
    vijanden: (n) => Array.from({ length: n + 1 }, (_, i) => sterker(legionair(["Marcus", "Titus", "Gaius", "Lucius", "Servius"][i], ["gladius", "pilum", "gladius", "spatha", "pilum"][i]), 1 + 0.2 * (n - 2), 1 + 2 * (n - 2))),
    intro: ["De poort gaat open. Tegenover jullie staat een rij schilden.", "\"Voor de keizer!\" roepen de legionairs. Het publiek joelt."],
    beloning: { goud: 160, kist: "cohortkist" },
  },
  draak: {
    naam: "Smeul ontwaakt", gebied: "noviomagus", icoon: "vuur", level: 13, min: 2, max: 4, baan: 15,
    tekst: "De draak is terug, groter en bozer. Alleen met andere Bataven samen heb je een kans.",
    open: (save) => (save.voortgang.noviomagus ?? 0) >= 4,
    // de draak groeit mee met het aantal spelers
    vijanden: (n) => {
      const D = MONSTERS.draak;
      return [sterker(D, 0.47 * n, (n - 2) * 5)];
    },
    intro: ["De grond trilt. Uit de heide komt Smeul, groter dan ooit.", "Vandaag vecht niemand alleen."],
    beloning: { goud: 420, kist: "smeulkist" },
  },
  ...BAASRAIDS,
};
// wie het verhaal al eens uitspeelde (data/ronde.js), houdt alle raids open
for (const R of Object.values(RAIDS)) { const { open } = R; R.open = (save) => (save.ronde ?? 0) > 0 || open(save); }

// Het tweegevecht: twee spelers tegen elkaar, live. Je daagt iemand uit vanaf de ranglijst
// (worker/api.js: /api/uitdaging); daarna loopt het als een raid met twee teams van één.
export const DUEL = {
  naam: "Tweegevecht", gebied: "noviomagus", min: 2, max: 2, baan: 9, duel: true,
  tekst: "Batavier tegen Batavier, live. Telt niet voor je overwinningen in het verhaal, wel voor je tweegevechten.",
  open: (save) => (save.ronde ?? 0) > 0 || (save.voortgang.noviomagus ?? 0) >= 4,    // zoals de ranglijst: Noviomagus uitgespeeld
  intro: ["Twee Bataven, één arena. Het publiek kiest geen kant."],
  beloning: { goud: 25 },
};
// Wat je tijdens een raid of tweegevecht naar elkaar kunt roepen (de server stuurt alleen het nummer).
// {doel}: de vijand die je hebt gekozen. duel: ook in een tweegevecht.
export const KRETEN = [
  { tekst: "Pak {doel}!", doel: true }, { tekst: "Help mij!" }, { tekst: "Ik dek je!" },
  { tekst: "Wacht, ik rust even" }, { tekst: "Goed gedaan!", duel: true }, { tekst: "Voor de Bataven!", duel: true }, { tekst: "Is dat alles?", duel: true, alleenDuel: true },
];
// Samen overleven: golf na golf met vrienden (modi/samen.regels.js). Hoort bij geen gebied: de golven groeien mee met de sterkste.
export const GOLVEN = {
  naam: "Samen overleven", gebied: "woud", icoon: "schild", min: 2, max: 4, baan: 11, golven: true,
  tekst: "Golf na golf, met twee tot vier Bataven. Na elke golf kiest ieder een kracht. Elke golf die je haalt, is meteen verdiend.",
  open: (save) => (save.ronde ?? 0) > 0 || (save.voortgang.woud ?? 0) >= 1,
};
// Alles wat op een raidtafel gespeeld wordt (worker/raid.js): de raids, samen overleven en het tweegevecht.
export const TAFELS = { ...RAIDS, golven: GOLVEN, duel: DUEL };
