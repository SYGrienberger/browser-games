// Missies en overleven.
import fs from "node:fs";
import { vulAan, ITEM } from "../../src/spel/winkel.js";
import { faal, novio, train } from "./hulp.js";
import { MODS } from "../../src/spel/mods.js";
import { waarden, geef } from "../../src/spel/inventaris.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { bouwOpzet } from "../../src/data/gevechten.js";
import { kiesActie } from "../../src/spel/ai.js";

// missies en overleven (data/missies.js, data/modi/)
{
  const { MISSIES } = await import("../../src/data/missies.js");
  const { golfVijanden } = await import("../../src/data/modi/golven.js");
  const fs2 = fs.readFileSync(new URL("../../src/data/gebieden.js", import.meta.url), "utf8");
  for (const [id, M] of Object.entries(MISSIES)) {
    const p = M.ploeg(vulAan({}));
    if (!p.vijanden?.length || !fs2.includes(`gebied/${M.gebied}.js`)) faal(`missie ${id} heeft geen vijanden of geen bestaand gebied`);
    if (M.beloning?.item && !ITEM[M.beloning.item.basis]) faal(`missie ${id} geeft een onbekend item`);
    for (const m of M.beloning?.item?.mods ?? []) if (!MODS[m.id]) faal(`missie ${id} geeft een onbekende mod ${m.id}`);
  }
  const tand = waarden({ uid: "drakentand", basis: "drakentand", mods: [{ id: "drakenvuur" }] }).wapen;
  if (Math.abs((tand.delen.vuur ?? 0) - 1 / 3) > 1e-9) faal("de drakentand heeft geen vuur");
  const G = novio;
  if (golfVijanden(G, 4).length !== 2 || golfVijanden(G, 3).length !== 1) faal("elke vierde golf zijn er geen twee");
  if (golfVijanden(G, 9)[0].stats.hp <= golfVijanden(G, 1)[0].stats.hp) faal("latere golven zijn niet sterker");
  if (JSON.stringify(golfVijanden(G, 5)) !== JSON.stringify(golfVijanden(G, 5))) faal("een golf is niet elke keer dezelfde");
  // winkansen van de missies met een speler die net zover is
  const kans = (id, save, N = 400) => {
    const M = MISSIES[id]; let w = 0;
    // precies zoals het spel en de server een gevecht opzetten (data/gevechten.js)
    for (let i = 0; i < N; i++) {
      const g = maakGevecht(bouwOpzet(save, M.gebied, { modus: "missie", id }, 777 + i).opzet);
      while (!g.klaar && g.log.length < 1500) doe(g, kiesActie(g, g.beurt));
      if (g.klaar === "a") w++;
    }
    return Math.round((w / N) * 100);
  };
  const eindWoud = vulAan({ ch: { naam: "T" } }); train(eindWoud, { kracht: 2, hp: 1 }); Object.assign(eindWoud.aan, { helm: geef(eindWoud, "kap").uid, pantser: geef(eindWoud, "leer").uid });
  const kampioen = vulAan({ ch: { naam: "T" } }); train(kampioen, { kracht: 4, hp: 4, beh: 2 }); Object.assign(kampioen.aan, { helm: geef(kampioen, "galea").uid, pantser: geef(kampioen, "malien").uid, wapen: geef(kampioen, "hasta").uid });
  const r = kans("rovers", eindWoud), l = kans("legioen", kampioen), d = kans("draak", kampioen);
  console.log(`  missies: rovers ${r}% (na het woud), twee tegen twee ${l}% en de draak ${d}% (als kampioen, met bondgenoot)`);
  if (r < 25 || r > 85) faal("de missie rovers is niet in balans");
  if (l < 35 || l > 90) faal("de missie twee tegen twee is niet in balans");
  if (d < 15 || d > 70) faal("de draak (met Ursus) is niet in balans");
}
