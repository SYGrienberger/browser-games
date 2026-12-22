// Alle gebieden van het spel. De plek op de reiskaart (positie, naam, tekst, nummer) staat in
// data/kaart.js onder hetzelfde id; hier staat de spellogica. Een nieuw gebied toevoegen:
//   1. data/kaart.js: een plek in PLEKKEN (gebied: het nummer) en een pad in PADEN;
//   2. data/gebied/<id>.regels.js: wie, baan, beloning, vrij spel (ook voor de server). Zet het in REGELS
//      (data/gevechten.js). Het beginpunt van de voortgang volgt hieruit;
//   3. data/gebied/<id>.js: het beeld (kopieer noviomagus.js). Zet het in GEBIEDEN hieronder;
//   4. data/winkels.js: de winkels en verkopers; data/items.js: wat er te koop is (reeks());
//      data/kisten.js: de kist die je er verdient (gebied: "<id>");
//   5. npm run inhoud: zegt wat er nog ontbreekt.
//
// Een gebied:
//   id                             zelfde als in PLEKKEN
//   open(save) / klaar(save)       mag je erheen / heb je het uitgespeeld
//   slot                           tekst op de kaart als het nog dicht is
//   later                          true = staat al op de kaart, maar is nog niet speelbaar
// Speelbare gebieden hebben ook:
//   kamp { bg, sfeer, x, naam(save), kop, borden: { smid, training, kleermaker, restaurant: [x, y] } }
//        (de winkels zelf: data/winkels.js)
//                                  het kamp van het gebied (schermen/kamp.js)
//   verhaal, stand(save)           de vier mensen van het verhaal (data/verhaal.js) en hoeveel je er hebt verslagen
//   herhaal                        (optioneel) vanaf welk verhaalgevecht je het opnieuw mag doen (standaard 0)
//   vrij { niveau, beloning }      vrij spel: stats zo sterk als de baas van het vorige gebied (data/vrijspel.js)
//   vrijOpen(save)                 vanaf wanneer vrij spel kan
//   baasNaam                       naam van de baas op de kaart zolang je hem nog niet kent
//   thema "hout" | "vaandel"       stijl van de HUD (ui/hud.js)
//   sfeer                          sfeergeluid (public/audio/<sfeer>.mp3)
//   publiek, echtPubliek           naam boven de publieksmeter; false = geen gejuich (het woud)
//   publiekTekst()                 (optioneel) eigen tekst in de ticker als het publiek reageert
//   bg(n)                          achtergrond voor gevecht n (n is een getal, of "vrij")
//   baan(save, n)                  (optioneel) aantal vakken; standaard 9, meer = grotere arena (camera zoomt uit)
//   tegen(save, n)                 de tegenstander (naam, titel, ch, haar, baard, uitrusting, stats, beloning,
//                                  optioneel: intro [regels voor de verteller], baas, naakt, vakken {a, b})
//   ladder(save)                   gevechten voor het kaartpaneel: [{ n, naam, status: "gehad"|"nu"|"dicht", baas, knop }]
//   volgende(save)                 nummer van het volgende gevecht (null als er geen is)
//   intro(ctx)                     (optioneel) eigen opening; anders ctx.standaardIntro() (zie schermen/gevecht.js)
//   verwerk(save, n, uit)          (in <id>.regels.js) de beloning en voortgang; dezelfde functie op de server
//   uitslag(ctx, gewonnen)         wat er daarna in beeld gebeurt (roept verwerk aan met ctx.uit)
import woud from "./gebied/woud.js";
import noviomagus from "./gebied/noviomagus.js";
import { LATER } from "./gebied/later.js";

export const GEBIEDEN = [woud, noviomagus, ...LATER];
export const GEBIED = Object.fromEntries(GEBIEDEN.map((g) => [g.id, g]));
// De ranglijst (en de tweegevechten) krijg je pas als je Noviomagus hebt uitgespeeld: de kampioen
// verslagen. De server houdt dezelfde grens aan (worker/ranglijst.js).
export const ranglijstOpen = (save) => !!save?.voortgang && GEBIED.noviomagus.klaar(save);

// Het kamp waar je heen gaat: dat van het gebied waar je bent (save.plek), anders dat van het verhaal.
export const kampVan = (save) => { const G = GEBIED[save.plek]; return G?.kamp && G.open(save) ? G.id : huidigGebied(save).id; };

// Het gebied waar het verhaal nu is: het eerste open gebied dat nog niet klaar is.
export const huidigGebied = (save) => GEBIEDEN.find((g) => !g.later && g.open(save) && !g.klaar(save)) ?? GEBIEDEN.filter((g) => !g.later && g.open(save)).at(-1);
