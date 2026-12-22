// Vaardigheden, fases van bazen en de draak.
import { WAPENSOORTEN, maakStrijder, tegenStrijder } from "../../src/spel/regels.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { faal, A, train } from "./hulp.js";
import { MONSTERS } from "../../src/data/monsters.js";
import { STAD, WOUD } from "../../src/data/verhaal.js";
import { maakGevecht, opties, doe } from "../../src/spel/strijd.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { kiesActie } from "../../src/spel/ai.js";

// vaardigheden: bestaan, kosten uithouding en koelen af; bazen wisselen van fase; de draak
{
  for (const [cat, l] of Object.entries(WAPENSOORTEN)) for (const v of l) if (!VAARDIGHEDEN[v]) faal(`wapensoort ${cat} heeft een onbekende vaardigheid ${v}`);
  for (const T of [...Object.values(MONSTERS), ...STAD, ...WOUD]) for (const v of [...(T?.vaardigheden ?? []), ...(T?.fases ?? []).flatMap((f) => f.vaardigheden ?? [])]) if (!VAARDIGHEDEN[v]) faal(`${T.naam} heeft een onbekende vaardigheid ${v}`);
  const g = maakGevecht({ seed: 7, strijders: [A({ wapen: "framea", x: 2, beh: 40 }), maakStrijder({ id: "b", team: "b", naam: "B", hp: 999, x: 5 })] });
  if (!opties(g, "a").doorsteek?.mag) faal("doorsteek (bereik 3) mag niet op 3 vakken");
  const sta = g.s.a.sta, ev = doe(g, { type: "doorsteek", doel: "b" });
  if (ev[0]?.type !== "vaardigheid" || !ev.some((e) => e.type === "aanval")) faal("een vaardigheid geeft geen gebeurtenissen");
  if (g.s.a.sta >= sta) faal("een vaardigheid kost geen uithouding");
  doe(g, "verdedig");
  let n = 0; while (!opties(g, "a").doorsteek.mag && n < 10) { doe(g, "verdedig"); doe(g, "verdedig"); n++; }
  if (n !== VAARDIGHEDEN.doorsteek.afkoel) faal(`doorsteek koelt ${n} beurten af in plaats van ${VAARDIGHEDEN.doorsteek.afkoel}`);
  // Ursus: onder 35% leven één keer een nieuwe fase
  const u = maakGevecht({ seed: 1, strijders: [A({ kracht: 60, beh: 60, x: 3 }), tegenStrijder(STAD.at(-1), { x: 4 })] }), kr = u.s.b.kracht;
  let fases = 0;
  for (let i = 0; i < 60 && !u.klaar; i++) { u.beurt = "a"; u.s.a.sta = 99; fases += doe(u, "snel").filter((e) => e.type === "fase").length; if (u.s.b.hp > 0) u.s.b.hp = Math.max(u.s.b.hp, 1); }
  if (fases !== 1 || u.s.b.kracht !== kr + 2 || !u.s.b.vaardigheden.includes("brul")) faal(`Ursus wisselt ${fases} keer van fase`);
  // de draak: alleen haast niet te doen, met z'n tweeën (een raid) wel; hij schopt nooit
  const sterk = vulAan({}); Object.assign(sterk.aan, { pantser: geef(sterk, "malien").uid, helm: geef(sterk, "galea").uid, wapen: geef(sterk, "hasta").uid }); train(sterk, { kracht: 5, hp: 6, beh: 4 });
  const vw = vechtwaarden(sterk), D = MONSTERS.draak;
  let solo = 0, duo = 0, schopt = false;
  for (let i = 0; i < 400; i++) {
    for (const [team, tel] of [[[A({ ...vw, x: 1 })], "solo"], [[A({ ...vw, x: 1 }), A({ ...vw, id: "a2", x: 0 })], "duo"]]) {
      const d = maakGevecht({ baan: 11, seed: i * 2 + (tel === "duo"), strijders: [...team, tegenStrijder(D, { id: "draak", x: 7 })] });
      while (!d.klaar && d.log.length < 900) { const ev = doe(d, kiesActie(d, d.beurt)); schopt ||= ev.some((e) => e.type === "schop" && e.wie === "draak"); }
      if (d.klaar === "a") tel === "solo" ? solo++ : duo++;
    }
  }
  solo = Math.round(solo / 4); duo = Math.round(duo / 4);
  console.log(`  sterke strijder met hasta tegen ${D.naam}: alleen ${solo}%, met z'n tweeën ${duo}%`);
  if (schopt) faal("de draak schopt");
  if (solo > 35) faal("de draak is alleen te makkelijk");
  if (duo < solo + 20) faal("met z'n tweeën helpt te weinig tegen de draak");
}
