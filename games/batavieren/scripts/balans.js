// De balansrekenmachine. Draai hem na elke wijziging aan wapens, pantser, schilden, items of
// gevechtsregels (werkwijze: docs/balans/README.md).
//
//   npm run balans                     alles; schrijft docs/balans/{rapport,spullen}.md en, als alles
//                                      klopt, de stempel die scripts/check.js controleert
//   node scripts/balans.js --snel      snelle controle, schrijft niets
//   node scripts/balans.js --tier 10   het model voor een ander gebied, schrijft niets
//   node scripts/balans.js --spullen   alleen de tabel met alle spullen per gebied
//
// Stopt met code 1 als iets buiten de grenzen valt. Uitkomsten zijn vast (vaste seeds).
//
// De hoofdstukken staan in scripts/balans/: uitrusting (1, 2), gedrag (3, 4, 5), items (6),
// afstand (7), sets (8), verbeteren (9), moves (10), combis (11), tover (12) en spullen.
//
//   node scripts/balans.js --sets      alleen hoofdstuk 8 en 9, schrijft niets
//   node scripts/balans.js --moves     alleen hoofdstuk 10 (met --snel: nog sneller), schrijft niets
//   node scripts/balans.js --combis    alleen hoofdstuk 11 (--combis 5: één gebied; met --snel: sneller), schrijft niets
//   node scripts/balans.js --tover     alleen hoofdstuk 12 (spreukkunst en toverkleding), schrijft niets
import fs from "node:fs";
import { SNEL, TIER, p, neemTekst, aantalFouten } from "./balans/schrijf.js";
import { spullen } from "./balans/spullen.js";
import { klappen, iedereen } from "./balans/uitrusting.js";
import { gedrag } from "./balans/gedrag.js";
import { items } from "./balans/items.js";
import { afstand } from "./balans/afstand.js";
import { sets } from "./balans/sets.js";
import { moves } from "./balans/moves.js";
import { combis } from "./balans/combis.js";
import { tover } from "./balans/tover.js";
import { smeden } from "./balans/smeden.js";
import { vingerafdruk, zetStempel } from "./balans/stempel.js";
import { noteer, bewaarUitslagen } from "./geheugen.js";

const VOL = !SNEL && TIER === 1;
if (SNEL) process.env.GEHEUGEN_RUIM = "ja";

if (process.argv.includes("--spullen")) { spullen(); process.exit(0); }

if (process.argv.includes("--sets")) { await sets(); await smeden(); process.exit(aantalFouten() ? 1 : 0); }

if (process.argv.includes("--moves")) { await moves(); process.exit(aantalFouten() ? 1 : 0); }

if (process.argv.includes("--tover")) { await tover(); process.exit(aantalFouten() ? 1 : 0); }

const los = process.argv.indexOf("--combis");
if (los > 0) { await combis(+process.argv[los + 1] || null); process.exit(aantalFouten() ? 1 : 0); }

if (VOL) noteer();
klappen(); iedereen(); gedrag(); await items(); await afstand(); await sets(); await smeden(); await moves(); await combis(); await tover();
const fouten = aantalFouten();
p(fouten ? `✗ ${fouten} controle(s) mislukt` : "OK: de balans klopt binnen de grenzen.");

// alleen de volle run schrijft de rapporten en de stempel
if (VOL) {
  const bewaar = (naam, tekst) => fs.writeFileSync(new URL(`../docs/balans/${naam}`, import.meta.url), tekst);
  bewaar("rapport.md", neemTekst({ stil: true }));
  spullen();
  bewaar("spullen.md", neemTekst());
  if (!fouten) bewaarUitslagen();
  if (!fouten) zetStempel({ vingerafdruk: await vingerafdruk(), let_op: "Gezet door npm run balans. Niet met de hand aanpassen." });
  console.log(fouten ? "Geen stempel: los eerst de fouten op." : "Rapporten en stempel bijgewerkt (docs/balans/).");
}
process.exit(fouten ? 1 : 0);
