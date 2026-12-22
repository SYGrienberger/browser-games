// Raids: lobby, beurten, de klok, en iedereen ziet hetzelfde gevecht.
import { vulAan } from "../../src/spel/winkel.js";
import { train, faal } from "./hulp.js";
import { geef } from "../../src/spel/inventaris.js";
import { toeval } from "../../src/spel/toeval.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";

// ---- raids (src/spel/raidtafel.js): lobby, beurten, de klok, en iedereen ziet hetzelfde gevecht
{
  const RT = await import("../../src/spel/raidtafel.js");
  const { RAIDS } = await import("../../src/data/raids.js");
  const { stand: st } = await import("../../src/spel/naspel.js");
  const speler = (kr = 4, hp = 4) => { const s = vulAan({ ch: { naam: "S", kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: 4 } }); train(s, { kracht: kr, hp, beh: 2 }); Object.assign(s.aan, { helm: geef(s, "galea").uid, pantser: geef(s, "malien").uid, wapen: geef(s, "hasta").uid }); return s; };
  const nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof RT.Nee)) throw e; } };
  const T = RT.nieuweTafel("draak", "ABCDE");
  RT.erbij(T, "p1", "Een");
  nee(() => RT.begin(T, "p1", {}, 1), "een raid begint met te weinig spelers");
  RT.erbij(T, "p2", "Twee"); RT.erbij(T, "p2", "Twee");
  if (T.spelers.length !== 2) faal("dezelfde speler telt twee keer in de lobby");
  nee(() => RT.begin(T, "p2", {}, 1), "iemand anders dan de host kan de raid beginnen");
  RT.erbij(T, "p3", "Drie"); RT.erbij(T, "p4", "Vier");
  nee(() => RT.erbij(T, "p5", "Vijf"), "een volle raid laat nog iemand toe");
  RT.eraf(T, "p4"); RT.eraf(T, "p1");
  if (T.host !== "p2" || T.spelers.length !== 2) faal("de host gaat niet over als hij weggaat");
  const saves = { p2: speler(), p3: speler() };
  let nu = 1000;
  const g = RT.begin(T, "p2", saves, 4242, nu);
  nee(() => RT.erbij(T, "p6", "Zes"), "na de start kan er nog iemand bij");
  const wie = RT.wieAanZet(T, g);
  nee(() => RT.zet(T, g, wie === "p2" ? "p3" : "p2", { type: "rust" }, nu), "een speler kan zetten als hij niet aan de beurt is");
  // spelen: de spelers kiezen met de AI (eigen toeval), soms laat iemand de tijd verlopen
  const r = toeval(9); let k = 0;
  const kijker = maakGevecht(T.opzet);       // een speler die meekijkt: past de log in volgorde toe
  let gezien = 0;
  const volg = () => { for (; gezien < T.log.length; gezien++) doe(kijker, T.log[gezien]); };
  while (T.fase === "gevecht" && k++ < 3000) {
    volg();
    const p = RT.wieAanZet(T, g);
    if (r() < 0.1) { nu = T.tot; RT.tijdOm(T, g, nu); }
    else RT.zet(T, g, p, kiesActie({ ...g, rndAi: r }, T.ids[p]), nu);
  }
  volg();
  if (T.fase !== "klaar") faal("een raid eindigt niet");
  if (st(kijker) !== st(g) || st(RT.gevechtVan(T)) !== st(g)) faal("een speler ziet een ander raidgevecht dan de server");
  if (RT.tijdOm({ ...T, fase: "gevecht" }, g, nu + 1e9).length) faal("na het einde gaat de klok nog door");
  // balans: spelers zo sterk als na het verhaal van de stad
  const kans = (id, n, N = 300) => {
    let w = 0;
    for (let i = 0; i < N; i++) {
      const sv = Object.fromEntries(Array.from({ length: n }, (_, j) => [`q${j}`, speler()]));
      const t = RT.nieuweTafel(id, "X"); for (const p of Object.keys(sv)) RT.erbij(t, p, p);
      const gg = RT.begin(t, "q0", sv, 500 + i), rr = toeval(i);
      while (t.fase === "gevecht") { const p = RT.wieAanZet(t, gg); RT.zet(t, gg, p, kiesActie({ ...gg, rndAi: rr }, t.ids[p])); }
      if (t.uitkomst.winnaar === "a") w++;
    }
    return Math.round((w / N) * 100);
  };
  const c2 = kans("cohort", 2), c4 = kans("cohort", 4), d2 = kans("draak", 2), d4 = kans("draak", 4);
  console.log(`  raids: de zevende cohort ${c2}% met twee, ${c4}% met vier; Nidhögg ${d2}% met twee, ${d4}% met vier`);
  if (c2 < 35 || c2 > 90 || c4 < 35 || c4 > 92) faal("de raid de zevende cohort is niet in balans");
  if (d2 < 20 || d2 > 75 || d4 < 20 || d4 > 80) faal("de raid Nidhögg is niet in balans");
  for (const [id, R] of Object.entries(RAIDS)) {
    if (!(R.min >= 2 && R.max <= 4 && R.min <= R.max)) faal(`raid ${id}: 2 tot 4 spelers`);
    if (!R.beloning?.goud) faal(`raid ${id} heeft geen beloning`);
  }
}
