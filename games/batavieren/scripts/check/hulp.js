// Gereedschap voor de controles: vast toeval, een gevecht opzetten, winkansen meten, en een paar strijders
// die net zo ver zijn als een echte speler. faal() meldt een fout; de rest van het bestand draait door.
import { maakStrijder, tegenStrijder } from "../../src/spel/regels.js";
import { XP_VOOR, verdeeld } from "../../src/spel/level.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { vechtwaarden, lookUitrusting, vulAan } from "../../src/spel/winkel.js";
import { bosman, woudTegen, STAD } from "../../src/data/verhaal.js";
import { PROLOOG_SPELER } from "../../src/data/gebied/woud.regels.js";
import { kiesActie } from "../../src/spel/ai.js";
import { REGELS } from "../../src/data/gevechten.js";
import { geef } from "../../src/spel/inventaris.js";
import { plaatsBij } from "../../src/data/plaatsen.js";
import { onthoud } from "../geheugen.js";

let seed = 1;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const faal = (m) => { console.error("✗ " + m); process.exitCode = 1; };
// een stempel die niet meer klopt: een fout, behalve tussendoor (scripts/snel.js)
export const oudeStempel = (m) => (process.env.TUSSENDOOR ? console.log(`  ℹ ${m}`) : faal(m));
// een speler (team a) en een gevecht tussen twee strijders, met een seed uit rnd (zelfde reeks elke keer)
export const A = (o) => maakStrijder({ id: "a", team: "a", naam: "A", ...o });
// een strijder met zoveel punten per stat (en het level dat daarbij hoort)
const KORT = { hp: "gezondheid", beh: "behendigheid", sta: "uithouding" };
export const train = (s, t) => { for (const [k, n] of Object.entries(t)) s.punten[KORT[k] ?? k] = n; s.ervaring = Math.max(s.ervaring, XP_VOOR[1 + verdeeld(s.punten)]); return s; };
export const duel = (a, b, baan = 9) => maakGevecht({ strijders: [a, b], baan, seed: (rnd() * 2 ** 32) >>> 0 });

export function winkans(save, n, N = 1500, naakt = false, baan = 9) {
  const me = vechtwaarden(save, naakt ? {} : save.aan), t = typeof n === "object" ? n : n === "bos" ? bosman(save, (a) => lookUitrusting(save, a)) : typeof n === "string" ? woudTegen(+n.slice(5), save, (a) => lookUitrusting(save, a)) : STAD[n];
  if (n === "bos") Object.assign(me, { hp: Math.min(me.hp, PROLOOG_SPELER.hp), sta: Math.min(me.sta, PROLOOG_SPELER.sta) });
  const wie = () => [A({ naam: "Speler", ...me, x: 1 }), tegenStrijder(t, { x: baan - 2 })];
  const r = onthoud([speel, duel], [wie(), baan, seed], N, () => speel(wie, N, baan));
  if (!r) { faal(`gevecht tegen ${t.naam} eindigt niet`); return 0; }
  seed = r.seed;                  // het toeval gaat verder waar deze reeks ophield, ook als hij uit het geheugen komt
  winkans.beurten = r.mijn / N;
  return Math.round((r.winst / N) * 100);
}
function speel(wie, N, baan) {
  let winst = 0, mijn = 0;
  for (let i = 0; i < N; i++) {
    const g = duel(...wie(), baan);
    let stappen = 0;
    while (!g.klaar && stappen++ < 600) { if (g.beurt === "a") mijn++; doe(g, kiesActie(g, g.beurt)); }
    if (!g.klaar) return null;
    if (g.klaar === "a") winst++;
  }
  return { winst, mijn, seed };
}
export const nieuw = vulAan({});
export const geoefend = vulAan({}); Object.assign(geoefend.aan, { helm: "kap" }); train(geoefend, { kracht: 2 });

// Een strijder die ~400 sestertii heeft uitgegeven moet de centurio aankunnen; voor Ursus moet meer.
export const ervaren = vulAan({});
Object.assign(ervaren.aan, { pantser: "leer", helm: "kap" });
train(ervaren, { kracht: 3, hp: 2, beh: 1 });

// Een soldaat halverwege Castellum: ijzer van de wapenmeester, en een kleine twintig levels.
export const inIJzer = () => {
  const s = vulAan({ ch: { naam: "T" }, voortgang: { woud: 4, noviomagus: 4, castellum: 2 } }); train(s, { aanval: 2, kracht: 5, hp: 5, beh: 3, verdediging: 2 });
  const koop = (id) => geef(s, `castellum-${id}`, { niveau: 2 }).uid;
  return Object.assign(s, { aan: { ...s.aan, pantser: koop("borst-a"), helm: koop("helm-a"), wapen: koop("zwaard-a"), schild: koop("schild-a") } });
};

// de speler staat op de plek van gevecht n (data/plaatsen.js): anders mag hij het niet beginnen
export const opWeg = (save, gebied, n) => { Object.assign(save.tocht, { gebied, plek: plaatsBij(gebied, n) ?? "kamp", val: null }); return save; };

// vrij spel: zo sterk als de baas van het vorige gebied, voorspelbaar en langzaam sterker
export const novio = REGELS.noviomagus;
