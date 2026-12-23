// Krijgslisten (set "list", data/moves.js): wat je kunt hangt af van wat je draagt, niet van je wapen.
// Velden: ../vaardigheden.js. Hoe ze eruitzien: schermen/gevecht/animaties/move/.
import { FOCUS, RITME } from "../strijd/getallen.js";

const van = (lijst) => Object.fromEntries(Object.entries(lijst).map(([id, V]) => [id, { set: "list", kenmerken: ["aanval"], anim: "move", ...V }]));
// Rennend erop af: dat gaat niet dwars door iemand heen, en niet met een kapot been.
const vrij = (m) => !m.ik.mank && m.afstand(m.hij) <= Math.min(...m.vijanden().map(m.afstand));
const AF = "Er staat iemand in de weg, of je bent mank";

export const LISTEN = van({
  schildstoot: {
    eis: "metSchild", naam: "Schildstoot", icoon: "schildstoot", kost: 16, afkoel: 4, bereik: () => 1,
    uitleg: "Je ramt je schild in zijn gezicht: duwt een vak weg en verdooft vaak. Een beter schild stoot harder.",
    ai: (m) => (m.hij?.verdoofd ? 0.5 : 3),
    doe: (m) => {
      const e = m.klap(m.hij, { W: { ...m.ik.W, soort: "slag", delen: { stomp: 1 }, breek: 1.2, verdoof: 0.12 }, maal: 0.6 + 0.4 * (1 - m.ik.blok), kans: 0.8, verdoof: 2.5 });
      if (e.raak && m.hij.hp > 0) m.duw(m.hij, 1);
    },
  },
  stormram: {
    kenmerken: ["aanval", "zwaar"],
    eis: "zwaarGepantserd", naam: "Stormram", icoon: "stormram", kost: 22, afkoel: 4, bereik: () => 5, mag: vrij, anders: AF,
    uitleg: "Je stormt tot 5 vakken ver met al je pantser op hem in en beukt hem 2 vakken weg. Hoe langer de aanloop, hoe harder.",
    doe: (m) => {
      const n = m.naar(m.hij), e = m.klap(m.hij, { W: { ...m.ik.W, soort: "slag", delen: { stomp: 1 }, breek: 1.6 }, maal: 0.85 + 0.08 * n, kans: 0.74, zwaar: true });
      if (e.raak && m.hij.hp > 0) m.duw(m.hij, 2);
    },
  },
  schaduwsprong: {
    kenmerken: ["aanval", "snel"],
    eis: "zonderSchild", naam: "Schaduwsprong", kort: "Schaduw", icoon: "schaduw", kost: 20, afkoel: 4, bereik: () => 3, mag: vrij, anders: AF,
    uitleg: "In een flits sta je naast hem, steekt waar het pijn doet en bent 2 vakken terug voor hij het weet. Vaak kritiek.",
    doe: (m) => { m.naar(m.hij); m.klap(m.hij, { W: { ...m.ik.W, krit: m.ik.W.krit + 0.25 }, maal: 0.9, kans: 0.84 }); m.terug(2); },
  },
  pijlenregen: {
    kenmerken: ["aanval", "schiet"],
    eis: "metAfstand", naam: "Regen uit de lucht", kort: "Regen", icoon: "pijlenregen", kost: 18, afkoel: 4, bereik: (ik) => ik.schiet?.bereik ?? 0,
    mag: (m) => m.ik.munitie >= 2 && !m.ik.afkoel?.schiet, anders: "Je hebt twee schoten nodig",
    uitleg: "Twee schoten hoog de lucht in: ze komen neer op iedereen binnen het bereik van je afstandswapen.",
    ai: (m) => 2.5 * m.vijanden(m.ik.schiet?.bereik ?? 0).length,
    doe: (m) => {
      const S = m.ik.schiet, doelen = m.vijanden(S.bereik); m.ik.munitie -= 2;
      if (S.herladen) m.ik.afkoel.schiet = S.herladen + 1;
      for (let i = 0; i < 2; i++) for (const v of doelen) if (v.hp > 0) m.klap(v, { W: S, maal: 1.1, kans: 0.72, schot: { over: m.ik.munitie, vakken: m.afstand(v) } });
    },
  },
  berserkergang: {
    kenmerken: ["publiek"],
    eis: "lichtGekleed", naam: "Berserkergang", kort: "Berserker", icoon: "berserker", kost: 0, afkoel: 4, bereik: null,
    mag: (m) => m.ik.hp > m.ik.maxHp * 0.15, anders: "Dat overleef je niet",
    uitleg: "Je bijt in de rand van de waanzin: het kost wat leven, maar je hebt meteen volle woede en veel uithouding, en je volgende aanval is een combo. Wie vlakbij staat, schrikt zich moe.",
    ai: (m) => ((m.ik.focus ?? 0) >= 2 || (m.ik.reeks ?? 0) >= RITME.combo || m.ik.hp < m.ik.maxHp * 0.25 ? 0 : 2.5),
    doe: (m) => { m.offer(m.ik.maxHp * 0.03); m.ik.focus = FOCUS.max; m.ik.reeks = RITME.combo; m.herstel(m.ik, { sta: 35 }); for (const v of m.vijanden(2)) m.moe(v, 8); m.publiek(10, "Hij is door het dolle heen! Het publiek brult mee."); },
  },
});
