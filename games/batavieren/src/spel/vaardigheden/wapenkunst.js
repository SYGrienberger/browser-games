// Wapenkunsten (set "wapenkunst", data/moves.js): één kunst per soort wapen. Alles rekent met je eigen wapen.
// Velden: ../vaardigheden.js. Hoe ze eruitzien: spel/aanvallen/kunsten.js en schermen/gevecht/animaties/move/.
const gemiddeld = (m) => (m.ik.W.schade[0] + m.ik.W.schade[1]) / 2;
const van = (lijst) => Object.fromEntries(Object.entries(lijst).map(([id, V]) => [id, { set: "wapenkunst", kenmerken: ["aanval"], anim: "move", ...V }]));

export const WAPENKUNST = van({
  speerdans: {
    eis: "speer", naam: "Speerdans", icoon: "speerdans", kost: 18, afkoel: 3, bereik: () => 2,
    uitleg: "Je speer draait om je heen: raakt iedereen tot 2 vakken ver en jaagt ze een vak achteruit.",
    ai: (m) => 2.5 * m.vijanden(2).length,
    doe: (m) => { for (const v of m.vijanden(2)) { const e = m.klap(v, { maal: 1.3, kans: 0.84 }); if (e.raak && v.hp > 0) m.duw(v, 1); } },
  },
  bloedhaal: {
    eis: "zwaard", naam: "Bloedhaal", icoon: "bloedhaal", kost: 18, afkoel: 4,
    uitleg: "Een lange haal die niet dichtgaat: na de klap verliest de ander drie beurten lang bloed.",
    ai: (m) => (m.hij?.gif ? 1 : 3),
    doe: (m) => { const e = m.klap(m.hij, { maal: 1.05, kans: 0.8 }); if (e.raak && !e.geblokt) m.gif(m.hij, 3, Math.round(gemiddeld(m) * 0.3), "bloed"); },
  },
  aardbeving: {
    kenmerken: ["aanval", "zwaar"],
    eis: "knots", naam: "Aardbeving", icoon: "aardbeving", kost: 24, afkoel: 4, bereik: () => 3,
    uitleg: "Je wapen slaat op de grond: iedereen tot 3 vakken ver krijgt de schok, raakt mank en verliest uithouding. Een schild helpt niet.",
    ai: (m) => 2.5 * m.vijanden(3).length,
    doe: (m) => { for (const v of m.vijanden(3)) { const e = m.klap(v, { maal: 0.75, kans: 0.85, zone: "benen", geenBlok: true }); if (e.raak && v.hp > 0) { m.raakt(v, "mank"); m.moe(v, 10); } } m.publiek(5, "De grond schudt! Het publiek grijpt zich vast."); },
  },
  bijlworp: {
    eis: "bijl", naam: "Bijlworp", icoon: "bijlworp", kost: 20, afkoel: 4, bereik: () => 4,
    uitleg: "Je bijl vliegt tot 4 vakken ver en komt weer terug: hij kan heen en terug raken.",
    doe: (m) => { m.klap(m.hij, { maal: 0.72, kans: 0.75 }); if (m.hij.hp > 0) m.klap(m.hij, { maal: 0.4, kans: 0.7 }); },
  },
});
