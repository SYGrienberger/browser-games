// Het logboek (data/logboek.js): elke regel van het verhaal staat erin, bij wie hem zegt (met de stem van de opname), en
// er staat nooit iets in wat nog moet komen.
import { hoofdstukken, bekenden, metHem } from "../../src/data/logboek.js";
import { PERSONEN, NAAMLOOS } from "../../src/data/logboek/mensen.js";
import { ANDERS } from "../../src/data/logboek/regels.js";
import { BOS } from "../../src/data/verhaal.js";
import { REGELS } from "../../src/data/gevechten.js";
import { KEUZES } from "../../src/data/keuzes.js";
import { ONDERWEG } from "../../src/data/onderweg.js";
import { MAKKERS } from "../../src/data/makkers.js";
import { MISSIES } from "../../src/data/missies.js";
import { LIJNEN, makkerVlag } from "../../src/data/verhaallijnen.js";
import { PLEKKEN, makkerOp } from "../../src/data/mening.js";
import { vraagVan, samenAan, gesprekRegels } from "../../src/data/gesprekken.js";
import { vuurRegels } from "../../src/data/kampvuur.js";
import { lijnRegels } from "../../src/data/verhaallijnen.js";
import { kreetRegels } from "../../src/data/kreten.js";
import { KENNISMAKING } from "../../src/data/kennismaking.js";
import { bijRegels } from "../../src/data/bijstemmen.js";
import { VERKOPERS } from "../../src/data/winkels.js";
import { kokRegels } from "../../src/data/kokpraat.js";
import { EINDES, eindeVan } from "../../src/data/verhaal/eindes.js";
import { alleGemist } from "../../src/spel/keuzes.js";
import { alleRegels } from "../stemmen.js";
import { halverwege } from "./hulp/ver.js";
import { faal, nieuw } from "./hulp.js";

const wil = (ok, m) => { if (!ok) faal(m); };
const G = Object.values(REGELS).filter((g) => g.verhaal).sort((a, b) => a.nr - b.nr), LAATST = G.at(-1).nr;
const regels = (H) => H.flatMap((h) => h.stukken.flatMap((s) => s.regels));
const stem = alleRegels(), gezien = new Set();

// een save die tot en met gebied nr alles heeft gedaan; kies(id, opties) geeft wat hij koos
function speler(nr, kies) {
  const s = halverwege(nr);
  for (const g of G) if (g.nr <= nr) { s.voortgang[g.id] = g.verhaal.length; (s.gezien ??= {})[g.id] = true; }
  for (let i = 0; i < 5; i++) for (const id of alleGemist(s)) s.keuzes[id] = kies(id, Object.keys(KEUZES[id].opties));
  if (nr === LAATST) s.gevonden.push(EINDES[eindeVan(s)].item.basis);
  for (const g of G) if (g.nr <= nr) {
    for (const p of PLEKKEN) { const id = makkerOp(s, p), V = vraagVan(id, g.id); if (V) s.band.praat[`${g.id}:${id}`] = kies(id, Object.keys(V.opties)); }
    const S = samenAan(s, g.id); if (S) s.band.samen[g.id] = { id: S.id ?? S, optie: "a" };
  }
  s.vlaggen ??= {};
  s.gezien.makkers = Object.fromEntries(Object.keys(KENNISMAKING).map((id) => [id, true]));
  for (const [id, M] of Object.entries(MISSIES)) if (REGELS[M.gebied]?.nr <= nr) s.vlaggen[`missie:${id}`] = 1;
  for (const p of PLEKKEN) { const id = makkerOp(s, p); LIJNEN[id].delen.forEach((_, i) => { s.vlaggen[makkerVlag(id, i)] = 1; }); }
  s.tocht.ontmoet = Object.fromEntries(Object.entries(ONDERWEG).map(([id, W]) => [id, W.vaker ? 3 : kies(id, Object.keys(W.opties))]));
  return s;
}

function klopt(s, naam) {
  const H = hoofdstukken(s), M = bekenden(H), ids = H.flatMap((h) => h.stukken.map((x) => x.id));
  wil(new Set(ids).size === ids.length, `${naam}: twee stukken met hetzelfde id`);
  for (const h of H) for (const st of h.stukken) {
    wil(st.titel && st.regels.length, `${naam}: ${st.id} is leeg`);
    if (st.tegen) wil(st.tegen.id && PERSONEN[st.tegen.id], `${naam}: ${st.tegen.T.naam} heeft geen id in het logboek`);
    for (const r of st.regels) {
      wil(typeof r.tekst === "string" && r.tekst, `${naam}: een regel zonder tekst in ${st.id}`);
      if (r.jij) { for (const id of r.bij) wil(PERSONEN[id], `${naam}: onbekende ${id} in ${st.id}`); continue; }
      gezien.add(r.tekst);
      if (r.wie) wil(PERSONEN[r.wie]?.naam, `${naam}: onbekende ${r.wie} in ${st.id}`);
      const hoort = stem.get(r.tekst), heeft = r.wie ? PERSONEN[r.wie]?.stem : null;
      if (hoort && r.wie && heeft && !Object.keys(ANDERS).some((t) => r.tekst.startsWith(t))) wil(hoort === heeft, `${naam}: "${r.tekst.slice(0, 50)}" staat bij ${r.wie} (${heeft}), maar is van ${hoort}`);
    }
  }
  for (const m of M) {
    wil(m.naam && m.titel, `${naam}: ${m.id} heeft geen naam of titel`);
    wil(m.mens.monster || m.mens.ch, `${naam}: ${m.id} heeft geen uiterlijk`);
    wil(!NAAMLOOS.includes(m.id) && m.stukken.length, `${naam}: ${m.id} hoort niet in de lijst`);
  }
  return { H, M };
}

// elke keuze één keer elke kant op, en de eindes
const KANT = { eerste: (_, o) => o[0], laatste: (_, o) => o.at(-1), midden: (_, o) => o[Math.floor(o.length / 2)] };
const saves = Object.entries(KANT).map(([k, f]) => [k, f]);
for (const id of Object.keys(KEUZES)) for (const o of Object.keys(KEUZES[id].opties)) for (const [k, f] of [["eerste", KANT.eerste], ["laatste", KANT.laatste]]) saves.push([`${k}, ${id}=${o}`, (x, l) => (x === id ? o : f(x, l))]);
for (const [naam, f] of saves) klopt(speler(LAATST, f), naam);
for (const e of Object.keys(EINDES)) { const s = speler(LAATST, KANT.eerste); s.gevonden = [EINDES[e].item.basis]; klopt(s, `einde ${e}`); }

// alles wat in het verhaal gezegd wordt, komt ergens terug (niet: praatjes bij het vuur, kreten in een gevecht, verkopers, koks en wie je onderweg tegenkomt)
const buiten = new Set([...vuurRegels(), ...gesprekRegels(), ...lijnRegels(), ...kreetRegels(), ...bijRegels(), ...kokRegels()].map((r) => r.tekst));
for (const V of Object.values(VERKOPERS)) for (const k of ["welkom", "niks", "gekocht", "duur", "dag"]) for (const t of [V[k]].flat()) buiten.add(t);
for (const t of [BOS.zwart, BOS.opnieuw].flat()) buiten.add(t);   // als je verliest
const mist = [...stem.keys()].filter((t) => !buiten.has(t) && !gezien.has(t));
wil(!mist.length, `niet in het logboek (${mist.length}):\n    ${mist.slice(0, 40).join("\n    ")}`);

// niets wat nog moet komen: het logboek na gevecht n is het begin van dat van later, en wie je niet kent staat er niet in
const vol = speler(LAATST, KANT.eerste);
for (const g of G) for (let n = 0; n <= g.verhaal.length; n++) {
  const s = structuredClone(vol); for (const x of G) if (x.nr >= g.nr) { s.voortgang[x.id] = x === g ? n : 0; s.gezien[x.id] = x === g && n > 0; }
  s.keuzes = Object.fromEntries(Object.entries(vol.keuzes).filter(([id]) => REGELS[KEUZES[id].gebied].nr < g.nr || (KEUZES[id].gebied === g.id && KEUZES[id].n < n)));
  s.gevonden = []; s.vlaggen = {}; s.band.praat = {}; s.band.samen = {}; s.tocht.ontmoet = {};
  const { H } = klopt(s, `${g.id} na ${n}`), h = H.find((x) => x.id === g.id), gevochten = h?.stukken.filter((x) => x.soort === "gevecht") ?? [];
  wil(gevochten.length === n && gevochten.every((x) => x.gewonnen), `${g.id} na ${n}: ${gevochten.length} gevechten in het logboek`);
  wil(!H.some((x) => REGELS[x.id]?.nr > g.nr), `${g.id} na ${n}: een later gebied staat er al in`);
  if (n < g.verhaal.length) {
    s.gezien[`${g.id}:${n}`] = true;
    const st = hoofdstukken(s).find((x) => x.id === g.id)?.stukken.find((x) => x.id === `${g.id}:${n}`);
    wil(st && !st.gewonnen && st.regels.length < hoofdstukken({ ...s, voortgang: { ...s.voortgang, [g.id]: n + 1 }, keuzes: vol.keuzes }).find((x) => x.id === g.id).stukken.find((x) => x.id === st.id).regels.length, `${g.id}:${n}: gezien maar niet gewonnen toont het verkeerde`);
  }
}

// de man op de voorste rij heeft pas een naam als je Wulfric ontmoet
{ const s = halverwege(4); s.voortgang.venen = 0; s.voortgang.castellum = 0; s.keuzes = {};
  wil(!bekenden(hoofdstukken(s)).some((m) => m.id === "wulfric"), "Wulfric staat al in de lijst voor je hem kent");
  s.voortgang.castellum = 2; const w = bekenden(hoofdstukken(s)).find((m) => m.id === "wulfric");
  wil(w?.eerst === "Noviomagus", "Wulfric keek in Noviomagus al toe"); wil(metHem(w.stukken[0], "wulfric").length === 1, "wat Wulfric in Noviomagus zei"); }
wil(MAKKERS.titus.naam === bekenden(hoofdstukken(speler(4, KANT.eerste))).find((m) => m.id === "titus")?.naam, "Titus is je makker, en heet dan ook zo");

// een verse save, en een oude zonder keuzes, gaan niet stuk
wil(!hoofdstukken(nieuw).some((h) => h.stukken.some((s) => s.soort !== "gevecht")), "een verse save heeft een leeg logboek");
for (let nr = 4; nr <= LAATST; nr++) { const s = halverwege(nr); s.keuzes = {}; delete s.gezien; delete s.tocht; delete s.band; klopt(s, `oude save tot gebied ${nr}`); }
