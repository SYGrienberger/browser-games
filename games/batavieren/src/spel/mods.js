// Eigenschappen van uitrusting (mods): betoveringen, elementen, eigenschappen van unieke wapens.
// Een exemplaar (zie inventaris.js) heeft een lijstje mods: [{ id: "vurig", kracht: 2 }].
// Een mod kan twee dingen:
//   pas(w, m)              de waarden van het item aanpassen (waarden() in inventaris.js):
//                          w.bonus, w.wapen (schade, delen, krit …), w.pantser (weer, duur …), w.blok
//   haken, in het gevecht  wat er gebeurt als iets gebeurt (strijd.js roept ze aan):
//     beurt({ g, ik, ev })                     aan het begin van je beurt
//     actie({ g, ik, ev, type, hij })          na je eigen actie (type: wat je deed, hij: je doelwit)
//     bijRaak({ g, ik, e, ev, doel })          je raakt: e.schade aanpassen of iets extra's doen
//     bijGeraakt({ g, ik, e, ev, aanvaller })  je wordt geraakt
//   ev.push({ type: "mod", wie, mod, tekst }) laat iets zien in het gevecht.
// Om hem als betovering te kunnen vinden (spel/buit.js) ook:
//   op       op welke slots hij past; weggelaten: nooit geloot, alleen op een vast item
//   gewicht  hoe vaak ten opzichte van de andere (standaard 1; kleiner = zeldzamer)
//   rol(rnd) wat er geloot wordt, bv. { kracht: 2 }
// Een nieuwe mod = een regel in MODS. Kracht veranderd? `npm run check` test of een betoverd ding niet te sterk is.
import { vergiftig } from "./strijd/gif.js";
import { BIJZONDER } from "./mods/bijzonder.js";
import { KUNSTEN } from "./mods/kunsten.js";
const tussen = (a, b) => (rnd) => ({ kracht: a + Math.floor(rnd() * (b - a + 1)) });
// een statbonus van m.kracht erbij
const erbij = (stat) => (w, m) => { w.bonus[stat] = (w.bonus[stat] ?? 0) + m.kracht; };
const LIJF = ["helm", "pantser", "armen", "benen"];
export const MODS = {
  ...KUNSTEN,        // de eigen truc van een los episch stuk (mods/kunsten.js)
  ...BIJZONDER,      // alleen op epische en legendarische stukken, en van een set (mods/bijzonder.js)
  // de drakentand (missie "draak"): een derde van de klap is vuur, en hij is scherper
  drakenvuur: {
    naam: "Drakenvuur", tekst: () => "een derde van de klap is vuur, +2 schade",
    pas: (w) => { if (!w.wapen) return; w.wapen.delen = meng(w.wapen.delen, "vuur", 1 / 3); w.wapen.schade = w.wapen.schade.map((v) => v + 2); },
  },
  // ---- betoveringen (te vinden in kisten: data/kisten.js)
  scherp: { naam: "Scherp", op: ["wapen"], rol: tussen(1, 2), tekst: (m) => `+${m.kracht} schade`, pas: (w, m) => { w.wapen.schade = w.wapen.schade.map((v) => v + m.kracht); } },
  vurig: { naam: "Vurig", op: ["wapen", "afstand"], gewicht: 0.4, tekst: () => "een vijfde van de klap is vuur", pas: (w) => { w.wapen.delen = meng(w.wapen.delen, "vuur", 0.2); } },
  // ---- alleen op afstandswapens
  koker: { naam: "Volle koker", op: ["afstand"], rol: tussen(1, 2), tekst: (m) => `+${m.kracht} ${m.kracht === 1 ? "schot" : "schoten"} per gevecht`, pas: (w, m) => { w.wapen.munitie += m.kracht; } },
  zuiver: { naam: "Zuiver", op: ["afstand"], rol: tussen(2, 5), tekst: (m) => `schieten: +${m.kracht}% raak`, pas: (w, m) => { w.wapen.kans = (w.wapen.kans ?? 0) + m.kracht / 100; } },
  // het gif van Moerwortel (Wiske smeert het op je wapen: data/betovering.js; niet te vinden in kisten)
  gif: { naam: "Veengif", tekst: (m) => `een treffer vergiftigt soms: ${m.kracht * 2 + 2} leven per beurt, 2 beurten lang`,
    bijRaak: ({ g, ik, doel, ev, m }) => { if (!doel.gif && g.rnd() < 0.3) vergiftig(doel, ik, 2, m.kracht * 2 + 2, "gif", ev); } },
  // de hamer van Donar (alleen in een kist)
  donder: { naam: "Donderslag", tekst: () => "elke treffer kost je tegenstander 4 uithouding", bijRaak: ({ doel }) => { doel.sta = Math.max(0, doel.sta - 4); } },
  woest: { naam: "Woest", op: ["wapen", "armen"], gewicht: 0.4, rol: () => ({ kracht: 1 }), tekst: (m) => `+${m.kracht} kracht`, pas: erbij("kracht") },
  vlug: { naam: "Vlug", op: ["wapen", "schoenen", "benen", "sieraad"], gewicht: 0.6, rol: () => ({ kracht: 1 }), tekst: (m) => `+${m.kracht} behendigheid`, pas: erbij("beh") },
  adem: { naam: "Lange adem", op: ["schoenen", "mantel", "benen", "sieraad"], rol: tussen(2, 6), tekst: (m) => `+${m.kracht} uithouding`, pas: erbij("sta") },
  ontzag: { naam: "Ontzagwekkend", op: ["helm", "mantel", "sieraad", "schild"], gewicht: 0.7, rol: tussen(1, 2), tekst: (m) => `+${m.kracht} charisma`, pas: erbij("charisma") },
  bezeten: { naam: "Betoverd", op: ["helm", "pantser", "mantel", "sieraad"], gewicht: 0.6, rol: tussen(2, 5), tekst: (m) => `+${m.kracht} spreukkracht`, pas: erbij("spreuk") },
  opjepost: { naam: "Op je post", tekst: () => "heb je minder dan de helft van je leven, dan geeft elke treffer je er 2 terug", bijRaak: ({ ik }) => { if (ik.hp < ik.maxHp / 2) ik.hp += 2; } },
  dorst: { naam: "Bloeddorst", op: ["wapen"], gewicht: 0.3, tekst: () => "elke treffer geeft je 1 leven", bijRaak: ({ ik }) => { ik.hp = Math.min(ik.maxHp, ik.hp + 1); } },
  gehard: { naam: "Gehard", op: LIJF, rol: tussen(1, 3), tekst: (m) => `${m.kracht * 10}% steviger`, pas: (w, m) => { if (w.pantser?.houdt) w.pantser.houdt = Math.round(w.pantser.houdt * (1 + m.kracht / 10)); } },
  taai: { naam: "Taai", op: [...LIJF, "schild", "mantel", "sieraad", "schoenen"], rol: tussen(1, 4), tekst: (m) => `+${m.kracht} leven`, pas: erbij("hp") },
  doornen: { naam: "Doornen", op: ["pantser", "schild"], gewicht: 0.3, tekst: () => "wie je raakt, verliest 1 leven", bijGeraakt: ({ aanvaller }) => { aanvaller.hp = Math.max(1, aanvaller.hp - 1); } },
};

// Een deel van de klap van een andere soort maken: meng({ snij: 1 }, "vuur", 0.3) → { snij: 0.7, vuur: 0.3 }.
export const meng = (delen, soort, deel) => {
  const uit = Object.fromEntries(Object.entries(delen).map(([k, v]) => [k, v * (1 - deel)]));
  uit[soort] = (uit[soort] ?? 0) + deel;
  return uit;
};

// De haken van alle mods van strijder ik uitvoeren (strijd.js). Een haak mag alleen g.rnd gebruiken
// voor toeval (nooit Math.random), anders loopt het naspelen van een gevecht uiteen.
export function haak(g, ik, naam, info) {
  // een betovering op je afstandswapen (van: "afstand") werkt alleen als je schiet, die op je wapen alleen als je slaat
  for (const m of ik.mods ?? []) if (!info.met || !m.van || m.van === info.met) MODS[m.id]?.[naam]?.({ g, ik, wie: ik.id, m, ...info });
}
