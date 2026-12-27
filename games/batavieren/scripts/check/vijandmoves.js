// De spreuken en moves van je tegenstanders (src/data/vijandmoves.js): iedereen kan ze met wat hij draagt, ze gebruiken ze
// echt en kondigen ze aan. En de twee regels die combinaties binnen de perken houden: een move kan pas met een volle
// balk (BEZIELING), en niemand wordt langs een ander getrokken.
import { VERHAAL, pastBij } from "../../src/data/vijandmoves.js";
import { REGELS, bouwOpzet } from "../../src/data/gevechten.js";
import { vrijTegen, maakTegen } from "../../src/data/vrijspel.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { isMove } from "../../src/spel/moves.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { BEZIELING, maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { kiesActie, voornemenTekst } from "../../src/spel/ai.js";
import { halverwege } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const wil = (ok, m) => ok || faal(m), laat = Object.values(REGELS).filter((G) => G.nr >= 4);
let aantal = 0;
for (const G of laat) {
  const V = VERHAAL[G.id], s = halverwege(G.nr);
  wil(V?.length === G.verhaal.length, `${G.id}: vijandmoves heeft ${V?.length} rijen voor ${G.verhaal.length} tegenstanders`);
  G.verhaal.forEach((_, n) => {
    const T = G.tegen(s, n), moves = T.moves ?? [], baas = n === G.verhaal.findLastIndex((_, i) => !G.tegen(s, i).monster);
    if (T.monster) return wil(!moves.length, `${T.naam} is een monster en heeft geen moves nodig`);
    wil(moves.length === (baas ? 2 : 1), `${T.naam} (${G.id}) heeft ${moves.length} moves`);
    for (const id of moves) wil(isMove(id) && pastBij(T, id), `${T.naam} (${G.id}) kan ${id} niet met wat hij draagt (${VAARDIGHEDEN[id]?.eis})`);
    // hij gebruikt ze, na ze aangekondigd te hebben, en houdt de vaardigheid van zijn wapen
    const gedaan = new Set(); let gezien = false; aantal++;
    for (let i = 0; i < 12; i++) {
      const g = maakGevecht(bouwOpzet(s, G.id, n, 500 + i).opzet), b = g.s.b;
      wil(b.vaardigheden.some((v) => !isMove(v)), `${T.naam} (${G.id}) is de vaardigheid van zijn wapen kwijt`);
      while (!g.klaar && g.log.length < 1500) {
        if (g.beurt === "b" && isMove(b.plan?.toon) && voornemenTekst(b.plan)?.includes(VAARDIGHEDEN[b.plan.toon].naam.toLowerCase())) gezien = true;
        const a = kiesActie(g, g.beurt); if (g.beurt === "b" && moves.includes(a.type)) gedaan.add(a.type); doe(g, a);
      }
    }
    for (const id of moves) wil(gedaan.has(id), `${T.naam} (${G.id}) gebruikt ${id} nooit`);
    wil(gezien, `${T.naam} (${G.id}) kondigt zijn moves niet aan`);
  });
  for (const B of [0, 1, 2, 3, 4].flatMap((n) => G.ploeg(s, n)?.bondgenoten ?? [])) wil(!B.moves, `${B.naam} vecht mee en heeft moves`);
  // vrij spel: niet iedereen, wel van alles, en de rest van de tegenstander blijft wie hij was
  const lijst = Array.from({ length: 60 }, (_, p) => vrijTegen({ vrij: { [G.id]: { w: 0, p } } }, G)), met = lijst.filter((T) => T.moves);
  wil(met.length > 6 && met.length < 32 && new Set(met.flatMap((T) => T.moves)).size >= 4, `${G.id}: in het vrije spel heeft ${met.length} van de 60 een spreuk`);
  for (const T of met) wil(T.moves.every((id) => pastBij(T, id)), `${G.id}: ${T.naam} kan ${T.moves} niet`);
  wil(lijst.every((T, p) => { const { moves, ...rest } = T; return JSON.stringify(rest) === JSON.stringify(maakTegen(G, 0, p)); }), `${G.id}: een spreuk verandert meer dan de spreuk`);
}
const wie = (id, team, x, rest = {}) => maakStrijder({ id, team, naam: id, hp: 300, sta: 200, x, ...rest });
{ // zonder bezieling geen move; raak slaan vult de balk, een move maakt hem leeg, voor al je moves, en niet voor de vaardigheid van je wapen
  const g = maakGevecht({ baan: 9, seed: 5, strijders: [wie("a", "a", 3, { vaardigheden: ["flits", "vuurbal", "voorouders"], beh: 12 }), wie("b", "b", 4, { hp: 3000 })] });
  let raak = 0; wil(opties(g, "a").flits.mag, "de vaardigheid van je wapen hoort geen bezieling te vragen");
  for (let i = 0; i < 60 && !opties(g, "a").vuurbal.mag; i++) { wil(!opties(g, "a").voorouders.mag, "de ene move kan eerder dan de andere"); g.s.a.sta = 200; const ev = doe(g, "snel"); if (ev.some((e) => e.type === "aanval" && e.wie === "a" && e.raak && !e.tegen)) raak++; g.s.b.x = 4; doe(g, "rust"); }
  wil(opties(g, "a").vuurbal.mag && raak >= BEZIELING.vol / BEZIELING.hard && raak <= BEZIELING.vol, `de balk was vol na ${raak} treffers`);
  const e = doe(g, "vuurbal").find((x) => x.type === "aanval"), o = opties(g, "a"); wil(!o.vuurbal.mag && !o.voorouders.mag && g.s.a.bezieling === (e.raak ? 0 : BEZIELING.mis), "na een move hoort de balk leeg te zijn");
}
for (let seed = 1; seed <= 30; seed++) { // trekken: b staat achter zijn maat c, en a trekt hem niet langs c; ook niet andersom
  const g = maakGevecht({ baan: 12, seed, strijders: [wie("a", "a", 1, { vaardigheden: ["harpoen"] }), wie("b", "b", 5), wie("a2", "a", 4)] });
  g.s.a.bezieling = BEZIELING.vol; doe(g, { type: "harpoen", doel: "b" }); wil(g.s.b.x > g.s.a2.x, "een harpoen trekt iemand langs je maat heen");
}
console.log(`  ${aantal} tegenstanders met eigen moves, vanaf gebied 4`);
