// Moves van de stille broeders (set "monnik", data/moves.js): vechten met het lijf, beter met behendigheid. Ze tellen
// als vechtkunst (kenmerk "martiaal"). Velden: ../vaardigheden.js.
// Hoe hard: een stoot met de hand, of een deel van je wapen als dat meer is (zo groeien ze mee met de gebieden).
const LIJF = { soort: "steek", schade: [4, 7], bereik: 1, delen: { stomp: 1 }, door: 0.1, breek: 0.6, schild: 0.15, krit: 0.06, verdoof: 0.08 };
const DEEL = 0.64;
export const lijf = (ik, rest) => ({ ...LIJF, schade: LIJF.schade.map((v, i) => Math.max(v, ik.W.schade[i] * DEEL)), ...rest });
export const lenig = (ik) => 1 + 0.03 * Math.min(6, Math.max(0, ik.beh - 4));

const van = (lijst) => Object.fromEntries(Object.entries(lijst).map(([id, V]) => [id, { set: "monnik", eis: "lichtGekleed", bereik: () => 1, ...V }]));

export const OPENHAND = van({
  handpalm: {
    kenmerken: ["aanval", "snel", "martiaal"],
    naam: "Handpalmstoot", kort: "Handpalm", icoon: "vuist", kost: 12, afkoel: 2, anim: "snel",
    uitleg: "Een stoot met de open hand: duwt een vak weg en slaat de adem uit je tegenstander.",
    doe: (m) => { const e = m.klap(m.hij, { W: lijf(m.ik), maal: 1.05 * lenig(m.ik), kans: 0.86 }); if (e.raak && m.hij.hp > 0) { m.moe(m.hij, 8); m.duw(m.hij, 1); } },
  },
  wervelschop: {
    kenmerken: ["schop", "martiaal"],
    naam: "Wervelschop", kort: "Werveltrap", icoon: "voet", kost: 18, afkoel: 3, anim: "schop",
    uitleg: "Een draaiende trap die iedereen naast je raakt en twee vakken wegslaat.",
    ai: (m) => 2 * m.vijanden(1).length,
    doe: (m) => { for (const v of m.vijanden(1)) { const e = m.klap(v, { W: lijf(m.ik), maal: 1.35 * lenig(m.ik), kans: 0.74 }); if (e.raak && v.hp > 0) m.duw(v, 2); } m.publiek(4, "Een wervelschop! Het publiek joelt."); },
  },
  drukpunt: {
    kenmerken: ["aanval", "martiaal"],
    naam: "Drukpunt", icoon: "duim", kost: 16, afkoel: 4, anim: "snel",
    uitleg: "Twee vingers op precies de goede plek: weinig schade, maar vaak verdoofd en uitgeput.",
    ai: (m) => (m.hij && !m.hij.verdoofd ? 2.5 : 0.5),
    doe: (m) => { const e = m.klap(m.hij, { W: lijf(m.ik, { door: 0.6 }), maal: 0.65 * lenig(m.ik), kans: 0.8, verdoof: 4, geenBlok: true }); if (e.raak) m.moe(m.hij, 16); },
  },
  vuistenregen: {
    kenmerken: ["aanval", "snel", "martiaal"],
    naam: "Vuistenregen", kort: "Vuisten", icoon: "vuisten", kost: 22, afkoel: 4, anim: "snel",
    uitleg: "Drie snelle stoten achter elkaar. Hoe leniger je bent, hoe harder.",
    doe: (m) => { for (let i = 0; i < 3 && m.hij.hp > 0; i++) m.klap(m.hij, { W: lijf(m.ik), maal: 0.5 * lenig(m.ik), kans: 0.78 }); },
  },
  ijzerenadem: {
    kenmerken: ["rust", "martiaal"],
    naam: "IJzeren adem", kort: "Adem", icoon: "rust", kost: 0, afkoel: 5, anim: "normaal", bereik: null,
    uitleg: "Een diepe, rustige ademhaling: veel uithouding terug en wat leven.",
    ai: (m) => (m.ik.sta < m.ik.maxSta * 0.4 ? 4 : 0.2),
    doe: (m) => { m.herstel(m.ik, { sta: 22 + 2 * m.ik.beh, hp: m.ik.maxHp * 0.08 + m.ik.beh }); m.publiek(3, "Doodstil staat hij daar. Het publiek houdt de adem in."); },
  },
});
