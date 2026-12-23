// Gebied 10, Vetera: verguld staal, alleen voor de top van het leger.
import { spullen } from "./bouw.js";

const goud = (id) => ({ id, stof: "goud" });
export const VETERA = spullen("vetera", 10, {
  smid: {
    speer: ["Verguld tot aan de punt. De punt zelf is gewoon heel, heel scherp.", "Een legaat wijst hiermee op een kaart. Jij wijst verder.", "De oorlogsgod gooide er eentje. Sindsdien is er oorlog."],
    zwaard: ["Aan de greep zit een adelaar. Hij kijkt altijd naar de vijand.", "Met dit zwaard in de lucht rennen duizend man. Hopelijk de goede kant op.", "Goed voor één beroemde steek. Ook in de rug, als het moet."],
    knots: ["Hercules had een houten. Die van jou is beter.", "Het ding heeft een naam, een eigen kist en een eigen bediende.", "De god van het vuur mist zijn hamer. Zeg niets."],
    bijl: ["Wie deze ziet, gaat opzij. Zo hoort het bij lictoren.", "Twee bladen, uit een heel oud verhaal met een doolhof en een stier.", "Klein, en toch de duurste bijl van het rijk."],
    helm: ["Goud met een rode kam. Je kunt er niet mee door de deur.", "Er staan drie overwinningen op. Voor de vierde is nog plek.", "Vilt met gouddraad. Zelfs keizers hebben weleens koude oren."],
    borst: ["Achthonderd gouden schubben. Draken worden er verlegen van.", "Zes spieren, voorgevormd. Voor dagen dat het even tegenzit.", "Gestikt linnen met gouden franje. Zacht voor jou, onbegrijpelijk voor messen."],
    armen: ["Zo licht dat je vergeet dat je een fortuin draagt.", "Gouden banden tot over je hand. Salueren doet nu pijn aan andermans ogen.", "Purper en goud. Alleen voor wie het mag. Jij mag het."],
    benen: ["Er staan twee leeuwen op. Ze heten allebei Leo.", "De schenen van een generaal. Er kruipt niemand meer voor je langs.", "Zelfs je windsels zijn nu belangrijk."],
    schild: ["De zon, maar dan om achter te staan.", "Met bliksems en vleugels. Hiermee schuilt de keizer voor regen.", "Van een ruitergeneraal. Rond, snel en onbetaalbaar."],
  },
  anders: { "zwaard-C": { look: goud("pugio") }, "speer-A": { look: goud("hasta") } },
  kleren: [
    ["triomftuniek", "Triomftuniek", "tuniek", "Voor één dag in je leven. Je mag hem houden."],
    ["triomfrok", "Generaalsrok", "rok", "Wit leer met gouden punten. Ga er niet mee in het gras zitten."],
    ["adelaarslaars", "Adelaarslaarzen", { id: "laarzen" }, "Op elke laars een adelaar. Ze kijken allebei vooruit.", { aanpassingen: [{ kenmerk: "ren", kost: 0.72 }, { kenmerk: "lopen", kost: 0.75 }] }],
    ["generaalsmantel", "Generaalsmantel", "mantel", "Rood. Zodat de vijand weet waar hij niet moet zijn."],
    ["lauwerkrans", "Gouden lauwer", { id: "beide" }, "Kriebelt, zelfs in goud."],
  ],
});
