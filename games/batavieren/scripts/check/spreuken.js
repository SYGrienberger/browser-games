// De honderd spreuken (spel/vaardigheden/spreuken/): genoeg, elk recept klopt, en geen twee doen of tonen hetzelfde.
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { MOVESETS, SCHOLEN, BRONNEN } from "../../src/spel/moves.js";
import { VOORWAARDEN } from "../../src/spel/kenmerken.js";
import { EFFECT, MITS } from "../../src/spel/vaardigheden/spreuken/effecten.js";
import { KRACHT } from "../../src/spel/vaardigheden/spreuken/kracht.js";
import { SOORTEN, ZONES, maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { REGELS } from "../../src/data/gevechten.js";
import { MISSIES } from "../../src/data/missies.js";
import { RAIDS } from "../../src/data/raids.js";
import { ICON, PAL } from "../../src/ui/pixel.js";
import { faal } from "./hulp.js";
import fs from "node:fs";

const wil = (ok, m) => ok || faal(m), alle = MOVESETS.spreuk.moves, recepten = alle.filter((id) => VAARDIGHEDEN[id].recept);
wil(alle.length >= 100, `er zijn maar ${alle.length} spreuken (minstens 100)`);
for (const g of Object.keys(REGELS)) { const n = alle.filter((id) => VAARDIGHEDEN[id].school === g).length; wil(SCHOLEN[g] && n >= 8, `de school van ${g} heeft maar ${n} spreuken`); }

// geen twee hetzelfde: naam, icoon, werking (alles behalve de getallen) en beeld
const eerder = {}, uniek = (soort, sleutel, id) => { const k = `${soort}:${sleutel}`; wil(!eerder[k], `${id} en ${eerder[k]} hebben ${soort} hetzelfde (${sleutel})`); eerder[k] = id; };
const namen = (l) => (l ?? []).map((r) => r.split(":")[0]).join("+");
for (const id of alle) { uniek("de naam", VAARDIGHEDEN[id].naam, id); uniek("het icoon", ICON[VAARDIGHEDEN[id].icoon]?.join("/"), id); }
const map = new URL("../../src/schermen/gevecht/animaties/move/", import.meta.url), lees = (f) => fs.readFileSync(new URL(f, map), "utf8");
const vormen = fs.readdirSync(new URL("vormen/", map)).map((f) => lees(`vormen/${f}`)).join("\n"), beelden = lees("recepten.js");
for (const id of recepten) {
  const R = VAARDIGHEDEN[id].recept, [vorm, kleur, gebaar] = R.beeld.split(" ");
  uniek("de werking", [R.treft ?? "een", R.keer > 1, R.zone, R.heen, R.dwars, R.sloop, !!R.krit, R.d, R.kans > 0.8, namen(R.eerst), namen(R.na), namen(R.zelf), R.mits?.[0]].join("|"), id);
  uniek("het beeld", R.beeld, id);
  wil(new RegExp(`async ${vorm}\\(`).test(vormen) && new RegExp(`^  ${kleur}: \\[`, "m").test(beelden) && new RegExp(`^  ${gebaar}: \\{`, "m").test(beelden), `${id}: beeld "${R.beeld}" bestaat niet`);
  wil(VOORWAARDEN[R.eis], `${id}: eis ${R.eis} bestaat niet`);
  wil(R.treft === "zelf" || SOORTEN[R.d], `${id}: schadesoort ${R.d} bestaat niet`);
  wil(!R.zone || ZONES[R.zone], `${id}: zone ${R.zone} bestaat niet`);
  wil(!R.mits || MITS[R.mits[0]], `${id}: mits ${R.mits?.[0]} bestaat niet`);
  for (const e of [...(R.eerst ?? []), ...(R.na ?? []), ...(R.zelf ?? [])]) wil(EFFECT[e.split(":")[0]], `${id}: effect ${e} bestaat niet`);
  wil(KRACHT[id] > 0, `${id} is niet afgesteld: node scripts/balans/stel.js ${id}`);
  const rijen = ICON[id] ?? []; wil(rijen.length && rijen.every((r) => r.length === rijen[0].length && [...r].every((c) => c === "." || PAL[c])), `${id}: het icoon klopt niet`);
  const B = BRONNEN[id]; wil(!B.raid || RAIDS[B.raid]?.gebied === B.gebied, `${id}: raid ${B.raid} is niet in ${B.gebied}`);
  wil(!B.missie || B.waar.includes(MISSIES[B.missie]?.naam), `${id}: de naam van missie ${B.missie} klopt niet (${B.waar})`);
  wil(!/undefined|NaN/.test(B.waar + VAARDIGHEDEN[id].uitleg), `${id}: er mist iets in de tekst (${B.waar} · ${VAARDIGHEDEN[id].uitleg})`);
}
for (const id of Object.keys(KRACHT)) wil(recepten.includes(id), `kracht.js: ${id} bestaat niet meer`);

{ // ---- elke spreuk in de motor: hij mag, hij doet iets, de opzet blijft gewone JSON, en het gevecht is na te doen
  const speel = (id, seed) => {
    const g = maakGevecht({ baan: 9, seed, strijders: [maakStrijder({ id: "a", team: "a", naam: "A", hp: 200, x: 3, vaardigheden: [id] }), ...[4, 5].map((x, i) => maakStrijder({ id: `b${i}`, team: "b", naam: "B", hp: 200, x }))] });
    g.beurt = "a"; g.s.a.hp -= 60; const ev = doe(g, { type: id, doel: "b0" });
    return { ev, stand: JSON.stringify(g.s) };
  };
  for (const id of alle) {
    let raak = false;
    for (let seed = 1; seed <= 6; seed++) { const x = speel(id, seed), y = speel(id, seed); wil(x.stand === y.stand && JSON.stringify(x.ev) === JSON.stringify(y.ev), `${id} is niet na te doen`); wil(x.ev[0]?.type === "vaardigheid", `${id} mag niet of doet niets`); wil(!/null|NaN/.test(x.stand.replace(/"[a-z]+":null/gi, "")), `${id} maakt een getal kapot`); raak ||= x.ev.length > 1; }
    wil(raak, `${id} doet niets`);
  }
}
{ // ---- stil: geen vaardigheden zolang het duurt, en een groot monster heeft er geen last van
  const g = maakGevecht({ baan: 9, seed: 3, strijders: [maakStrijder({ id: "a", team: "a", naam: "A", hp: 300, x: 3, vaardigheden: ["zegel"] }), maakStrijder({ id: "b", team: "b", naam: "B", hp: 300, x: 5, vaardigheden: ["brul"] })] });
  const { opties } = await import("../../src/spel/strijd.js"); g.s.b.stil = 2;
  g.beurt = "b"; wil(!opties(g, "b").brul.mag, "wie stil is, kan toch een vaardigheid gebruiken"); doe(g, "verdedig"); doe(g, "verdedig"); doe(g, "verdedig"); wil(!g.s.b.stil, "stil gaat niet over");
}
console.log(`  ${alle.length} spreuken in ${Object.keys(SCHOLEN).length} scholen, ${recepten.length} uit een recept`);
