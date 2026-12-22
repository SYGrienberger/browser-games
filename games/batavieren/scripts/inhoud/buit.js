// Buit: dezelfde worp geeft hetzelfde ding, de kansen kloppen, en alleen de server opent een kist.
import { KISTEN } from "../../src/data/kisten.js";
import { loot, inKist } from "../../src/spel/buit.js";
import { toeval } from "../../src/spel/toeval.js";
import { REGELS } from "../../src/data/gevechten.js";
import { MODS } from "../../src/spel/mods.js";
import { ITEM } from "../../src/data/items.js";
import { ZELDZAAM } from "../../src/spel/inventaris.js";
import { LAYERS } from "../../src/spel/figuur.js";
import { vulAan } from "../../src/spel/winkel.js";
import { Nee, handel } from "../../src/spel/handelingen.js";

// Buit: dezelfde worp geeft hetzelfde ding, de kansen kloppen, en alleen de server (met toeval) opent een kist.
export function keurBuit(fout) {
  for (const [id, K] of Object.entries(KISTEN)) {
    if (JSON.stringify(loot(id, toeval(5))) !== JSON.stringify(loot(id, toeval(5)))) fout(`kist ${id}: dezelfde worp geeft iets anders`);
    const N = 20000, r = toeval(1), tel = {}, som = Object.values(K.kans).reduce((a, b) => a + b, 0);
    for (let i = 0; i < N; i++) { const b = loot(id, r); tel[b.zeldzaam] = (tel[b.zeldzaam] ?? 0) + 1; if (b.mods.some((m) => !MODS[m.id])) fout(`kist ${id} geeft een onbekende mod`); }
    const vast = (K.vast ?? []).reduce((t, V) => t + V.kans, 0);
    for (const [z, k] of Object.entries(K.kans)) if (Math.abs((tel[z] ?? 0) / N - k / som) > 0.015 + vast) fout(`kist ${id}: ${z} valt ${(tel[z] ?? 0) / N}, hoort ${k / som}`);
  }
  const id = Object.keys(KISTEN)[0], s = vulAan({ ch: { naam: "B" } }), nee = (f, m) => { try { f(); fout(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
  nee(() => handel(s, "open", { kist: id }, 0, toeval(1)), "een kist openen die je niet hebt lukt");
  s.kisten.push(id);
  let mag = false; try { handel(s, "open", { kist: id }); mag = true; } catch { /* zo hoort het */ }
  if (mag) fout("een kist gaat open zonder toeval van de server");
  const n = s.inventaris.length, { exemplaar: x } = handel(s, "open", { kist: id }, 0, toeval(1));
  if (s.kisten.length || s.inventaris.length !== n + 1 || !s.inventaris.includes(x)) fout("een kist openen geeft niet precies één ding");
}

// Betoveringen en kisten: bestaat alles waar ze naar verwijzen?
export function keurKisten(fout) {
  for (const [id, M] of Object.entries(MODS)) {
    if (!M.naam || typeof M.tekst?.({ id, ...M.rol?.(() => 0.5) }) !== "string") fout(`mod ${id}: naam of tekst(m) ontbreekt (spel/mods.js)`);
    for (const s of M.op ?? []) if (!LAYERS[s]) fout(`mod ${id}: op slot "${s}" bestaat niet`);
  }
  for (const g of Object.keys(REGELS)) {
    const n = Object.values(KISTEN).filter((K) => K.gebied === g).length;
    if (n !== 1) fout(`gebied ${g} heeft ${n} kisten met "gebied: ${g}" (data/kisten.js), hoort er 1`);
  }
  for (const [id, K] of Object.entries(KISTEN)) {
    if (!K.naam) fout(`kist ${id} heeft geen naam`);
    if (!inKist(K).length) fout(`kist ${id} is leeg: "uit" vindt geen enkel item`);
    for (const z of Object.keys(K.kans)) if (!ZELDZAAM[z]) fout(`kist ${id}: zeldzaamheid "${z}" bestaat niet`);
    for (const V of K.vast ?? []) {
      if (!ITEM[V.basis]) fout(`kist ${id}: item "${V.basis}" bestaat niet`);
      if (!(V.kans > 0 && V.kans < 1)) fout(`kist ${id}: de kans op ${V.basis} moet tussen 0 en 1 liggen`);
      for (const m of V.mods ?? []) if (!MODS[m.id]) fout(`kist ${id}: mod "${m.id}" bestaat niet`);
    }
  }
}
