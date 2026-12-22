// Gebied 6, de Kust: zeeroversijzer, geteerd tegen het zout.
import { spullen } from "./bouw.js";

const zee = (id) => ({ id, stof: "zee" });
export const KUST = spullen("kust", 6, {
  smid: {
    speer: ["Er zit een oog in voor een touw. Zo komt alles wat je raakt vanzelf naar je toe.", "Voor een vis zo groot als een huis. Voor een huis werkt hij ook.", "Lang, dun en gemeen. Net als de wind hier."],
    zwaard: ["Geteerd tegen het zout. Plakt een beetje, snijdt heel erg.", "Van een zeerover die zei dat hij hem nooit zou verkopen. Hij had gelijk.", "Krom, omdat rechte messen in Friesland saai worden gevonden."],
    knots: ["Een half anker aan een steel. De andere helft ligt nog op de bodem.", "Slaat pennen in een mast. En mannen in het zand.", "Hiermee wordt de kiel gebreeuwd. Vraag niet wie Kiel was."],
    bijl: ["Voor touwen, planken en onbeleefde kapiteins.", "Eén klap en je hebt twee schepen.", "Aangespoeld. De steel is van een ander, het blad ook."],
    helm: ["Brons onder een laagje teer. Zeewater glijdt eraf, complimenten ook.", "Er zitten hoorns op. Dat deed in het echt niemand, maar hij wilde het zo graag.", "Oud zeil, dubbel gestikt. Flappert bij windkracht zeven."],
    borst: ["Schubben, dakpansgewijs. De vissen kijken jaloers.", "Romeinse banden, Friese teer. Niemand is er blij mee, behalve je ribben.", "Robbenvel. Snoet mag dit niet zien."],
    armen: ["Schubben tot je elleboog. Klettert als je zwaait.", "Van een gladiator die ging vissen.", "Zeildoek. Je kunt er ook mee sturen."],
    benen: ["Schubben tot je knieën. Zitten doe je voorzichtig.", "Blauw uitgeslagen scheenplaten. Dat is zout, geen kunst.", "Droogt in een half uur, schuurt een hele dag."],
    schild: ["Hing langs de rand van een schip, dus het heeft de hele Noordzee gezien.", "Romeins model, zeewaardig gemaakt met teer en gevloek.", "Net zo groot als een kaas. Ook net zo zwaar."],
  },
  anders: { "zwaard-C": { look: zee("seax") }, "helm-B": { look: zee("brons") }, "knots-A": { look: zee("hamer") }, "borst-C": { look: zee("leer") } },
  kleren: [
    ["vissershemd", "Visserstrui", "lang", "Gebreid met een patroon per dorp. Zo weten ze waar ze je terug moeten brengen."],
    ["zeemansbroek", "Zeemansbroek", "korte", "Wijd bij de knie, voor een brede stand op een klein schip."],
    ["duinschoen", "Duinschoenen", { id: "windsels" }, "Er zit al zand in. Dat scheelt wennen.", { aanpassingen: [{ kenmerk: "lopen", kost: 0.75 }, { kenmerk: "ren", kost: 0.82 }] }],
    ["stormmantel", "Stormmantel", "mantel", "Geolied. Je blijft droog tot je hem uitdoet."],
    ["barnsteen", "Barnsteenketting", { id: "beide" }, "Goud van de zee. In eentje zit een mug, en die kijkt boos."],
  ],
});
