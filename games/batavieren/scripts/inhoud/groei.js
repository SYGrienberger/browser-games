// De proef op de groei: honderden wapens en stukken pantser door de winkel, de tas en het gevecht.
import { proefspullen, hangErbij } from "../../src/data/items/proef.js";
import { keurItem } from "./items.js";
import { inWinkel, vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { toeval } from "../../src/spel/toeval.js";
import { MAX_TAS, geef } from "../../src/spel/inventaris.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { kiesActie } from "../../src/spel/ai.js";
import { MODS } from "../../src/spel/mods.js";

// Past het spel als er heel veel is? We hangen er tijdelijk honderden items bij en gebruiken ze echt.
export function proefGroei(fout) {
  const nieuw = proefspullen(), haalWeg = hangErbij(nieuw);
  try {
    for (const i of nieuw) for (const f of keurItem(i)) fout(`proef: ${f}`);
    const wapens = nieuw.filter((i) => i.slot === "wapen").length;
    if (wapens < 500 || nieuw.length - wapens < 500) fout(`de proef maakt te weinig: ${wapens} wapens, ${nieuw.length - wapens} pantser`);
    if (nieuw.some((i) => !inWinkel({ inventaris: [] }, "noviomagus", i.winkel, i.tab).includes(i))) fout("proef: de winkel laat niet alles zien");
    // hetzelfde model, toch andere waarden
    const zelfde = nieuw.filter((i) => i.look.id === "gladius").map((i) => i.wapen.schade[1]);
    if (new Set(zelfde).size < 5) fout("proef: wapens met hetzelfde model hebben dezelfde waarden");
    // een volle tas past ruim in een save (de server neemt 100 kB aan)
    const s = vulAan({ ch: { naam: "Proef" } }), r = toeval(3);
    while (s.inventaris.length < MAX_TAS) geef(s, nieuw[Math.floor(r() * nieuw.length)].id, { zeldzaam: "legendarisch", mods: [{ id: "scherp", kracht: 2 }, { id: "vurig" }, { id: "dorst" }] });
    const kb = JSON.stringify(s).length / 1000;
    if (kb > 80) fout(`proef: een save met een volle tas is ${Math.round(kb)} kB (de server neemt 100 kB aan)`);
    if (vulAan(structuredClone(s)).inventaris.length !== s.inventaris.length) fout("proef: spullen verdwijnen bij het laden van een volle tas");
    // ermee vechten: elk gevecht loopt af
    for (let i = 0; i < nieuw.length; i += 29) {
      const g = maakGevecht({ baan: 9, seed: i, strijders: ["a", "b"].map((id, k) => {
        const p = vulAan({ ch: { naam: id } });
        for (let j = 0; j < 9; j++) { const it = nieuw[(i + j * 3 + k) % nieuw.length]; p.aan[it.slot] = geef(p, it.id).uid; }
        return maakStrijder({ id, team: id, naam: id, ...vechtwaarden(p, p.aan), x: k ? 6 : 1 });
      }) });
      let n = 0; while (!g.klaar && n++ < 800) doe(g, kiesActie(g, g.beurt));
      if (!g.klaar) fout(`proef: een gevecht met ${nieuw[i].id} eindigt niet`);
    }
    // de beste drie betoveringen samen zijn een voordeel, geen zekere winst
    const kans = (mods) => { let w = 0; const N = 400; for (let i = 0; i < N; i++) { const g = maakGevecht({ baan: 9, seed: i * 77 + 1, strijders: ["a", "b"].map((id, k) => { const p = vulAan({ ch: { naam: id } }); p.aan.wapen = geef(p, "gladius", id === "a" ? { mods } : {}).uid; return maakStrijder({ id, team: id, naam: id, ...vechtwaarden(p, p.aan), x: k ? 6 : 1 }); }) }); let n = 0; while (!g.klaar && n++ < 800) doe(g, kiesActie(g, g.beurt)); if (g.klaar === "a") w++; } return w / N; };
    const kaal = kans([]), los = Object.entries(MODS).filter(([, M]) => M.op?.includes("wapen")).map(([id, M]) => ({ id, ...M.rol?.(() => 0.999) }));
    const drietallen = los.flatMap((a, i) => los.slice(i + 1).flatMap((b, j) => los.slice(i + j + 2).map((c) => [a, b, c])));
    const sterk = Math.max(...drietallen.map(kans)) - kaal;
    if (sterk > 0.35) fout(`een wapen met drie betoveringen wint ${Math.round(sterk * 100)} procentpunt vaker (hoogstens 35)`);
    proefGroei.uitslag = `${wapens} wapens en ${nieuw.length - wapens} stukken pantser erbij: past, volle tas ${Math.round(kb)} kB, de beste drie betoveringen +${Math.round(sterk * 100)}%`;
  } finally { haalWeg(); }
}
