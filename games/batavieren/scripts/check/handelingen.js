// Kopen, verkopen, verven, aantrekken: spel en server gelijk.
import { vulAan, ITEM } from "../../src/spel/winkel.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { faal } from "./hulp.js";
import { heeft } from "../../src/spel/inventaris.js";

// ---- handelingen (spel/handelingen.js): kopen, verkopen, verven, aantrekken; spel en server gelijk
{
  const basis = () => vulAan({ ch: { naam: "H" }, voortgang: { woud: 4, noviomagus: 2 }, goud: 200, soul: { n: 5, t: 0 } });
  const a = basis(), b = basis();
  const reeks = [["koop", { basis: "laarzen", gebied: "woud" }], ["koop", { basis: "seax", gebied: "woud" }]];
  for (const [soort, args] of reeks) { handel(a, soort, args); handel(b, soort, args); }
  if (JSON.stringify(a) !== JSON.stringify(b)) faal("handelingen: twee keer hetzelfde geeft niet dezelfde save (uids?)");
  if (a.goud !== 200 - ITEM.laarzen.prijs - ITEM.seax.prijs || ITEM[a.inventaris.find((x) => x.uid === a.aan.schoenen)?.basis]?.id !== "laarzen") faal("handelingen: kopen rekent of trekt niet goed aan");
  const nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
  nee(() => handel(basis(), "koop", { basis: "hasta", gebied: "woud" }), "handelingen: een stadsitem is in het woud te koop");
  nee(() => handel(vulAan({ goud: 5 }), "koop", { basis: "seax", gebied: "woud" }), "handelingen: kopen zonder geld lukt");
  nee(() => handel(vulAan({ goud: 999 }), "koop", { basis: "hasta", gebied: "noviomagus" }), "handelingen: kopen in een gebied dat nog dicht is lukt");
  nee(() => handel(basis(), "verkoop", { uid: "bestaat-niet" }), "handelingen: iets verkopen dat je niet hebt lukt");
  nee(() => handel(basis(), "draag", { slot: "helm", ref: a.aan.schoenen }), "handelingen: laarzen op je hoofd lukt");
  nee(() => handel(a, "verf", { uid: a.aan.schoenen, veld: "kleur", waarde: "#ff00ff" }), "handelingen: een verf die niet bestaat lukt");
  nee(() => handel(a, "toveren", {}), "handelingen: een onbekende handeling lukt");
  const g0 = a.goud; handel(a, "verkoop", { uid: a.inventaris.find((x) => x.basis === "seax").uid });
  if (!(a.goud > g0) || heeft(a, "seax")) faal("handelingen: verkopen werkt niet");
}
