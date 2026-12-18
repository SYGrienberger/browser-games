// Eigenschappen van uitrusting (mods): betoveringen, elementen, eigenschappen van unieke wapens.
// Een exemplaar (zie inventaris.js) heeft een lijstje mods: [{ id: "vurig", kracht: 2 }].
// Een mod kan twee dingen:
//   pas(w, m)              de waarden van het item aanpassen (waarden() in inventaris.js):
//                          w.bonus, w.wapen (schade, delen, krit …), w.pantser (weer, duur …), w.blok
//   haken, in het gevecht  wat er gebeurt als iets gebeurt (strijd.js roept ze aan):
//     beurt({ g, ik, ev })                     aan het begin van je beurt
//     bijRaak({ g, ik, e, ev, doel })          je raakt: e.schade aanpassen of iets extra's doen
//     bijGeraakt({ g, ik, e, ev, aanvaller })  je wordt geraakt
//   ev.push({ type: "mod", wie, mod, tekst }) laat iets zien in het gevecht.
// Een nieuwe mod = een regel in MODS. Meer voorbeelden:
//   scherp:  { naam: "Scherp", tekst: (m) => `+${m.kracht} schade`, pas: (w, m) => { w.wapen.schade = w.wapen.schade.map((v) => v + m.kracht); } },
//   vurig:   { naam: "Vurig", tekst: () => "een derde van de klap is vuur",
//              pas: (w) => { w.wapen.delen = meng(w.wapen.delen, "vuur", 1 / 3); } },   // met een soort "vuur" in SOORTEN
//   dorst:   { naam: "Bloeddorst", tekst: () => "elke treffer geeft je 2 leven", bijRaak: ({ ik }) => { ik.hp = Math.min(ik.maxHp, ik.hp + 2); } },
export const MODS = {
  // de drakentand (missie "draak"): een derde van de klap is vuur, en hij is scherper
  drakenvuur: {
    naam: "Drakenvuur", tekst: () => "een derde van de klap is vuur, +2 schade",
    pas: (w) => { if (!w.wapen) return; w.wapen.delen = meng(w.wapen.delen, "vuur", 1 / 3); w.wapen.schade = w.wapen.schade.map((v) => v + 2); },
  },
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
  for (const m of ik.mods ?? []) MODS[m.id]?.[naam]?.({ g, ik, wie: ik.id, m, ...info });
}
