// Kopen, verkopen, verven, aantrekken: spel en server gelijk.
import { vulAan, ITEM } from "../../src/spel/winkel.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { MAGIE } from "../../src/data/betovering.js";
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

// ---- betoveren (spel/betoveren.js): één gekochte spreuk per ding, betalen, en alleen als de winkel open is
{
  const S = () => vulAan({ ch: { naam: "H" }, voortgang: { woud: 4, noviomagus: 4, castellum: 4, venen: 5 }, goud: 2000, punten: { aanval: 9 }, soul: { n: 5, t: 0 } });
  const s = S(); handel(s, "koop", { basis: "venen-zwaard-a", gebied: "venen" });
  const x = s.inventaris.find((i) => i.basis === "venen-zwaard-a"), goud = s.goud, scherp = MAGIE.venen.spreuken.find((m) => m.id === "scherp");
  handel(s, "betover", { gebied: "venen", uid: x.uid, spreuk: "gif" });
  if (s.goud !== goud) faal("betover: de eerste spreuk van Wiske is niet gratis");
  handel(s, "betover", { gebied: "venen", uid: x.uid, spreuk: "scherp" });
  const mods = s.inventaris.find((i) => i.uid === x.uid).mods;
  if (s.goud !== goud - scherp.prijs || mods.length !== 1 || mods[0].id !== "scherp") faal("betover: een tweede spreuk kost niet zijn prijs of vervangt de eerste niet");
  const nee = (save, args, m) => { try { handel(save, "betover", args); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
  nee(s, { gebied: "venen", uid: x.uid, spreuk: "scherp" }, "betover: twee keer dezelfde spreuk lukt");
  nee(s, { gebied: "venen", uid: x.uid, spreuk: "taai" }, "betover: een pantserspreuk op een zwaard lukt");
  nee(s, { gebied: "hoogland", uid: x.uid, spreuk: "vurig" }, "betover: een winkel die nog dicht is, betovert toch");
  s.goud = 0; nee(s, { gebied: "venen", uid: x.uid, spreuk: "gif" }, "betover: betoveren zonder geld lukt (gratis kan maar één keer)");
}
