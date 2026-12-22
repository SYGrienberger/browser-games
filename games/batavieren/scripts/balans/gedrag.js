// Hoofdstuk 3, 4 en 5: tactiek, uithouding, en de voorsprong door tier en level.
import { levelVoorGebied, TACTIEKEN, strijder, set, simuleer, kost } from "../../src/spel/balans.js";
import { TIER, p, N, tabel, pc, score, n1, eis } from "./schrijf.js";

const L = levelVoorGebied(TIER);
export function gedrag() {
  // ── 3. tactieken ─────────────────────────────────────────────────────────────────────────────
  p("## 3. Tactiek: steeds hetzelfde of afwisselen");
  p();
  p("Twee keer hetzelfde zwaard en leer; alleen de tactiek verschilt. Rij tegen kolom = winstkans van de rij.");
  p();
  {
    const T = Object.keys(TACTIEKEN);
    const mk = (t) => strijder({ level: L, T: TIER, wapen: ["zwaard", "A"], ...set("A"), tactiek: t });
    const R = T.map((a) => T.map((b) => simuleer(mk(a), mk(b), N * 8, 5)));
    tabel(["Tactiek", ...T], T.map((a, i) => [a, ...T.map((b, j) => pc(score(R[i][j])))]));
    const st = T.map((a) => { const r = simuleer(mk(a), mk("slim"), N * 8, 6); return [a, pc(r.trefA), n1(r.raakA), n1(r.rustA), n1(r.beurten)]; });
    tabel(["Tactiek (tegen slim)", "Trefkans", "Treffers", "Keer gerust", "Beurten"], st);
    const i = T.indexOf("slim"), j = T.indexOf("afwisselen");
    for (const t of ["snel", "normaal", "zwaar"]) eis(score(R[j][T.indexOf(t)]) > 0.5, `afwisselen moet het winnen van steeds ${t}`);
    for (const t of T) if (t !== "slim") eis(score(R[i][T.indexOf(t)]) > 0.52, `slim moet het winnen van ${t}`);
  }

  // ── 4. uithouding ────────────────────────────────────────────────────────────────────────────
  p("## 4. Hoeveel uithouding heb je nodig?");
  p();
  p("Winstkans met meer of minder uithouding dan normaal voor je level, tegen dezelfde uitrusting met normale uithouding. Zwaar = hamer B + metaal (veel gewicht), licht = zwaard C + gewatteerd.");
  p();
  {
    const maal = [0.6, 0.8, 1, 1.25, 1.5];
    const bouw = { licht: { wapen: ["zwaard", "C"], ...set("C") }, zwaar: { wapen: ["knots", "B"], ...set("B") } };
    const rijen = Object.entries(bouw).map(([k, b]) => {
      const ref = strijder({ level: L, T: TIER, ...b });
      return [k, n1(ref.maxSta), n1(kost(ref, "normaal")), ...maal.map((m) => pc(score(simuleer(strijder({ level: L, T: TIER, ...b, staMaal: m }), ref, N * 8, 7))))];
    });
    tabel(["Bouw", "Uithouding", "Kost normaal", ...maal.map((m) => `×${String(m).replace(".", ",")}`)], rijen);
    p("Gemiddeld verbruik in een gevecht (slim tegen slim), en hoe vaak je moet rusten:");
    p();
    tabel(["Bouw", "Verbruikt", "Keer gerust"], Object.entries(bouw).map(([k, b]) => { const f = strijder({ level: L, T: TIER, ...b }); const r = simuleer(f, f, N * 8, 8); return [k, n1(r.staA), n1(r.rustA)]; }));
  }

  // ── 5. tier en level ─────────────────────────────────────────────────────────────────────────
  p("## 5. Voorsprong door tier en level");
  p();
  p("Zwaard A + leer tegen hetzelfde, met een tier hoger (beter spul) of 10 levels hoger.");
  p();
  {
    const rijen = [];
    for (let T = 1; T <= 10; T++) {
      const Lt = levelVoorGebied(T);
      const basis = strijder({ level: Lt, T, wapen: ["zwaard", "A"], ...set("A") });
      const tier = T < 10 ? score(simuleer(strijder({ level: Lt, T: T + 1, wapen: ["zwaard", "A"], ...set("A") }), basis, N * 8, 9)) : null;
      const lvl = score(simuleer(strijder({ level: Lt + 10, T, wapen: ["zwaard", "A"], ...set("A") }), basis, N * 8, 10));
      const r = simuleer(basis, basis, N * 4, 11);
      rijen.push([T, Lt, n1(basis.hp), n1(basis.W.schade * basis.krachtMaal), n1(r.raakA), tier == null ? "–" : pc(tier), pc(lvl)]);
      if (tier != null) eis(tier > 0.58 && tier < 0.8, `gebied ${T}: een tier hoger wint ${pc(tier)}, moet tussen 58% en 80% liggen`);
      eis(lvl > 0.55 && lvl < 0.9, `gebied ${T}: 10 levels hoger wint ${pc(lvl)}, moet tussen 55% en 90% liggen`);
    }
    tabel(["Gebied", "Level", "Leven", "Wapenschade", "Treffers per gevecht", "Tier hoger", "10 levels hoger"], rijen);
  }
}
