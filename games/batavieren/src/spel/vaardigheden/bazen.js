// De zestien aanvallen van de raidbazen, vier per baas: wat ze doen. Hoe ze eruitzien staat in spel/baasaanvallen/
// (zelfde id); het gevecht speelt ze groot af (schermen/gevecht/animaties/baas.js). Velden: ../vaardigheden.js.
// baas: van wie hij is. Alle schade rekent met het wapen van de baas (W in data/monsters.js), zodat een sterkere
// versie (een raid met vier spelers) vanzelf harder slaat.
const met = (m, rest) => ({ ...m.ik.W, ...rest });
const gemiddeld = (m) => (m.ik.W.schade[0] + m.ik.W.schade[1]) / 2;
const allen = (m, bereik, f) => { for (const v of m.vijanden(bereik)) if (v.hp > 0) f(v); };
const aantal = (n, maal) => (m) => maal * m.vijanden(n).length;
const VUUR = { delen: { vuur: 1 }, schild: 0.4, breek: 0.5, verdoof: 0 };

const van = (baas, lijst) => Object.fromEntries(Object.entries(lijst).map(([id, V]) => [id, { baas, kenmerken: [], anim: "baas", ...V }]));

export const BAZENVAARDIGHEDEN = {
  ...van("moerwortel", {
    wortelgreep: {
      naam: "Wortelgreep", icoon: "vuist", kost: 16, afkoel: 4, bereik: () => 4,
      uitleg: "Wortels houden je een beurt vast. Een maat met een bijl hakt je los.",
      ai: (m) => (m.hij && !m.hij.verdoofd ? 3 : 0),
      doe: (m) => { const e = m.klap(m.hij, { maal: 0.55, kans: 0.78 }); if (e.raak && !e.geblokt) m.vast(m.hij, "bijl"); },
    },
    gifvuist: {
      naam: "Gifvuist", icoon: "druppel", kost: 18, afkoel: 3, bereik: () => 2,
      uitleg: "Een vuist vol veengif: drie beurten lang verlies je leven.",
      ai: (m) => (m.hij && !m.hij.gif ? 4 : 1),
      doe: (m) => { const e = m.klap(m.hij, { maal: 0.85, kans: 0.75 }); if (e.raak) m.gif(m.hij, 3, Math.round(gemiddeld(m) * 0.25)); },
    },
    moeraskuil: {
      naam: "Moeraskuil", icoon: "voet", kost: 20, afkoel: 4, bereik: () => 2,
      uitleg: "De grond wordt veen voor iedereen tot 2 vakken ver. Zie je hem aankomen: loop weg.",
      ai: aantal(2, 1.8),
      doe: (m) => allen(m, 2, (v) => { const e = m.klap(v, { maal: 0.8, kans: 0.82 }); if (e.raak) m.moe(v, 14); }),
    },
    wegzinken: {
      naam: "Wegzinken", icoon: "rust", kost: 10, afkoel: 5, bereik: () => 5,
      uitleg: "Hij zakt in het veen, komt op krachten en slaat van onder je omhoog.",
      ai: (m) => (m.ik.hp < m.ik.maxHp * 0.7 ? 2.5 : 0.8),
      doe: (m) => { m.herstel(m.ik, { hp: m.ik.maxHp * 0.03, sta: 20 }); m.klap(m.hij, { maal: 0.95, kans: 0.72, geenBlok: true }); },
    },
  }),
  ...van("wadworm", {
    opslokken: {
      naam: "Opslokken", icoon: "roep", kost: 22, afkoel: 4, bereik: () => 3,
      uitleg: "Hij slokt je op en spuugt je uit. Een maat met een zwaard snijdt je eruit.",
      ai: (m) => (m.hij && !m.hij.verdoofd ? 3 : 0.5),
      doe: (m) => { const e = m.klap(m.hij, { maal: 0.95, kans: 0.7, geenBlok: true }); if (e.raak) { m.moe(m.hij, 12); m.vast(m.hij, "zwaard"); } },
    },
    vloedgolf: {
      naam: "Vloedgolf", icoon: "druppel", kost: 22, afkoel: 4, bereik: () => 6,
      uitleg: "De zee rolt over iedereen heen. Wie verdedigt, blijft staan.",
      ai: aantal(6, 1.3),
      doe: (m) => allen(m, 6, (v) => { const e = m.klap(v, { maal: 0.7, kans: 0.88, W: met(m, { delen: { stomp: 1 } }) }); if (e.raak && !e.geblokt && v.hp > 0) m.duw(v, 1); }),
    },
    wurggreep: {
      naam: "Wurggreep", icoon: "vuist", kost: 18, afkoel: 3, bereik: () => 2,
      uitleg: "Zijn staart knijpt de lucht uit je longen: twee keer schade en veel uithouding kwijt.",
      doe: (m) => { for (let i = 0; i < 2 && m.hij.hp > 0; i++) m.klap(m.hij, { maal: 0.5, kans: 0.8, W: met(m, { delen: { stomp: 1 } }) }); if (m.hij.hp > 0) m.moe(m.hij, 18); },
    },
    waterkanon: {
      naam: "Waterkanon", icoon: "druppel", kost: 16, afkoel: 3, bereik: () => 6,
      uitleg: "Een straal zeewater die je drie vakken wegblaast.",
      ai: (m) => (m.vijanden(1).length === 0 ? 4 : 2),
      doe: (m) => { const e = m.klap(m.hij, { maal: 0.75, kans: 0.8, W: met(m, { delen: { stomp: 1 } }) }); if (e.raak && m.hij.hp > 0) m.duw(m.hij, 3); },
    },
  }),
  ...van("nidhogg", {
    duikvlucht: {
      naam: "Duikvlucht", icoon: "voet", kost: 20, afkoel: 3, bereik: () => 6,
      uitleg: "Hij scheert over je heen. Wie verdedigt, bukt op tijd.",
      doe: (m) => m.klap(m.hij, { maal: 1.15, kans: m.hij.verdedigt ? 0.4 : 0.82, zwaar: true }),
    },
    vuurzee: {
      naam: "Vuurzee", icoon: "vuur", kost: 24, afkoel: 4, bereik: () => 4,
      uitleg: "Vuur over de grond, tot 4 vakken ver. Je kleren branden nog twee beurten door.",
      ai: aantal(4, 1.8),
      doe: (m) => { allen(m, 4, (v) => { const e = m.klap(v, { maal: 0.75, kans: 0.85, W: met(m, VUUR) }); if (e.raak) m.gif(v, 2, Math.round(gemiddeld(m) * 0.25), "brand"); }); m.publiek(6, "De grond staat in brand!"); },
    },
    hemelworp: {
      naam: "Hemelworp", icoon: "roep", kost: 24, afkoel: 4, bereik: () => 1,
      uitleg: "Hij grijpt wie naast hem staat en gooit die de lucht in. Blijf op afstand.",
      ai: (m) => (m.vijanden(1).length ? 4 : 0),
      doe: (m) => { const e = m.klap(m.hij, { maal: 1.25, kans: 0.68, geenBlok: true }); if (e.raak && m.hij.hp > 0) m.duw(m.hij, 2); },
    },
    vleugelstorm: {
      naam: "Vleugelstorm", icoon: "ren", kost: 16, afkoel: 4, bereik: () => 4,
      uitleg: "Drie slagen met zijn vleugels: iedereen vliegt achteruit en raakt buiten adem.",
      ai: aantal(2, 1.6),
      doe: (m) => allen(m, 4, (v) => { const e = m.klap(v, { maal: 0.4, kans: 0.9, W: met(m, { delen: { stomp: 1 } }) }); if (e.raak && v.hp > 0) { m.moe(v, 10); m.duw(v, v.verdedigt ? 1 : 3); } }),
    },
  }),
  ...van("magusanus", {
    donderslag: {
      naam: "Donderslag", icoon: "bliksem", kost: 20, afkoel: 3, bereik: () => 3,
      uitleg: "De bliksem springt over op wie naast je staat. Blijf niet bij elkaar.",
      doe: (m) => {
        const buren = m.vijanden().filter((v) => v !== m.hij && Math.abs(v.x - m.hij.x) <= 1);
        m.klap(m.hij, { maal: 1.05, kans: 0.78, W: met(m, { delen: { stomp: 0.5, vuur: 0.5 } }) });
        for (const v of buren) if (v.hp > 0) m.klap(v, { maal: 0.5, kans: 0.7, W: met(m, VUUR) });
      },
    },
    hemelvuur: {
      naam: "Hemelvuur", icoon: "bliksem", kost: 24, afkoel: 4, bereik: () => 6,
      uitleg: "De hemel slaat drie keer in. Wie als dichtste bij hem staat, krijgt er twee.",
      ai: aantal(6, 1.3),
      doe: (m) => { allen(m, 6, (v) => m.klap(v, { maal: 0.6, kans: 0.78, W: met(m, VUUR) })); if (m.hij.hp > 0) m.klap(m.hij, { maal: 0.6, kans: 0.6, W: met(m, VUUR) }); m.publiek(6, "De hemel scheurt open!"); },
    },
    knotsworp: {
      naam: "Knotsworp", icoon: "zwaard", kost: 18, afkoel: 3, bereik: () => 6,
      uitleg: "Heen en terug: twee treffers. Daarna staat hij even open.",
      doe: (m) => { for (let i = 0; i < 2 && m.hij.hp > 0; i++) m.klap(m.hij, { maal: 0.65, kans: 0.72 }); m.ik.open = true; },
    },
    leeuwensprong: {
      naam: "Leeuwensprong", icoon: "vuist", kost: 22, afkoel: 4, bereik: () => 6,
      uitleg: "Hij springt dwars door je schild heen. Na de landing staat hij open.",
      doe: (m) => { m.klap(m.hij, { maal: 1.25, kans: 0.75, zwaar: true, geenBlok: true }); m.ik.open = true; },
    },
  }),
};
