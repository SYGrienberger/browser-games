// Tweegevechten: een tafel met twee teams van één.
import { faal, train } from "./hulp.js";
import { geef } from "../../src/spel/inventaris.js";
import { vulAan } from "../../src/spel/winkel.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";

// ---- tweegevechten: een tafel met twee teams van één, alleen voor de uitgedaagde, begint vanzelf
{
  const RT = await import("../../src/spel/raidtafel.js");
  const { tafelRegels } = await import("../../src/data/modi/raid.regels.js");
  const { uitkomstVan } = await import("../../src/data/gevechten.js");
  const nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof RT.Nee)) throw e; } };
  // iedereen vecht op hetzelfde level (spel/gelijk.js): de sterkere is hier dus wie beter spul heeft
  const speler = (kr, niveau = 0) => { const s = vulAan({ ch: { naam: "S", kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: 4 } }); train(s, { kracht: kr, hp: 3, beh: 2 }); s.aan.wapen = geef(s, "gladius", { niveau }).uid; s.aan.helm = geef(s, "brons", { niveau }).uid; return s; };
  let winA = 0, sterkWint = 0;
  for (let i = 0; i < 200; i++) {
    const T = RT.nieuweTafel("duel", "DUEL1", { alleen: ["u", "v"] });
    nee(() => RT.erbij(T, "w", "Derde"), "een vreemde kan in een tweegevecht");
    RT.erbij(T, "u", "Uitdager");
    if (RT.klaarVoorStart(T)) faal("een tweegevecht begint met één speler");
    RT.erbij(T, "v", "Uitgedaagde");
    if (!RT.klaarVoorStart(T)) faal("een tweegevecht begint niet als beide er zijn");
    const sterk = i % 2 ? "u" : "v", saves = { u: speler(3, sterk === "u" ? 5 : 0), v: speler(3, sterk === "v" ? 5 : 0) };
    const g = RT.begin(T, T.host, saves, 900 + i), r = toeval(i);
    if (T.ids.u !== "a" || T.ids.v !== "b" || g.s.a.team === g.s.b.team) faal("een tweegevecht heeft geen twee teams");
    if (g.s.a.besturing !== "speler" || g.s.b.besturing !== "speler") faal("in een tweegevecht zet de computer voor een speler");
    while (T.fase === "gevecht") { const p = RT.wieAanZet(T, g); if (!p) faal("in een tweegevecht is niemand aan zet"); RT.zet(T, g, p, kiesActie({ ...g, rndAi: r }, T.ids[p])); }
    const ua = RT.uitkomstVoor(T, g, "u"), ub = RT.uitkomstVoor(T, g, "v");
    if (T.uitkomst.winnaar && ua.gewonnen === ub.gewonnen) faal("in een tweegevecht winnen (of verliezen) ze allebei");
    if (uitkomstVan(g, "b").gewonnen !== ub.gewonnen) faal("het scherm van de uitgedaagde ziet een andere uitslag");
    if (ua.gewonnen) winA++;
    if (RT.uitkomstVoor(T, g, sterk).gewonnen) sterkWint++;
  }
  if (sterkWint < 120) faal(`in een tweegevecht wint de sterkere te weinig (${sterkWint}/200)`);
  // de beloning: apart bijgehouden, niet bij je overwinningen
  const s = speler(3), w0 = s.winst ?? 0;
  tafelRegels("duel").verwerk(s, { klaar: true, gewonnen: true }); tafelRegels("duel").verwerk(s, { klaar: true, gewonnen: false });
  if (s.duel.w !== 1 || s.duel.v !== 1 || (s.winst ?? 0) !== w0) faal("tweegevechten tellen niet apart");
  if (tafelRegels("duel").magMee(speler(3)) !== true || tafelRegels("duel").magMee({ ...speler(3), voortgang: { woud: 4, noviomagus: 2 } })) faal("tweegevechten: wie mag meedoen klopt niet");
  console.log(`  tweegevechten: de uitdager wint ${Math.round(winA / 2)}%, de sterkere ${Math.round(sterkWint / 2)}%`);
}
