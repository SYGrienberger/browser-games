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
// Om hem als betovering te kunnen vinden (spel/buit.js) ook:
//   op       op welke slots hij past; weggelaten: nooit geloot, alleen op een vast item
//   gewicht  hoe vaak ten opzichte van de andere (standaard 1; kleiner = zeldzamer)
//   rol(rnd) wat er geloot wordt, bv. { kracht: 2 }
// Een nieuwe mod = een regel in MODS. Kracht veranderd? `npm run check` test of een betoverd ding niet te sterk is.
const tussen = (a, b) => (rnd) => ({ kracht: a + Math.floor(rnd() * (b - a + 1)) });
const LIJF = ["helm", "pantser", "armen", "benen"];
export const MODS = {
  // de drakentand (missie "draak"): een derde van de klap is vuur, en hij is scherper
  drakenvuur: {
    naam: "Drakenvuur", tekst: () => "een derde van de klap is vuur, +2 schade",
    pas: (w) => { if (!w.wapen) return; w.wapen.delen = meng(w.wapen.delen, "vuur", 1 / 3); w.wapen.schade = w.wapen.schade.map((v) => v + 2); },
  },
  // ---- betoveringen (nog nergens te vinden: data/kisten.js)
  scherp: { naam: "Scherp", op: ["wapen"], rol: tussen(1, 2), tekst: (m) => `+${m.kracht} schade`, pas: (w, m) => { w.wapen.schade = w.wapen.schade.map((v) => v + m.kracht); } },
  vurig: { naam: "Vurig", op: ["wapen"], gewicht: 0.4, tekst: () => "een vijfde van de klap is vuur", pas: (w) => { w.wapen.delen = meng(w.wapen.delen, "vuur", 0.2); } },
  dorst: { naam: "Bloeddorst", op: ["wapen"], gewicht: 0.3, tekst: () => "elke treffer geeft je 1 leven", bijRaak: ({ ik }) => { ik.hp = Math.min(ik.maxHp, ik.hp + 1); } },
  gehard: { naam: "Gehard", op: LIJF, rol: tussen(1, 3), tekst: (m) => `${m.kracht * 10}% steviger`, pas: (w, m) => { if (w.pantser?.houdt) w.pantser.houdt = Math.round(w.pantser.houdt * (1 + m.kracht / 10)); } },
  taai: { naam: "Taai", op: [...LIJF, "schild", "mantel"], rol: tussen(1, 4), tekst: (m) => `+${m.kracht} leven`, pas: (w, m) => { w.bonus.hp = (w.bonus.hp ?? 0) + m.kracht; } },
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
  for (const m of ik.mods ?? []) MODS[m.id]?.[naam]?.({ g, ik, wie: ik.id, m, ...info });
}
