// Keurt de wereld: monsters en bazen, gebieden met hun winkels, missies en raids.
import fs from "node:fs";
import { ITEM, ITEMS } from "../../src/data/items.js";
import { LAYERS } from "../../src/spel/figuur.js";
import { STOFFEN } from "../../src/data/stoffen.js";
import { WAPENS } from "../../src/spel/regels.js";
import { KISTEN } from "../../src/data/kisten.js";
import { MODELLEN } from "../../src/spel/modellen.js";
import { BREINEN } from "../../src/spel/ai.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { PLEKKEN, PADEN, KAART } from "../../src/data/kaart.js";
import { KAARTEN, routeIn, plaatsBij } from "../../src/data/plaatsen.js";
import { REGELS } from "../../src/data/gevechten.js";
import { KOKS } from "../../src/data/koks.js";
import { KOKPRAAT, KOKREGELS } from "../../src/data/kokpraat.js";
import { GANGEN, etenIn } from "../../src/data/eten.js";
import { WINKELS, VERKOPERS, REGELS as VERKOOPREGELS } from "../../src/data/winkels.js";
import { MONSTERS } from "../../src/data/monsters.js";
import { MAGIE } from "../../src/data/betovering.js";
import { MODS } from "../../src/spel/mods.js";
import { MISSIES } from "../../src/data/missies.js";
import { RAIDS } from "../../src/data/raids.js";
import { ICON } from "../../src/ui/pixel.js";

const lees = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const bestaat = (p) => fs.existsSync(new URL(p, import.meta.url));

export function keurMonsters(fout) {
  for (const [id, M] of Object.entries(MONSTERS)) {
    if (!MODELLEN[M.monster]) fout(`monster ${id}: model "${M.monster}" bestaat niet (spel/modellen.js)`);
    if (M.brein && !BREINEN[M.brein]) fout(`monster ${id}: brein "${M.brein}" bestaat niet (spel/ai.js)`);
    for (const v of M.vaardigheden ?? []) if (!VAARDIGHEDEN[v]) fout(`monster ${id}: vaardigheid "${v}" bestaat niet (spel/vaardigheden.js)`);
    for (const f of M.fases ?? []) { if (!(f.onder > 0 && f.onder < 1) || !f.naam) fout(`monster ${id}: een fase heeft onder (0..1) en een naam nodig`); if (f.brein && !BREINEN[f.brein]) fout(`monster ${id}: brein "${f.brein}" van een fase bestaat niet`); }
    if (!M.intro?.length) fout(`monster ${id} heeft geen intro`);
  }
}

// De kaarten: elke plek is te bereiken, elk gevecht heeft een plek, en de plaatjes bestaan.
export function keurKaarten(fout) {
  if (!bestaat(`../../public${KAART.bg}`)) fout(`de wereldkaart ${KAART.bg} ontbreekt in public/`);
  for (const [a, b] of PADEN) for (const p of [a, b]) if (!PLEKKEN[p]) fout(`een pad op de wereldkaart gaat naar "${p}", maar dat gebied bestaat niet (data/kaart.js)`);
  for (const [id, G] of Object.entries(REGELS)) {
    const K = KAARTEN[id], waar = `de kaart van ${id} (data/plaatsen.js)`;
    if (!K) { fout(`${waar} ontbreekt`); continue; }
    if (!bestaat(`../../public${K.bg}`)) fout(`${waar}: ${K.bg} ontbreekt in public/`);
    if (!K.plaatsen.kamp || !K.uit) { fout(`${waar} mist kamp of uit`); continue; }
    if (!(G.prijzen?.bed > 0 && G.prijzen?.maat > 0)) fout(`gebied ${id} mist prijzen { bed, maat }`);
    const punten = { ...K.plaatsen, ...K.kruis, uit: K.uit }, onbekend = K.paden.flatMap(([a, b]) => [a, b]).filter((p) => !punten[p]);
    if (onbekend.length) { fout(`${waar}: een pad gaat naar ${onbekend.join(", ")}, maar dat punt bestaat niet`); continue; }
    for (const [p, P] of Object.entries(punten)) {
      if (P.x < 0 || P.y < 0 || P.x > K.breed || P.y > K.hoog) fout(`${waar}: ${p} ligt buiten de kaart`);
      if (p !== "kamp" && !routeIn(id, "kamp", p)?.length) fout(`${waar}: er loopt geen pad van het kamp naar ${p}`);
    }
    if (!plaatsBij(id, "vrij")) fout(`${waar} heeft geen plek voor vrij spel`);
  }
  for (const [m, M] of Object.entries(MISSIES)) if (!plaatsBij(M.gebied, { modus: "missie", id: m })) fout(`missie ${m} heeft geen plek op de kaart van ${M.gebied} (data/plaatsen.js)`);
  for (const [r, R] of Object.entries(RAIDS)) if (!plaatsBij(R.gebied, { modus: "raid", id: r })) fout(`raid ${r} heeft geen plek op de kaart van ${R.gebied} (data/plaatsen.js)`);
}

export function keurGebieden(fout) {
  const beeld = lees("../../src/data/gebieden.js"), nrs = new Map();
  for (const [id, P] of Object.entries(PLEKKEN)) {
    if (nrs.has(P.gebied)) fout(`gebied ${id} en ${nrs.get(P.gebied)} hebben allebei nummer ${P.gebied} (data/kaart.js)`); nrs.set(P.gebied, id);
    if (!P.later && !REGELS[id]) fout(`gebied ${id} staat open op de kaart, maar mist in REGELS (data/gevechten.js). Nog niet klaar? Zet later: true`);
    if (P.later && REGELS[id]) fout(`gebied ${id} is speelbaar, maar staat op de kaart nog op later: true`);
  }
  for (const [id, G] of Object.entries(REGELS)) {
    const waar = `gebied ${id} (data/gebied/${id}.regels.js)`;
    if (G.id !== id) fout(`${waar}: het id is "${G.id}"`);
    if (!PLEKKEN[id]) { fout(`${waar} staat niet op de kaart (data/kaart.js)`); continue; }
    if (G.nr !== PLEKKEN[id].gebied) fout(`${waar}: nr is ${G.nr}, op de kaart is het gebied ${PLEKKEN[id].gebied}`);
    for (const f of ["stand", "open", "klaar", "vrijOpen", "tegen", "volgende", "verwerk"]) if (typeof G[f] !== "function") fout(`${waar} mist ${f}()`);
    if (!G.vrij?.namen?.voor?.length || !G.vrij.namen.achter?.length) fout(`${waar} mist vrij.namen { voor, achter }`);
    for (const w of G.vrij?.wapens ?? []) if (!WAPENS[w.id ?? w]) fout(`${waar}: vrij.wapens: "${w.id ?? w}" staat niet in WAPENS`);
    for (const x of [...(G.vrij?.wapens ?? []), ...Object.values(G.vrij?.spullen ?? {}).flat()]) if (x?.stof && !STOFFEN[x.stof]) fout(`${waar}: stof "${x.stof}" staat niet in data/stoffen.js`);
    for (const s of ["pantser", "helm", "schild"]) for (const x of G.vrij?.spullen?.[s] ?? [undefined]) if (x === undefined || (x && !LAYERS[s].items[x.id ?? x])) fout(`${waar}: vrij.spullen.${s} ontbreekt of noemt een model dat niet bestaat`);
    if (!G.vrij?.wapens?.length) fout(`${waar} mist vrij.wapens`);
    if (!bestaat(`../../src/data/gebied/${id}.js`) || !beeld.includes(`gebied/${id}.js`)) fout(`gebied ${id} mist zijn beeld: maak data/gebied/${id}.js en zet het in GEBIEDEN (data/gebieden.js)`);
    if (!WINKELS[id]) fout(`gebied ${id} heeft geen winkels (data/winkels.js)`);
    for (const [w, K] of Object.entries(WINKELS[id] ?? {})) {
      if (w === "restaurant") { if (!KOKS[id]) fout(`gebied ${id} heeft geen kok (data/koks.js)`); if (!KOKS[id]?.stem || !KOKREGELS.every((r) => KOKPRAAT[id]?.[r]?.length)) fout(`de kok van ${id} heeft geen stem of mist regels (data/kokpraat.js)`); if (etenIn(id).length !== Object.keys(GANGEN).length) fout(`gebied ${id} heeft geen volle kaart (data/eten.js)`); continue; }
      if (!VERKOPERS[K.verkoper]) fout(`winkel ${id}:${w}: verkoper "${K.verkoper}" bestaat niet`);
      if (K.bg && !bestaat(`../../public${K.bg}`)) fout(`winkel ${id}:${w}: ${K.bg} ontbreekt in public/`);
      if (K.soort === "magie") { if (!MAGIE[id]?.spreuken.every((s) => MODS[s.id] && s.op.length && s.prijs > 0)) fout(`winkel ${id}:${w}: data/betovering.js klopt niet`); continue; }
      if (ITEMS.filter((i) => i.winkel === K.soort && i.waar.includes(id) && i.prijs > 0).length < 5) fout(`winkel ${id}:${w} heeft minder dan 5 dingen te koop (waar: ["${id}"] op items)`);
    }
  }
  for (const [id, V] of Object.entries(VERKOPERS)) for (const r of VERKOOPREGELS) if (!V[r]?.length) fout(`verkoper ${id} heeft geen regels voor "${r}"`);
}

export function keurMissies(fout) {
  const iconen = new Map(), legendes = new Map();
  // elke raidbaas heeft een eigen legende, die nergens anders uit een kist komt
  for (const [id, R] of Object.entries(RAIDS)) {
    const vast = KISTEN[R.beloning?.kist]?.vast ?? [], L = vast[0]?.basis;
    if (vast.length !== 2 || ITEM[L]?.zeldzaam !== "legendarisch") fout(`raid ${id}: zijn kist hoort zijn eigen legende te hebben, en daarna die van het gebied (data/kisten/gebieden.js)`);
    if (legendes.has(L)) fout(`raid ${id} en ${legendes.get(L)} laten hetzelfde stuk vallen`); legendes.set(L, id);
    if (R.bg && !bestaat(`../../public${R.bg}`)) fout(`raid ${id}: ${R.bg} ontbreekt in public/`);
  }
  for (const [soort, lijst] of [["missie", MISSIES], ["raid", RAIDS]]) for (const [id, M] of Object.entries(lijst)) {
    if (!ICON[M.icoon]) fout(`${soort} ${id}: icoon "${M.icoon}" bestaat niet (ui/pixel/missies.js)`);
    if (iconen.has(M.icoon)) fout(`${soort} ${id} heeft hetzelfde icoon als ${iconen.get(M.icoon)}`); iconen.set(M.icoon, `${soort} ${id}`);
    if (!REGELS[M.gebied]) fout(`${soort} ${id}: gebied "${M.gebied}" is niet speelbaar`);
    const B = M.beloning ?? {};
    if (B.item && !ITEM[B.item.basis]) fout(`${soort} ${id}: beloning "${B.item.basis}" is geen item`);
    if (B.kist && !KISTEN[B.kist]) fout(`${soort} ${id}: kist "${B.kist}" staat niet in data/kisten.js`);
  }
}
