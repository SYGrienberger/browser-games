// Samen vechten: samenspel, dekken, helpen, en wie wegloopt.
import { A, faal } from "./hulp.js";
import { maakGevecht, opties, doe } from "../../src/spel/strijd.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { vulAan } from "../../src/spel/winkel.js";
import { stand } from "../../src/spel/naspel.js";

// ---- samen vechten (SAMEN in spel/strijd.js): samenspel, dekken, overeind helpen; en wie wegloopt uit een raid
{
  const { SAMEN, teHelpen } = await import("../../src/spel/strijd.js");
  const ploeg = (o) => ({ ...A({ beh: 60, ...o }), ploeg: true });
  const maak = (seed, o = {}, b = {}) => maakGevecht({ baan: 9, seed, strijders: [ploeg({ x: 3, ...o }), ploeg({ id: "a2", x: 2, ...o }), maakStrijder({ id: "b", team: "b", naam: "B", hp: 9999, sta: 999, x: 4, beh: 60, ...b })] });
  if (opties(maakGevecht({ strijders: [A({ x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4 })], seed: 1 }), "a").dek) faal("alleen vechten heeft de knop dekken");
  // samenspel: wie een bondgenoot net raakte, krijgt meer schade; je eigen treffer telt niet
  let samen = 0, eigen = 0, met = 0, zonder = 0;
  for (let i = 0; i < 400; i++) {
    const g = maak(i, {}, { beh: 0 }), raak = (ev) => ev.find((e) => e.type === "aanval" && e.wie !== "b" && e.raak);
    const e1 = raak(doe(g, { type: "snel", doel: "b" })); g.beurt = "a2"; const e2 = raak(doe(g, { type: "snel", doel: "b" }));
    if (e1?.samen) eigen++;
    if (e2) { if (!!e2.samen !== !!e1) faal("samenspel hangt niet af van de treffer van je bondgenoot"); if (e2.samen) samen++; }
    const s1 = maak(i), s2 = maak(i); s2.s.b.geraakt = "a2";
    met += raak(doe(s2, "normaal"))?.schade ?? 0; zonder += raak(doe(s1, "normaal"))?.schade ?? 0;
  }
  if (!samen || eigen) faal("samenspel telt niet (of ook bij je eigen treffer)");
  if (Math.abs(met / zonder - SAMEN.schade) > 0.05) faal(`samenspel geeft ×${(met / zonder).toFixed(2)} schade`);
  // dekken: de eerste klap op je bondgenoot komt bij jou, geblokt; tot je weer aan de beurt bent
  const g = maak(5, { beh: 0 }); g.beurt = "a2"; doe(g, { type: "dek", doel: "a" });
  g.beurt = "b"; let ev = doe(g, { type: "normaal", doel: "a" });
  if (ev.find((e) => e.type === "opgevangen")?.wie !== "a2" || ev.find((e) => e.type === "aanval")?.doel !== "a2") faal("wie dekt, vangt de klap niet op");
  g.beurt = "a2"; doe(g, "rust"); g.beurt = "b"; ev = doe(g, { type: "normaal", doel: "a" });
  if (ev.some((e) => e.type === "opgevangen")) faal("dekken gaat door na je volgende beurt");
  // helpen: één keer, en alleen wie dichtbij neerligt
  const h = maak(6); h.beurt = "a";
  if (opties(h, "a").help.mag) faal("je kunt iemand helpen die nog staat");
  Object.assign(h.s.a2, { hp: 0, neer: true }); h.s.a2.x = 0;
  if (teHelpen(h, h.s.a)) faal("je kunt iemand helpen die te ver weg ligt");
  h.s.a2.x = 1; doe(h, { type: "help", doel: "a2" });
  if (h.s.a2.hp !== Math.round(h.s.a2.maxHp * SAMEN.hp) || h.s.a2.neer || h.s.a2.x !== h.s.a.x) faal("een bondgenoot staat niet goed op");
  Object.assign(h.s.a2, { hp: 0, neer: true }); if (teHelpen(h, h.s.a)) faal("een bondgenoot staat twee keer op");
  // weggelopen: de computer vecht verder zolang er nog iemand is; wie terugkomt, bestuurt weer zelf
  const RT = await import("../../src/spel/raidtafel.js");
  const sp = () => vulAan({ ch: { naam: "S", kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: 4 } });
  const tafel = () => { const T = RT.nieuweTafel("cohort", "WEGWG"); RT.erbij(T, "p", "P"); RT.erbij(T, "q", "Q"); return [T, RT.begin(T, "p", { p: sp(), q: sp() }, 77, 0)]; };
  { const [T, g] = tafel();
    if (RT.wieAanZet(T, g) !== "p" || !RT.loopWeg(T, g, "p", 0).length || RT.wieAanZet(T, g) !== "q") faal("wie wegloopt uit een raid, houdt de rest op");
    RT.terug(T, "p"); RT.zet(T, g, "q", { type: "verdedig" }, 0); if (T.fase === "gevecht" && RT.wieAanZet(T, g) !== "p") faal("wie terugkomt in een raid, mag niet zelf zetten");
    if (stand(RT.gevechtVan(T)) !== stand(g)) faal("een raid met een wegloper speelt anders na"); }
  { const [T, g] = tafel(), tot = T.tot; RT.los(T, g, "q", 0); if (T.tot !== tot) faal("een ander die wegvalt, kort jouw beurt in");
    RT.los(T, g, "p", 0); if (T.tot !== RT.WEG_MS) faal("wie wegvalt in zijn beurt, houdt de rest te lang op");
    RT.loopWeg(T, g, "p", 0); RT.loopWeg(T, g, "q", 0); if (T.fase !== "gevecht") faal("een raid zonder spelers speelt zichzelf uit"); }
  console.log(`  samen: ${samen} treffers in samenspel, ×${(met / zonder).toFixed(2)} schade`);
}
