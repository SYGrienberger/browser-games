// Spreuken (set "spreuk", data/moves.js): oude krachten uit bos, veen en berg. Ze gaan door je sieraad of je mantel, en
// zijn zo sterk als je wapen: de kracht van de strijder die ze roept. Charisma helpt een beetje mee. Zwaar pantser
// maakt ze duurder (de aanpassing van de set). Velden: ../vaardigheden.js. Beeld: schermen/gevecht/animaties/move/.
// Hier staan er zeven die met de hand gemaakt zijn; de rest zijn recepten, per school een bestand (spreuken/, zie bouw.js).
import { maak } from "./spreuken/bouw.js";
import { RECEPTEN } from "./spreuken/scholen.js";

const gemiddeld = (m) => (m.ik.W.schade[0] + m.ik.W.schade[1]) / 2;
const geest = (ik) => 1 + 0.02 * Math.min(10, Math.max(0, ik.charisma - 4));
// Een spreuk als wapen: jouw schade, maar van een andere soort en met zijn eigen manier om door pantser te gaan.
const tover = (m, delen, rest) => ({ ...m.ik.W, soort: "adem", delen, door: 0.3, breek: 0.5, schild: 0.4, krit: 0.06, verdoof: 0, ...rest });
const van = (lijst) => Object.fromEntries(Object.entries(lijst).map(([id, V]) => [id, { set: "spreuk", kenmerken: ["spreuk"], anim: "move", ...V }]));

const MET_DE_HAND = van({
  vuurbal: {
    school: "noviomagus",
    eis: "metSieraad", naam: "Vuurbal", icoon: "vuur", kost: 20, afkoel: 4, bereik: () => 5,
    uitleg: "Een bal van drakenvuur, tot 5 vakken ver. Wie geraakt wordt, brandt nog twee beurten.",
    doe: (m) => { const e = m.klap(m.hij, { W: tover(m, { vuur: 1 }), maal: 0.7 * geest(m.ik), kans: 0.78 }); if (e.raak) m.gif(m.hij, 2, Math.round(gemiddeld(m) * 0.2), "brand"); },
  },
  bliksemschicht: {
    school: "kust",
    eis: "metSieraad", naam: "Bliksemschicht", kort: "Bliksem", icoon: "bliksem", kost: 22, afkoel: 4, bereik: () => 6,
    uitleg: "De bliksem van Donar, tot 6 vakken ver. Metaal houdt hem niet tegen, en hij springt over op wie er vlakbij staat.",
    ai: (m) => 2 + m.vijanden(6).length / 2,
    doe: (m) => {
      const W = tover(m, { vuur: 0.5, doorboor: 0.5 }, { door: 0.85, krit: 0.1 }), bij = m.vijanden().filter((v) => v !== m.hij && Math.abs(v.x - m.hij.x) <= 2);
      m.klap(m.hij, { W, maal: 0.8 * geest(m.ik), kans: 0.74 });
      for (const v of bij) m.klap(v, { W, maal: 0.5 * geest(m.ik), kans: 0.74 });
    },
  },
  zielendief: {
    school: "dorp",
    eis: "metSieraad", naam: "Zielendief", icoon: "ziel", kost: 20, afkoel: 4, bereik: () => 3,
    uitleg: "Je trekt het leven uit hem, tot 3 vakken ver: de helft van de schade krijg jij erbij.",
    ai: (m) => (m.ik.hp < m.ik.maxHp * 0.85 ? 3 : 1),
    doe: (m) => { const e = m.klap(m.hij, { W: tover(m, { stomp: 1 }), maal: 0.75 * geest(m.ik), kans: 0.76 }); if (e.raak) m.herstel(m.ik, { hp: e.schade * 0.5 }); },
  },
  wintergreep: {
    school: "hoogland",
    eis: "metMantel", naam: "Wintergreep", kort: "Winter", icoon: "winter", kost: 18, afkoel: 4, bereik: () => 4,
    uitleg: "IJs kruipt langs zijn benen omhoog, tot 4 vakken ver: hij wordt mank en raakt uitgeput.",
    doe: (m) => { const e = m.klap(m.hij, { W: tover(m, { stomp: 1 }), maal: 0.85 * geest(m.ik), kans: 0.82, zone: "benen" }); if (e.raak && m.hij.hp > 0) { m.raakt(m.hij, "mank"); m.moe(m.hij, 16); } },
  },
  ravenzwerm: {
    school: "rijn",
    eis: "metMantel", naam: "Ravenzwerm", kort: "Raven", icoon: "raaf", kost: 20, afkoel: 4, bereik: () => 5,
    uitleg: "Drie raven duiken op hem neer, tot 5 vakken ver en om zijn schild heen. Ze pikken in zijn armen: hij slaat slapper.",
    doe: (m) => { let raak = 0; for (let i = 0; i < 3 && m.hij.hp > 0; i++) if (m.klap(m.hij, { W: tover(m, { doorboor: 1 }), maal: 0.27 * geest(m.ik), kans: 0.72, geenBlok: true }).raak) raak++; if (raak && m.hij.hp > 0) m.raakt(m.hij, "zwak"); },
  },
  levenslied: {
    school: "venen",
    kenmerken: ["spreuk", "publiek"],
    eis: "metMantel", naam: "Levenslied", icoon: "blad", kost: 16, afkoel: 6, bereik: null,
    uitleg: "Een oud lied van het bos: jij en je maten vlakbij krijgen leven terug, en gif, bloed en brand houden op.",
    ai: (m) => (m.ik.hp < m.ik.maxHp * 0.7 ? 3.5 : 0),
    doe: (m) => { for (const v of m.vrienden(3)) { m.schoon(v); m.herstel(v, { hp: v.maxHp * 0.14 * geest(m.ik) }); } },
  },
  wortelstrik: {
    school: "venen",
    eis: "lichtGekleed", naam: "Wortelstrik", kort: "Wortels", icoon: "wortel", kost: 20, afkoel: 5, bereik: () => 4,
    uitleg: "Wortels schieten uit de grond, tot 4 vakken ver, en houden hem een beurt vast. Een maat met een bijl hakt hem los. Een reus wordt er alleen moe van.",
    ai: (m) => (m.hij && !m.hij.verdoofd ? 3 : 0),
    doe: (m) => { const e = m.klap(m.hij, { W: tover(m, { stomp: 1 }), maal: 0.65 * geest(m.ik), kans: 0.78, zone: "benen" }); if (!e.raak || e.geblokt || m.hij.hp <= 0) return; if ((m.hij.grootte ?? 1) === 1) m.vast(m.hij, "bijl"); else m.moe(m.hij, 20); },
  },
});

export const SPREUKEN = { ...MET_DE_HAND, ...Object.assign({}, ...Object.entries(RECEPTEN).map(([school, lijst]) => maak(school, lijst))) };
