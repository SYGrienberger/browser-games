// Het balansmodel en de balansstempel.
import { faal, oudeStempel } from "./hulp.js";

// het balansmodel (src/spel/balans.js): een spiegelduel is eerlijk, beter spul of een hoger level wint
// vaker, en de spullenlijst heeft per gebied drie stukken per categorie (de volle controle: scripts/balans.js)
{
  const { strijder, simuleer, set } = await import("../../src/spel/balans.js");
  const { SPULLEN, TRAP } = await import("../../src/data/spullen.js"), { STOFFEN } = await import("../../src/data/stoffen.js"), { PLEKKEN } = await import("../../src/data/kaart.js");
  // de trap: tien gebieden, elk een eigen stof, in de volgorde van de kaart
  if (TRAP.length !== 10 || new Set(TRAP.map((t) => t.stof)).size !== 10 || TRAP.some((t) => !STOFFEN[t.stof])) faal("spullen: de trap heeft niet tien gebieden met elk een eigen stof");
  for (const [id, P] of Object.entries(PLEKKEN)) if (TRAP[P.gebied - 1]?.id !== id) faal(`spullen: gebied ${P.gebied} is op de kaart ${id}, in de trap ${TRAP[P.gebied - 1]?.id}`);
  const z = (o) => strijder({ level: 5, T: 1, wapen: ["zwaard", "A"], ...set("A"), ...o });
  const spiegel = simuleer(z({}), z({}), 1000).winA;
  if (Math.abs(spiegel - 0.5) > 0.05) faal(`balans: spiegelduel ${Math.round(spiegel * 100)}%, moet rond 50% liggen`);
  if (simuleer(z({ T: 2 }), z({}), 1000).winA < 0.56) faal("balans: een tier beter spul moet vaker winnen");
  if (simuleer(z({ level: 15 }), z({}), 1000).winA < 0.6) faal("balans: 10 levels hoger moet vaker winnen");
  for (const [k, rij] of Object.entries(SPULLEN)) if (rij.length !== 10 || rij.some((r) => r.length !== 3)) faal(`spullen: ${k} heeft niet 10 gebieden × 3 stukken`);
}
// de balansstempel: zijn wapens, pantser, items of gevechtsregels veranderd sinds de laatste balansrun?
{
  const { vingerafdruk, leesStempel } = await import("../balans/stempel.js");
  const st = leesStempel(), nu = await vingerafdruk();
  if (st?.vingerafdruk !== nu) oudeStempel("balans: wapens, pantser, items of gevechtsregels zijn veranderd sinds de laatste balansrun. Draai `npm run balans` (docs/balans/README.md) en commit docs/balans/");
}
