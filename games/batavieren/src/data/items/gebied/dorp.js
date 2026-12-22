// Gebied 5, het brandende dorp: smeedwerk van Hartwig, zwart van de brand.
import { spullen } from "./bouw.js";

const brand = (id) => ({ id, stof: "brand" });
export const DORP = spullen("dorp", 5, {
  smid: {
    speer: ["Recht, sober en precies in balans. Onder het blad staat een H.", "De steel is zwart van de rook. De punt is dat niet.", "Hij lag nog in het vuur toen de soldaten kwamen. Pak hem bij de goede kant."],
    zwaard: ["Goed ijzer buigt, zei de maker altijd. Dit buigt een klein beetje, en komt terug.", "Overleefde drie branden. Nu mag hij zelf.", "Een klein mes voor het fijne werk. En voor het grove, als je dichtbij staat."],
    knots: ["Dertig jaar sloeg hij op ijzer. Mensen zijn zachter.", "Half aambeeld, half slecht idee. Til met je knieën.", "Een verkoolde balk met spijkers. Er hing ooit een deur aan."],
    bijl: ["Hiermee is het hele dorp gebouwd.", "Zwart blad, breed blad. Ruikt naar houtskool.", "Om spaanders te maken. Van wat, mag je zelf weten."],
    helm: ["Eén stuk ijzer, zonder naad. Dat kon er maar één.", "Het was een ketel. De soep was trouwens goed.", "Een leren kap tegen vonken. Er zitten achttien gaatjes in."],
    borst: ["Elke ring dichtgeklonken. Elke avond een rij, een winter lang.", "Platen van oud gereedschap. Je linkerschouder was een ploeg.", "Leer, drie lagen dik. Hangt tot je knieën en staat altijd stoer."],
    armen: ["Voor wie gloeiend ijzer vasthoudt. Of een boze Romein.", "De handvatten zitten er nog aan.", "Wol met roet. Het roet gaat er niet meer uit."],
    benen: ["Met ijzeren neuzen, voor als het aambeeld valt.", "Nog twee ketels. Het dorp eet nu koud.", "Wol om je schenen, geweven door iemands oma."],
    schild: ["Rond, met een knop als een vuist. Er is nog nooit iemand doorheen gekomen.", "Letterlijk een staldeur. Je hoort soms nog een koe.", "Klein, dik en vol butsen van het passen."],
  },
  anders: { "zwaard-C": { look: brand("pugio") }, "borst-A": { look: brand("malien") }, "borst-C": { look: brand("leer") }, "knots-A": { look: brand("hamer") } },
  kleren: [
    ["dorpshemd", "Dorpshemd", "lang", "Zo een droeg jij vroeger. De mouwen waren toen te lang."],
    ["oogstbroek", "Oogstbroek", "ruit", "Geruit, met gras aan de knieën. Dat gras is van thuis."],
    ["klompschoen", "Akkerschoenen", { id: "laarzen" }, "Dikke zolen, gemaakt voor klei.", { aanpassingen: [{ kenmerk: "schop", schade: 1.2 }] }],
    ["rouwmantel", "Rouwmantel", "mantel", "Donker en warm. Niemand vraagt waarom je hem draagt."],
    ["dorpsring", "Ring van het dorp", { id: "torques" }, "Eén voor elke familie. Er zijn er genoeg over, nu."],
  ],
});
