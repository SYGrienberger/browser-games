// Gebied 7, het Hoogland: het eerste echte staal, uit de bergmijnen.
import { spullen } from "./bouw.js";

const berg = (id) => ({ id, stof: "berg" });
export const HOOGLAND = spullen("hoogland", 7, {
  smid: {
    speer: ["Ook je wandelstok. Dat is geen grap, je hebt hem nodig.", "Met dwarshout, anders loopt de beer gewoon door.", "Voor gemzen op verre richels. Die staan nooit stil, dus jij ook niet."],
    zwaard: ["Echt staal. De smid laat hem zingen met zijn vingernagel.", "Staal uit Noricum. Romeinse dichters schreven er regels over. Hij snijdt beter dan zij rijmden.", "Eén mes voor de jacht, het brood en de rest."],
    knots: ["Een stuk berg aan een stok.", "Hij heet bij de stam Oom. Niemand zegt nee tegen Oom.", "Slaat al twintig jaar zilver los. En eens een opzichter."],
    bijl: ["Splijt sparren van boven naar beneden, en mannen met een grote mond ook.", "Twee bladen. Dus nooit de verkeerde kant.", "Voor in het ijs. Of voor op glad ijs."],
    helm: ["Staal met een voering van geit. De geit stond erop.", "De kop van een beer. Hij kijkt nog net zo.", "Zo warm dat je bevelen pas in de lente hoort."],
    borst: ["Stalen ringen, half zo zwaar en dubbel zo sterk.", "Gesmeed op een berg, voor iemand met de vorm van een berg.", "Bont aan de binnenkant, leer aan de buitenkant. Je wilt er nooit meer uit."],
    armen: ["Staal op leer. Bevriest niet aan je vast. Meestal.", "Bandjes van staal die over elkaar schuiven als dakpannen in de sneeuw.", "Mouwen van vos. De vos had het ook altijd warm."],
    benen: ["Met spijkers voor op ijs.", "Staal tot je knie. Tegen stenen die met opzet rollen.", "Een broek met haar aan de binnenkant. Hier vindt niemand dat raar."],
    schild: ["Er staat een berg op. Iedereen hier heeft dezelfde.", "Glijdt ook heel goed naar beneden, als je erop gaat zitten.", "Met de hoorn van een steenbok erop. Die blijft ergens in haken."],
  },
  anders: { "zwaard-C": { look: berg("seax") }, "borst-A": { look: berg("malien") }, "helm-B": { look: { id: "wolf" } }, "bijl-A": { look: berg("bijl") }, "helm-A": { look: berg("brons") } },
  kleren: [
    ["bergtrui", "Bergtrui", "lang", "Geitenwol. Prikt, en dat houdt je wakker op de rand."],
    ["bergbroek", "Klimbroek", "ruit", "Dubbele knieën, want hier val je vaak omhoog."],
    ["bontlaars", "Bontlaarzen", { id: "laarzen" }, "Sneeuw blijft buiten. Je tenen sturen een bedankje.", { aanpassingen: [{ kenmerk: "lopen", kost: 0.75 }] }],
    ["wintervel", "Wintervel", "vel", "Drie wolven en één heel dapper konijn."],
    ["runensteen", "Stenen amulet", { id: "torques" }, "Gunna kraste er iets in. Ze wil niet zeggen wat."],
  ],
});
