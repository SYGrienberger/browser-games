// De catalogus: alle soorten spullen die er zijn. Wat je zelf bezit zijn exemplaren daarvan
// (spel/inventaris.js): een exemplaar wijst met "basis" naar een soort hier.
// bonus: hp (leven), sta (uithouding), kracht, beh (behendigheid), charisma, spreuk (spreukkracht)
// aanpassingen: wat het doet met acties met een kenmerk (spel/kenmerken.js), bv. laarzen: rennen
//               kost minder; een knots: zware aanvallen harder. Met als: alleen onder een voorwaarde.
// zwaar: zwaar pantser (voor voorwaarden als "zonder zwaar pantser")
// look: wat de laag in figuur.js tekent; kleur: of je het mag verven
// waar: in welke gebieden het te koop is, of bij buit te vinden (in het woud eenvoudig spul, in de stad Romeins)
// tab: onder welk tabblad het in de winkel staat
// look: { id, stof?, stijl? }: id = de klasse (daar rekent het gevecht mee), stof = waar het van gemaakt is (data/stoffen.js),
//               stijl = het model (spel/figuur/stijl/); weggelaten: die van zijn gebied (data/stijlen.js)
// wapen / pantser: de vechtwaarden van dit item (velden: WAPENS en PANTSER in spel/regels.js). Weggelaten:
//               die van zijn model. Een afstandswapen (slot afstand): AFSTANDSWAPENS. Zo kunnen honderd zwaarden hetzelfde model delen.
// eis: hoeveel punten je in een stat nodig hebt om het te kopen of aan te trekken (spel/level.js), bv. { verdediging: 3 }
// zeldzaam: hoe bijzonder (ZELDZAAM in spel/inventaris.js); standaard gewoon.
// buit: nooit te koop, alleen te vinden. De winkels hebben per soort één basisstuk; met buit en een waar ligt een variant (zwaar,
//               licht) in de kisten van dat gebied.
// mods: vaste eigenschappen (spel/mods.js) die een gevonden exemplaar meekrijgt; set: bij welke set het hoort (spel/sets.js);
// vondst: in de kisten van welk gebied het zit (data/items/episch/).
// geschiedenis: een stukje echte geschiedenis (data/geschiedenis.js).
//
// De items zelf staan per soort in data/items/; een heel gebied tegelijk: reeks() (data/items/reeks.js).
import { GESCHIEDENIS } from "./geschiedenis.js";
import { SMID } from "./items/smid.js";
import { AFSTAND } from "./items/afstand.js";
import { KLEERMAKER } from "./items/kleermaker.js";
import { TOVER } from "./items/tover.js";
import { CASTELLUM } from "./items/castellum.js";
import { VENEN } from "./items/gebied/venen.js";
import { DORP } from "./items/gebied/dorp.js";
import { KUST } from "./items/gebied/kust.js";
import { HOOGLAND } from "./items/gebied/hoogland.js";
import { RIJN } from "./items/gebied/rijn.js";
import { COLONIA } from "./items/gebied/colonia.js";
import { VETERA } from "./items/gebied/vetera.js";
import { BUIT } from "./items/buit.js";
import { EPISCH } from "./items/episch.js";
import { stijlkleren } from "./items/stijlkleren.js";
import { stijlVanItem } from "./stijlen.js";

const VAST = [...SMID, ...AFSTAND, ...KLEERMAKER, ...TOVER, ...CASTELLUM, ...VENEN, ...DORP, ...KUST, ...HOOGLAND, ...RIJN, ...COLONIA, ...VETERA, ...BUIT, ...EPISCH];
export const ITEMS = [...VAST, ...stijlkleren(VAST)];
for (const i of ITEMS) {
  i.tab ??= i.slot;
  i.zeldzaam ??= "gewoon";
  i.geschiedenis ??= GESCHIEDENIS[i.id];
  i.look.stijl ??= stijlVanItem(i) ?? i.look.id;
}
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
// De afdelingen van een winkel (de rail rechts in beeld): id = item.tab, icoon uit ui/pixel.js.
// Een nieuwe afdeling = een regel hier en items met die tab.
const afd = (id, naam, kort, icoon = id) => ({ id, naam, kort, icoon });
export const TABS = {
  smid: [afd("speer", "Speren", "Speer"), afd("zwaard", "Zwaarden en messen", "Zwaard"), afd("knots", "Knotsen en bijlen", "Bijl"), afd("afstand", "Bogen en slingers", "Boog"), afd("schild", "Schilden", "Schild"),
    afd("pantser", "Pantser", "Borst"), afd("helm", "Helmen", "Helm"), afd("leden", "Armen en benen", "Leden")],
  kleermaker: [afd("boven", "Bovenkleding", "Boven"), afd("onder", "Broek of rok", "Broek"), afd("schoenen", "Schoenen", "Schoen"), afd("mantel", "Mantels", "Mantel"), afd("sieraad", "Sieraden", "Sieraad"), afd("tover", "Toverkleding", "Tover", "vuur")],
};
// De kleuren waaruit je kunt kiezen bij het verven.
export const VERF = ["#3f8f46", "#2f5d8a", "#b8323a", "#d9b44a", "#7a4a26", "#e4dcc6", "#6a3f8a", "#2e2a30", "#c0581e"];
