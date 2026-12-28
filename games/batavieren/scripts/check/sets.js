// Epische sets en legendarische stukken: volledig, nergens te koop, zeldzaam genoeg, en de bonussen doen wat er staat.
import { faal } from "./hulp.js";
import { EPISCH, SETS } from "../../src/data/items/episch.js";
import { BLADEN, bronVan } from "../../src/data/vondsten.js";
import { KISTEN } from "../../src/data/kisten.js";
import { ITEM } from "../../src/data/items.js";
import { MODS } from "../../src/spel/mods.js";
import { KUNSTEN } from "../../src/spel/mods/kunsten.js";
import { STOFFEN } from "../../src/data/stoffen.js";
import { loot, openKist, epischIn } from "../../src/spel/buit.js";
import { setBonus, telSets, STAPPEN } from "../../src/spel/sets.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef, neem, waarden } from "../../src/spel/inventaris.js";
import { aanpassingTekst } from "../../src/spel/kenmerken.js";
import { eersteBoek, metGrootboek } from "../../src/spel/grootboek.js";
import { maakStrijder, schietWaarden } from "../../src/spel/regels.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { haak } from "../../src/spel/mods.js";
import { toeval } from "../../src/spel/toeval.js";

const { LAYERS } = await import("../../src/spel/figuur.js");
const wil = (waar, m) => { if (!waar) faal(`sets: ${m}`); }, nieuw = () => vulAan({ v: 5, ch: { naam: "Test" }, voortgang: {}, vlaggen: {} });
const episch = EPISCH.filter((i) => i.zeldzaam === "episch"), legendes = EPISCH.filter((i) => i.zeldzaam === "legendarisch");
wil(episch.length >= 100 && legendes.length === 10, `${episch.length} epische en ${legendes.length} legendarische stukken`);
wil(new Set(EPISCH.map((i) => i.naam)).size === EPISCH.length && new Set(EPISCH.map((i) => i.tekst)).size === EPISCH.length, "twee stukken met dezelfde naam of tekst");
for (const it of EPISCH) {
  wil(!it.winkel && it.buit && it.tekst && it.mods.length >= 2 && STOFFEN[it.look.stof] && LAYERS[it.slot].items[it.look.id], `${it.id} is te koop, of mist tekst, model, stof of eigenschappen`);
  for (const m of it.mods) wil(MODS[m.id] && !/undefined|NaN/.test(MODS[m.id].tekst(m)), `${it.id}: mod ${m.id} klopt niet`);
}
{ // elk los episch stuk heeft een eigen truc, die iets doet in het gevecht (ook met een oud exemplaar)
  const los = episch.filter((i) => !i.set), haken = ["beurt", "actie", "bijRaak", "bijGeraakt"];
  wil(los.length === Object.keys(KUNSTEN).length && new Set(Object.values(KUNSTEN).map((K) => K.naam)).size === los.length, "niet elk los episch stuk heeft een eigen truc");
  for (const it of los) {
    const K = KUNSTEN[it.id]; wil(K && it.kunst && !/undefined|NaN/.test(K.tekst(it.kunst)) && haken.some((h) => K[h]), `${it.id}: zijn truc klopt niet`);
    wil(waarden({ basis: it.id, mods: [] }).mods.some((m) => m.id === it.id), `${it.id}: een oud exemplaar mist zijn truc`);
    const vuur = it.id === "fakkelregen" ? [{ id: "brandwond", kracht: 2 }] : [];
    const loop = (mods) => { let gezien = 0; const af = Array.from({ length: 16 }, (_, i) => { const g = maakGevecht({ baan: 9, seed: i * 31 + 5, strijders: ["a", "b"].map((id, k) => maakStrijder({ id, team: id, naam: id, wapen: "gladius", hp: 60, sta: 60, kracht: 6, mods: [...vuur, ...(k ? [] : mods)], schiet: schietWaarden("boog"), x: k ? 6 : 2 })) }); let n = 0;
      while (!g.klaar && n++ < 600) for (const e of doe(g, ["schiet", "zwaar", "normaal", "verdedig", "vooruit", "terug", "renvooruit", "renterug"][Math.floor(g.rnd() * 8)])) if (e.type === "mod" && e.mod === it.id) gezien++; return JSON.stringify(Object.values(g.s).map((x) => [x.hp, x.sta])); }); return { af: af.join(), gezien }; };
    const met = loop([it.kunst]); wil(met.af !== loop([]).af && !/null|NaN/.test(met.af), `${it.id}: zijn truc doet niets, of maakt het gevecht stuk`);
  }
}
for (const [id, S] of Object.entries(SETS)) {
  const st = EPISCH.filter((i) => i.set === id), aan = Object.fromEntries(st.map((i) => [i.slot, i.id]));
  wil(st.length === 8 && Object.keys(aan).length === 8, `${id} heeft geen acht stukken op acht plekken`);
  for (const k of STAPPEN) {
    const B = S.bonus[k]; wil(B?.aanpassingen?.length || B?.mods?.length, `${id}: geen bonus bij ${k}`);
    for (const a of B.aanpassingen ?? []) wil(aanpassingTekst(a) && !/undefined|NaN/.test(aanpassingTekst(a)), `${id}: bonus ${k} heeft geen tekst`);
    for (const m of B.mods ?? []) wil(MODS[m.id] && !/undefined|NaN/.test(MODS[m.id].tekst(m)), `${id}: bonus ${k}: mod ${m.id} klopt niet`);
    const deel = Object.fromEntries(Object.entries(aan).slice(0, k)), min = Object.fromEntries(Object.entries(aan).slice(0, k - 1)), tel = (x) => { const b = setBonus(x); return b.aanpassingen.length + b.mods.length; };
    wil(telSets(deel)[id] === k && tel(deel) > tel(min), `${id}: het ${k}e stuk geeft niets extra`);
  }
}
{ // de bonus komt echt in het gevecht, en gaat weg als je iets uittrekt
  const s = nieuw(); for (const i of EPISCH.filter((x) => x.set === "adelaar")) s.aan[i.slot] = geef(s, i.id, { mods: i.mods }).uid;
  wil(vechtwaarden(s).mods.some((m) => m.id === "onverzettelijk"), "de achtste bonus komt niet in het gevecht");
  neem(s, s.aan.helm); wil(!vechtwaarden(s).mods.some((m) => m.id === "onverzettelijk"), "de bonus blijft als je een stuk mist");
  wil(s.gevonden.length === 8, "wat je verkoopt, verdwijnt uit je verzameling");
}
{ // elke bijzondere eigenschap doet in echte gevechten iets, en de motor blijft heel
  const ids = [...new Set([...EPISCH.flatMap((i) => i.mods), ...Object.values(SETS).flatMap((S) => STAPPEN.flatMap((k) => S.bonus[k].mods ?? []))].map((m) => JSON.stringify(m)))].map((m) => JSON.parse(m));
  for (const m of ids) if (["beurt", "bijRaak", "bijGeraakt"].some((h) => MODS[m.id][h])) {
    const loop = (mods) => Array.from({ length: 12 }, (_, i) => { const g = maakGevecht({ baan: 9, seed: i * 31 + 5, strijders: ["a", "b"].map((id, k) => maakStrijder({ id, team: id, naam: id, wapen: "gladius", hp: 90, sta: 50, mods: k ? [] : mods, x: k ? 5 : 3 })) }); let n = 0; while (!g.klaar && n++ < 600) doe(g, ["normaal", "zwaar", "verdedig", "vooruit"][Math.floor(g.rnd() * 4)]); return JSON.stringify([g.klaar, n, g.s.a.hp, g.s.b.hp, g.s.a.sta, g.s.b.sta]); }).join();
    wil(loop([m]) !== loop([]), `mod ${m.id} doet niets in een gevecht`);
    wil(!/null|NaN/.test(loop([m])), `mod ${m.id} maakt een gevecht stuk`);
  }
  const x = { id: "a", hp: 10, maxHp: 90, mods: [{ id: "onverzettelijk" }] }, e = { schade: 50 }, f = { schade: 50 };
  haak({}, x, "bijGeraakt", { e, ev: [], aanvaller: {} }); haak({}, x, "bijGeraakt", { e: f, ev: [], aanvaller: {} });
  wil(e.schade === 9 && f.schade === 50, "onverzettelijk redt je niet precies één keer");
}
const uitslag = {};
for (const [id, K] of Object.entries(KISTEN)) { // zeldzaam, met een grens aan je pech, en eerst wat je nog niet hebt
  wil(epischIn(K).length === 11 && K.zeker > 1 && !K.kans.legendarisch, `kist ${id} heeft geen epische stukken, geen grens, of loot legendes`);
  const s = nieuw(), r = toeval(9); let sinds = 0, max = 0, n = 0, eerste4 = 0; const set = Object.values(SETS).find((S) => S.gebied === K.streek).id, van = new Set();
  while (van.size < 11 && n < 3000) {
    s.kisten = [id]; const x = openKist(s, id, r); n++; sinds++;
    if (x.zeldzaam === "legendarisch") sinds--;          // nog mooier: de zekere kist schuift dan een op
    if (x.zeldzaam === "episch") { wil(!van.has(x.basis), `kist ${id} geeft ${x.basis} dubbel terwijl je nog iets mist`); van.add(x.basis); max = Math.max(max, sinds); sinds = 0; if (!eerste4 && [...van].filter((b) => ITEM[b].set === set).length === 4) eerste4 = n; }
  }
  wil(max <= K.zeker && van.size === 11, `kist ${id}: ${max} kisten zonder iets episch (hoogstens ${K.zeker})`);
  if (K.gebied) (uitslag.alles ??= []).push(n), (uitslag.vier ??= []).push(eerste4);
  const q = toeval(3), N = 20000; let L = 0; for (let i = 0; i < N; i++) { const it = ITEM[loot(id, q).basis]; if (it.vondst && it.zeldzaam === "legendarisch") L++; }
  wil(L > 0 && L / N < 0.03, `kist ${id}: het legendarische stuk van het gebied valt ${L} keer op ${N}`);
}
for (const B of BLADEN) for (const it of B.items) wil(bronVan(it), `${it.id}: nergens staat waar je het vindt`);
{ // de server: je verzameling en je pech komen nooit uit de save van de speler
  const s = nieuw(); s.gevonden = legendes.map((i) => i.id); s.pech = { woudkist: 11 };
  const b = eersteBoek(s); wil(!Object.keys(b.pech).length && !b.gevonden.length && !Object.keys(metGrootboek(s, b).pech).length, "de server neemt je pech of je verzameling over van de speler");
}
const gem = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
console.log(`  sets: ${episch.length} epische stukken in ${Object.keys(SETS).length} sets, ${legendes.length} legendes; vier van een set na zo'n ${gem(uitslag.vier)} kisten, alles van een gebied na zo'n ${gem(uitslag.alles)}`);
