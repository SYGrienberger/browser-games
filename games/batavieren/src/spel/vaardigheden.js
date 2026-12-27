// Vaardigheden: speciale acties met een prijs (uithouding) en een afkoeltijd (zoveel eigen beurten
// voor je hem weer kunt gebruiken). Een strijder heeft een lijstje ids (strijder.vaardigheden); dat
// komt van zijn wapensoort (WAPENSOORTEN in regels.js), van een monster of baas (data), van een
// mod op een uniek wapen (mods.js: pas kan w.vaardigheden aanvullen), of van de moves die je
// geleerd en gekozen hebt (data/moves.js).
//
// Een vaardigheid is data plus één functie, en kent de motor niet: doe(m) krijgt een kleine
// motor-API mee (zie strijd.js, motorVoor):
//   m.g, m.ik, m.hij (het doelwit), m.R (toeval van het gevecht: nooit Math.random)
//   m.klap(doel, { maal, kans, W, zwaar, verdoof, breek, geenBlok, anim })  een treffer (zoals een aanval)
//   m.duw(doel, vakken)            wegduwen (tegen de muur: extra schade)
//   m.moe(doel, n)                 uithouding afpakken
//   m.publiek(n, tekst)            het publiek opzwepen (of tegen je krijgen)
//   m.herstel(doel, { hp, sta })  op adem komen (niet boven het maximum)
//   m.vijanden(bereik?)            vijanden overeind (binnen bereik vakken)
//   m.afstand(doel)
//   m.gif(doel, beurten, schade, soort)   gif, brand, bloed, vorst of vloek (strijd/gif.js)
//   m.raakt(doel, "mank" of "zwak")   geraakt in benen of armen (een groot monster merkt daar niets van)
//   m.naar(doel), m.terug(n)       zelf rennen: tot naast hem (geeft hoeveel vakken), of n vakken achteruit
//   m.offer(n), m.schoon(doel)     eigen leven geven (nooit het laatste); gif, bloed en brand weg
//   m.vrienden(bereik)             jijzelf en je bondgenoten overeind
//   m.suf(doel), m.stil(doel, n)   verdoofd; n beurten geen vaardigheden
//   m.trek(doel, n)                n vakken naar je toe
//   m.schild(), m.focus(n), m.combo(), m.lading(n), m.bezield(n)   bij jezelf: verdedigen, focus, een volle reeks, je volgende rake klap × (1 + n), vast wat bezieling terug
//   m.vast(doel, cat)              zijn volgende beurt kwijt, tenzij een maat met wapensoort cat hem losmaakt
//
// Velden:
//   naam, kort (optioneel: voor smalle knoppen), uitleg, icoon (ui/pixel.js), kost (uithouding), afkoel (eigen beurten; een move heeft
//                 die niet: die kan pas met een volle balk bezieling, zie BEZIELING in strijd/getallen.js)
//   kenmerken     labels (spel/kenmerken.js), zodat uitrusting en punten er iets aan kunnen doen:
//                 bv. ["aanval", "zwaar"] wordt sterker van alles wat zware aanvallen sterker maakt
//   bereik(ik)    hoe ver het doelwit mag staan (standaard: het bereik van je wapen); null = geen doelwit nodig
//   mag(m)        (optioneel) nog een voorwaarde; anders: wat er dan op de knop staat
//   set, eis      alleen bij een move: zijn moveset, en wat je moet dragen (een id uit VOORWAARDEN, spel/kenmerken.js)
//   ai(m)         (optioneel) hoe graag de AI hem kiest (gewicht; 0 = niet); standaard 2.5
//   anim          hoe het scherm de klap laat zien: "snel", "normaal", "zwaar", "vuur", "baas" of "move" (een eigen beeld: schermen/gevecht/animaties/move/)
// Een nieuwe vaardigheid = een regel hier (en een id in de lijst van wie hem heeft).
// Een animatie op maat kan het scherm geven via de gebeurtenis { type: "vaardigheid", id }.
import { BAZENVAARDIGHEDEN } from "./vaardigheden/bazen.js";
import { OPENHAND } from "./vaardigheden/openhand.js";
import { WAPENKUNST } from "./vaardigheden/wapenkunst.js";
import { LISTEN } from "./vaardigheden/listen.js";
import { TRUCVAARDIGHEDEN } from "./vaardigheden/trucs.js";
import { SPREUKEN } from "./vaardigheden/spreuken.js";
import { KRACHT } from "./vaardigheden/spreuken/kracht.js";

const VUUR = { soort: "adem", delen: { vuur: 1 }, door: 0.3, breek: 0.5, schild: 0.5, krit: 0.04, verdoof: 0, schade: [7, 12] };

export const VAARDIGHEDEN = {
  ...BAZENVAARDIGHEDEN,                       // van de raidbazen (vaardigheden/bazen.js)
  ...TRUCVAARDIGHEDEN,                        // van verhaalvechters, één per persoon (vaardigheden/trucs.js)
  // ---- van wapens (WAPENSOORTEN in regels.js)
  doorsteek: {
    kenmerken: ["aanval"],
    naam: "Doorsteek", icoon: "zwaard", kost: 18, afkoel: 3, anim: "zwaar",
    uitleg: "Een lange uitval: raakt een vak verder dan je wapen en gaat beter door pantser.",
    bereik: (ik) => ik.W.bereik + 1,
    doe: (m) => m.klap(m.hij, { maal: 1.15, kans: 0.62, W: { ...m.ik.W, door: Math.min(0.9, m.ik.W.door + 0.25) } }),
  },
  flits: {
    kenmerken: ["aanval", "snel"],
    naam: "Flitsende klingen", kort: "Flits", icoon: "bliksem", kost: 18, afkoel: 3, anim: "snel",
    uitleg: "Twee snelle klappen achter elkaar.",
    doe: (m) => { m.klap(m.hij, { maal: 0.55, kans: 0.82 }); if (m.hij.hp > 0) m.klap(m.hij, { maal: 0.55, kans: 0.82 }); },
  },
  verpletter: {
    kenmerken: ["aanval", "zwaar"],
    naam: "Verpletteren", icoon: "vuist", kost: 22, afkoel: 4, anim: "zwaar",
    uitleg: "Een vernietigende slag: sloopt pantser en verdooft vaak.",
    doe: (m) => m.klap(m.hij, { maal: 1.3, kans: 0.6, zwaar: true, verdoof: 3, breek: 1.6 }),
  },
  splijt: {
    kenmerken: ["aanval", "zwaar"],
    naam: "Schildsplijter", kort: "Splijter", icoon: "schild", kost: 20, afkoel: 3, anim: "zwaar",
    uitleg: "Een hak dwars door de verdediging: een schild vangt er niets van op.",
    ai: (m) => (m.hij.verdedigt ? 6 : 1.5),
    doe: (m) => m.klap(m.hij, { maal: 1.15, kans: 0.68, geenBlok: true, breek: 1.4 }),
  },

  // ---- moves om te leren (data/moves.js): waar je ze krijgt en welke uitrusting ze vragen (eis)
  ...OPENHAND, ...WAPENKUNST, ...LISTEN, ...SPREUKEN,

  // ---- van monsters
  vuuradem: {
    kenmerken: [],
    naam: "Vuuradem", icoon: "vuur", kost: 24, afkoel: 3, anim: "vuur",
    uitleg: "Vuur over iedereen tot 3 vakken ver. Pantser houdt vuur slecht tegen.",
    bereik: () => 3,
    ai: (m) => 3 * m.vijanden(3).length,
    doe: (m) => { for (const v of m.vijanden(3)) m.klap(v, { W: VUUR, maal: 1, kans: 0.85, anim: "vuur" }); m.publiek(6, "Vuur! Het publiek deinst achteruit!"); },
  },
  staartzwaai: {
    kenmerken: ["aanval"],
    naam: "Staartzwaai", icoon: "voet", kost: 16, afkoel: 2, anim: "zwaar",
    uitleg: "Een zwaai met de staart: raakt en duwt iedereen die ernaast staat weg.",
    bereik: () => 1,
    ai: (m) => 2 * m.vijanden(1).length,
    doe: (m) => { for (const v of m.vijanden(1)) { const e = m.klap(v, { maal: 0.8, kans: 0.8, W: { ...m.ik.W, delen: { stomp: 1 } } }); if (e.raak && v.hp > 0) m.duw(v, 2); } },
  },
  brul: {
    kenmerken: ["publiek"],
    naam: "Brul", icoon: "roep", kost: 8, afkoel: 4, anim: "normaal", bereik: null,
    uitleg: "Een oorverdovende brul: wie het hoort verliest uithouding.",
    ai: (m) => (m.vijanden().some((v) => v.sta > 20) ? 1.5 : 0.2),
    doe: (m) => { for (const v of m.vijanden()) m.moe(v, 14); m.publiek(10, "Wat een brul! Het publiek houdt de adem in."); },
  },
};

// Controle bij het laden: elke vaardigheid is compleet en botst niet met een gewone actie.
const GEWOON = ["vooruit", "terug", "renvooruit", "renterug", "schop", "snel", "normaal", "zwaar", "schiet", "verdedig", "uitdagen", "rust"];
for (const id of Object.keys(TRUCVAARDIGHEDEN)) if (VAARDIGHEDEN[id] !== TRUCVAARDIGHEDEN[id]) throw new Error(`truc ${id} heet als een andere vaardigheid`);
for (const [id, V] of Object.entries(VAARDIGHEDEN)) {
  if (GEWOON.includes(id)) throw new Error(`vaardigheid ${id} heet als een gewone actie`);
  if (!V.naam || !(V.kost >= 0) || (!V.set && !(V.afkoel >= 0)) || typeof V.doe !== "function") throw new Error(`vaardigheid ${id} is niet compleet`);
  if (V.set) V.kracht ??= KRACHT[id] ?? 1;       // hoe hard: gemeten door scripts/balans/stel.js
}
export const isVaardigheid = (id) => !!VAARDIGHEDEN[id];
// Het doelwit van een vaardigheid moet zo dichtbij staan (null: geen doelwit nodig).
export const bereikVan = (V, ik) => (V.bereik === null ? null : V.bereik ? V.bereik(ik) : ik.W.bereik);
