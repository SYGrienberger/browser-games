// De motor: de baan, naspelen, meer strijders tegelijk en missers.
import { STAD } from "../../src/data/verhaal.js";
import { winkans, nieuw, duel, A, faal, rnd } from "./hulp.js";
import { maakStrijder, tegenStrijder } from "../../src/spel/regels.js";
import { doe, maakGevecht, afstand, opties, FOCUS, trefkans, OPEN } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { vechtwaarden } from "../../src/spel/winkel.js";
import { speelNa, stand } from "../../src/spel/naspel.js";
import { ALLE_MOVES, MOVESETS, leer } from "../../src/spel/moves.js";
import { bouwOpzet } from "../../src/data/gevechten.js";
import { hpVan } from "../../src/spel/tocht.js";
import { halverwege } from "./hulp/ver.js";

// grotere arena's (11 en 13 vakken): gevechten eindigen nog steeds
for (const baan of [11, 13]) console.log(`  nieuwe strijder tegen ${STAD[1].naam} op ${baan} vakken: ${winkans(nieuw, 1, 800, false, baan)}%`);
// rennen en schoppen houden zich aan de baan
{
  const g = duel(A({ naam: "A", x: 1 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 11 }), 13);
  doe(g, "renvooruit"); if (g.s.a.x !== 4) faal(`rennen gaat 3 vakken (staat op ${g.s.a.x})`);
  g.s.a.x = 10; g.s.b.x = 11; g.beurt = "a"; g.rnd = () => 0;
  doe(g, "schop"); if (g.s.b.x !== 12) faal(`schop tegen de muur blijft op de baan (staat op ${g.s.b.x})`);
  for (let i = 0; i < 500; i++) { doe(g, kiesActie(g, g.beurt)); if (g.klaar) break; if (g.s.a.x < 0 || g.s.b.x > 12 || g.s.a.x >= g.s.b.x) { faal("strijders van de baan of door elkaar heen"); break; } }
}
// dezelfde seed en dezelfde acties: precies hetzelfde gevecht (anticheat en raids rusten hierop)
{
  const me = vechtwaarden(nieuw);
  for (let i = 0; i < 50; i++) {
    const g = duel(A({ naam: "A", ...me, x: 1 }), tegenStrijder(STAD[1], { x: 7 }));
    // jij kiest met je eigen toeval (zoals een speler), de tegenstander met de AI van het gevecht
    while (!g.klaar && g.log.length < 600) doe(g, g.beurt === "a" ? kiesActie(g, "a", rnd) : kiesActie(g, "b"));
    const na = speelNa(g.opzet, g.log);
    if (na.fout || stand(na) !== stand(g)) { faal(`naspelen geeft een ander gevecht (${na.fout ?? "andere stand"})`); break; }
    // de server kiest de acties van de tegenstander zelf opnieuw: die in de log doen er niet toe
    const vals = g.log.map((a) => (a.wie === "b" ? { ...a, type: "rust" } : a));
    if (stand(speelNa(g.opzet, vals, { ai: ["b"] })) !== stand(g)) { faal("naspelen met ai volgt de log van de tegenstander"); break; }
    // een andere eigen actie geeft een ander gevecht (of een fout)
    const j = g.log.findIndex((a) => a.wie === "a"), anders = g.log.map((a, k) => (k === j ? { ...a, type: a.type === "rust" ? "uitdagen" : "rust" } : a));
    const nep = speelNa(g.opzet, anders, { ai: ["b"] });
    if (!nep.fout && stand(nep) === stand(g) && i === 0) faal("een vervalste actie valt niet op");
  }
  if (speelNa({ strijders: [A({ x: 1 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 7 })], seed: 5 }, [{ wie: "b", type: "rust" }]).fout == null) faal("een actie van wie niet aan de beurt is wordt geaccepteerd");
}
// meer strijders: twee tegen twee, en een groot monster dat drie vakken inneemt
{
  let klaar = 0;
  for (let i = 0; i < 300; i++) {
    const g = maakGevecht({ baan: 11, seed: i, strijders: [
      A({ naam: "A1", x: 1 }), A({ id: "a2", naam: "A2", wapen: "seax", x: 0 }),
      maakStrijder({ id: "b", team: "b", naam: "B1", x: 9 }), maakStrijder({ id: "b2", team: "b", naam: "B2", wapen: "knots", x: 10 }),
    ] });
    if (g.volgorde.join() !== "a,b,a2,b2") { faal(`beurtvolgorde ${g.volgorde}`); break; }
    let fouten = 0; const gehad = new Set();
    while (!g.klaar && g.log.length < 1500) {
      const ik = g.s[g.beurt];
      if (ik.hp <= 0) { faal("een knock-out strijder is aan de beurt"); fouten++; break; }
      // elke strijder hoogstens één keer per ronde
      const r = `${g.ronde}:${ik.id}`; if (gehad.has(r)) { faal(`${ik.id} twee keer in ronde ${g.ronde}`); fouten++; break; } gehad.add(r);
      const ev = doe(g, kiesActie(g, g.beurt));
      if (ev.some((e) => e.doel && g.s[e.doel].team === g.s[e.wie].team)) { faal("iemand valt zijn eigen team aan"); fouten++; break; }
      const xs = (t) => Object.values(g.s).filter((x) => x.team === t && x.hp > 0).map((x) => x.x);
      const xa = Math.max(-1, ...xs("a")), xb = Math.min(99, ...xs("b"));
      if ((xa >= 0 && xb < 99 && xa >= xb) || xb > 10 && xb < 99) { faal("strijders lopen door de vijand heen of van de baan"); fouten++; break; }
    }
    if (fouten) break;
    if (g.klaar) { klaar++; if (Object.values(g.s).some((x) => x.team !== g.klaar && x.hp > 0)) faal("gewonnen terwijl de ander nog iemand overeind heeft"); }
  }
  if (klaar < 295) faal(`twee tegen twee eindigt maar ${klaar} van de 300 keer`);
  const draak = maakStrijder({ id: "draak", team: "b", naam: "Draak", x: 6, grootte: 3, hp: 400 });
  const a = A({ x: 4 });
  if (afstand(a, draak) !== 2 || afstand(draak, a) !== 2) faal("afstand tot een groot monster klopt niet");
  const g = maakGevecht({ strijders: [a, draak], baan: 9, seed: 3 });
  if (!opties(g, "a").normaal.mag) faal("een speer (bereik 2) raakt een groot monster op 2 vakken niet");
  g.beurt = "draak"; doe(g, "terug"); if (g.s.draak.x !== 6) faal(`een groot monster loopt door de muur (staat op ${g.s.draak.x})`);
}
// ---- missers: focus bouwt op tot de volgende treffer, wie mist staat open, wie verdedigt slaat terug
{
  let focusOp = 0, focusWeg = 0, tegen = 0, openRaak = 0;
  for (let i = 0; i < 300; i++) {
    const g = duel(A({ hp: 60, sta: 60, x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", hp: 60, sta: 60, x: 4 }));
    while (!g.klaar && g.log.length < 400) {
      const wie = g.s[g.beurt], voor = wie.focus ?? 0;
      for (const e of doe(g, kiesActie(g, g.beurt))) {
        if (e.type === "aanval" && !e.raak && e.focus && e.wie === wie.id) { if (e.focus !== Math.min(FOCUS.max, voor + 1)) faal("focus loopt niet op na een misser"); focusOp++; }
        if (e.type === "aanval" && e.raak && e.metFocus) { if (g.s[e.wie].focus) faal("focus blijft na een treffer"); focusWeg++; }
        if (e.type === "tegenaanval") tegen++;
        if (e.type === "aanval" && e.raak && e.open) openRaak++;
      }
    }
  }
  if (!focusOp || !focusWeg || !tegen || !openRaak) faal(`missers doen niets: focus ${focusOp}/${focusWeg}, tegenaanvallen ${tegen}, raak op open ${openRaak}`);
  const g = duel(A({ x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4 })), a = g.s.a, b = g.s.b, k = trefkans(g, a, b, "normaal");
  a.focus = 2; b.open = true;
  if (Math.abs(trefkans(g, a, b, "normaal") - Math.min(0.95, k + 2 * FOCUS.kans + OPEN.kans)) > 1e-9) faal("focus en open tellen niet mee in de trefkans");
  console.log(`  missers: ${focusOp} keer focus erbij, ${focusWeg} treffers met focus, ${tegen} tegenaanvallen, ${openRaak} treffers in een opening`);
}

// levens blijven hele getallen, ook als een geoefende move (level × schade) iemand laat branden of bloeden
{
  let geraakt = 0;
  for (let k = 0; k < 40; k++) {
    const s = halverwege(5 + (k % 5)); for (const id of ALLE_MOVES) { leer(s, id); s.moves.gebruikt[id] = 120; }
    s.moves.gekozen = Array.from({ length: 3 }, (_, i) => MOVESETS.spreuk.moves[(k * 3 + i) % MOVESETS.spreuk.moves.length]);
    const g = maakGevecht(bouwOpzet(s, s.tocht.gebied, k % 3, 77 + k).opzet);
    while (!g.klaar && g.log.length < 1500) {
      geraakt += doe(g, kiesActie(g, g.beurt)).filter((e) => e.type === "gif").length;
      const mis = Object.values(g.s).find((x) => !Number.isInteger(x.hp) || !Number.isInteger(x.sta));
      if (mis) { faal(`${mis.naam} heeft ${mis.hp} leven en ${mis.sta} uithouding: dat hoort een heel getal te zijn`); break; }
    }
  }
  if (!geraakt) faal("de controle op hele levens zag geen gif of brand");
  if (hpVan(100, 12.73) !== 87) faal("een oude wond met cijfers achter de komma geeft geen hele levens");
}
