// Keurt alle inhoud van het spel (data/): bestaat alles waar iets naar verwijst, en klopt de vorm. Zegt per
// fout wat er ontbreekt en in welk bestand. Duurt een paar tellen; draai hem na elke regel inhoud:
//
//   npm run inhoud               de keuring
//   npm run inhoud -- --kisten   ook: wat er uit elke kist komt, en hoe vaak
//
// scripts/check.js draait hem ook (keurInhoud). De laatste stap is een proef op de groei: 600 wapens en
// 750 stukken pantser door de winkel, de tas, de buit en het gevecht.
import { pathToFileURL } from "node:url";
import { ITEMS, ITEM } from "../src/data/items.js";
import { STOFFEN } from "../src/data/stoffen.js";
import { KISTEN } from "../src/data/kisten.js";
import { MONSTERS } from "../src/data/monsters.js";
import { MISSIES } from "../src/data/missies.js";
import { RAIDS } from "../src/data/raids.js";
import { PLEKKEN } from "../src/data/kaart.js";
import { REGELS } from "../src/data/gevechten.js";
import { LAYERS } from "../src/spel/figuur.js";
import { MODS } from "../src/spel/mods.js";
import { isLeeg } from "../src/spel/inventaris.js";
import { loot, inKist } from "../src/spel/buit.js";
import { toeval } from "../src/spel/toeval.js";
import { keurItems } from "./inhoud/items.js";
import { keurBuit, keurKisten } from "./inhoud/buit.js";
import { keurMonsters, keurKaarten, keurGebieden, keurMissies } from "./inhoud/wereld.js";
import { proefGroei } from "./inhoud/groei.js";

export async function keurInhoud() {
  const fouten = [], fout = (m) => fouten.push(m);
  for (const keur of [keurItems, keurKisten, keurMonsters, keurKaarten, keurGebieden, keurMissies]) keur(fout);
  // de proeven gebruiken de inhoud echt: alleen zinvol als alles bestaat
  for (const proef of [keurBuit, proefGroei]) if (!fouten.length) proef(fout);
  return fouten;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fouten = await keurInhoud();
  for (const f of fouten) console.error("✗ " + f);
  const tel = (o) => Object.keys(o).length;
  console.log(`${ITEMS.filter((i) => !isLeeg(i.id)).length} items, ${tel(STOFFEN)} stoffen, ${tel(MODS)} mods, ${tel(KISTEN)} kisten, ${tel(MONSTERS)} monsters, ${tel(REGELS)} van ${tel(PLEKKEN)} gebieden, ${tel(MISSIES)} missies, ${tel(RAIDS)} raids, ${tel(LAYERS.haar.items)} kapsels`);
  if (proefGroei.uitslag) console.log(`proef: ${proefGroei.uitslag}`);
  if (process.argv.includes("--kisten")) for (const [id, K] of Object.entries(KISTEN)) {
    const N = 200000, r = toeval(1), z = {}, vast = {};
    for (let i = 0; i < N; i++) { const b = loot(id, r); z[b.zeldzaam] = (z[b.zeldzaam] ?? 0) + 1; if (K.vast?.some((V) => V.basis === b.basis)) vast[b.basis] = (vast[b.basis] ?? 0) + 1; }
    const p = (n) => `${((100 * n) / N).toFixed(2)}%`;
    console.log(`${K.naam} (${inKist(K).length} items): ${Object.entries(z).map(([k, n]) => `${k} ${p(n)}`).join(", ")}; vast: ${Object.entries(vast).map(([k, n]) => `${ITEM[k].naam} ${p(n)} (1 op ${Math.round(N / n)})`).join(", ") || "-"}`);
  }
  console.log(fouten.length ? `✗ ${fouten.length} fouten` : "✓ inhoud klopt");
  process.exit(fouten.length ? 1 : 0);
}
