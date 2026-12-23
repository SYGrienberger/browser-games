// Spelmodi: andere soorten gevechten dan het verhaal en vrij spel van een gebied. Een modus is een
// laag over een gebied: hij gebruikt de achtergrond, het publiek en de HUD van dat gebied, maar
// beslist zelf wie er vechten en wat er na afloop gebeurt. Zo blijft er één gevechtsscherm
// (schermen/gevecht.js), hoeveel modi er ook bij komen.
//
// Starten: ga("gevecht", gebiedId, { modus: "missie", id: "draak" }) of { modus: "overleven" }.
// Een hinderlaag ({ modus: "hinderlaag" }) begint op reis (schermen/kaart/reis.js), de stropop in het kamp.
// Een raid start vanuit de lobby (schermen/raid.js), met de opzet en verbinding van de server.
// Een getal of "vrij" in plaats van een object = het gebied zelf (verhaal of vrij spel).
//
// Een modus geeft een object met (alles optioneel behalve tegen en uitslag; de rest komt van het gebied):
//   tegen(save, n)          de hoofdtegenstander (naam en intro in beeld)
//   ploeg(save, n)          wie er vechten: { vijanden: [...], bondgenoten: [...], speler: { hp } }
//   titel(save, n, T)       de titel in de balk
//   baan(save, n), bg(n)    de arena
//   intro(ctx), uitslag(ctx, gewonnen)   zoals bij een gebied (data/gebieden.js)
//   bijElke(B, e)           (optioneel) bij elke gebeurtenis van de motor (de stropop telt je schade)
//   viaServer, gaatNiet(waarom)   dit gevecht bestaat alleen met de server; wat je doet als die nee zegt
//   opgeven(save, n)        wat er gebeurt als je opgeeft (naast een verlies)
// Een nieuwe modus = een bestand in deze map en een regel in MODI.
import { missie } from "./missie.js";
import { overleven } from "./overleven.js";
import { raid } from "./raid.js";
import { hinderlaag } from "./hinderlaag.js";
import { oorlog } from "./oorlog.js";
import { stropop } from "./stropop.js";
import { makker } from "./makker.js";

export const MODI = { missie, overleven, raid, oorlog, hinderlaag, stropop, makker };

// Het gevecht n in gebied G: het gebied zelf, of een modus eroverheen.
export function modusVan(G, n) {
  if (n == null || typeof n !== "object") return G;
  const maak = MODI[n.modus];
  if (!maak) throw new Error(`onbekende spelmodus ${n.modus}`);
  return Object.assign(Object.create(G), { bg: () => G.bg("vrij"), baan: () => 11, intro: null }, maak(G, n));
}
