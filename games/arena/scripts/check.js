// Speelt duizenden gevechten tussen twee computerspelers en controleert de balans:
// elk gevecht eindigt, de eerste tegenstander is te verslaan, de laatste niet zonder meer,
// en met training en betere uitrusting uit het kamp lukt dat wel.
import fs from "node:fs";
import { maakStrijder, maakGevecht, doe, kiesActie } from "../src/spel/regels.js";
import { vrijTegen, vrijGroei } from "../src/data/vrijspel.js";
import { ITEM, ITEMS, vulAan, vechtwaarden, trainPrijs, uitrustingLook } from "../src/spel/winkel.js";
import { bosman, WOUD, woudTegen, STAD } from "../src/data/verhaal.js";
import { PLEKKEN, route } from "../src/data/kaart.js";

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let fout = 0;
const faal = (m) => { console.error("✗ " + m); fout++; };

function winkans(save, n, N = 1500, naakt = false, baan = 9) {
  const me = vechtwaarden(save, naakt ? {} : save.aan), t = typeof n === "object" ? n : n === "bos" ? bosman(save, uitrustingLook) : typeof n === "string" ? woudTegen(+n.slice(5), save, uitrustingLook) : STAD[n];
  let winst = 0;
  for (let i = 0; i < N; i++) {
    const g = maakGevecht(maakStrijder({ naam: "Speler", kant: "a", ...me, x: 1 }), maakStrijder({ naam: t.naam, kant: "b", wapen: t.uitrusting.wapen.id, ...t.stats, x: baan - 2 }), rnd, baan);
    let stappen = 0;
    while (!g.klaar && stappen++ < 600) doe(g, kiesActie(g, g.beurt));
    if (!g.klaar) { faal(`gevecht tegen ${t.naam} eindigt niet`); return 0; }
    if (g.klaar === "a") winst++;
  }
  return Math.round((winst / N) * 100);
}

// elk gebied in data/gebieden.js heeft een plek op de kaart, en elke plek is bereikbaar vanaf het woud
const gebieden = fs.readFileSync(new URL("../src/data/gebieden.js", import.meta.url), "utf8");
const ids = [...gebieden.matchAll(/from "\.\/gebied\/(\w+)\.js"/g)].map((m) => m[1]).filter((id) => id !== "later");
const later = [...fs.readFileSync(new URL("../src/data/gebied/later.js", import.meta.url), "utf8").matchAll(/"(\w+)"/g)].map((m) => m[1]);
for (const id of [...ids, ...later]) if (!PLEKKEN[id]) faal(`gebied ${id} staat niet op de kaart (data/kaart.js)`);
for (const id of Object.keys(PLEKKEN)) if (id !== "woud" && !route("woud", id).length) faal(`${id} is niet bereikbaar vanaf het woud`);
for (const id of Object.keys(PLEKKEN)) if (![...ids, ...later].includes(id)) faal(`plek ${id} hoort bij geen gebied`);
// elk verhaal heeft vier mensen: drie uitdagers en (als laatste) een baas, elk met een stem
for (const [naam, lijst] of [["woud", WOUD], ["noviomagus", STAD]]) {
  if (lijst.length !== 4 || !lijst.at(-1).baas || lijst.slice(0, -1).some((t) => t?.baas)) faal(`het verhaal van ${naam} is geen 3 uitdagers + baas`);
  for (const t of lijst) if (t && !t.stem) faal(`${t.naam} heeft geen stem`);
}
// elke verhaalregel heeft een opname (public/audio/stem)
{
  const h = (t) => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
  const heb = new Set(JSON.parse(fs.readFileSync(new URL("../src/data/stemmen.json", import.meta.url), "utf8")));
  for (const t of [...WOUD, ...STAD]) for (const r of [...(t?.intro ?? []), ...(t?.na ?? [])]) if (!heb.has(h(r))) faal(`geen opname voor "${r}"`);
}

// alle items bestaan in de juiste lagen en de startuitrusting is gratis
for (const i of ITEMS) if (!i.slot || !i.look) faal(`item ${i.id} mist slot of look`);
const nieuw = vulAan({});
for (const id of Object.values(nieuw.aan)) if (!nieuw.bezit.includes(id)) faal(`startitem ${id} is niet in bezit`);

// het eerste gevecht in het bos (naakt, vuisten) moet een nieuwe strijder meestal winnen
const bos = winkans(nieuw, "bos", 1500, true);
console.log(`  naakte nieuwe strijder tegen ${bosman(nieuw, uitrustingLook).naam}: ${bos}%`);
if (bos < 75 || bos > 97) faal("het gevecht in het bos is niet goed in balans");

// gebied 1, het woud: oplopend, en de baas vraagt om wat training of uitrusting
const woud = WOUD.map((_, n) => (n ? winkans(nieuw, `woud:${n}`) : null));
WOUD.forEach((_, n) => n && console.log(`  nieuwe strijder tegen ${woudTegen(n, nieuw, uitrustingLook).naam}: ${woud[n]}%`));
if (woud[1] < 65) faal("de eerste tegenstander in het woud is te zwaar");
if (woud.at(-1) > 40) faal("de baas van het woud is te makkelijk zonder training");
const geoefend = vulAan({}); Object.assign(geoefend.aan, { helm: "kap" }); geoefend.training = { kracht: 2 };
const b = winkans(geoefend, `woud:${WOUD.length - 1}`);
console.log(`  met kap en 2× krachttraining (90 sestertii) tegen de baas: ${b}%`);
if (b < 42) faal("training en uitrusting helpen te weinig tegen de baas van het woud");

// gebied 2, Noviomagus: Titus is te doen, Ursus de kampioen vraagt flink wat training
const kansen = STAD.map((t, n) => winkans(nieuw, n));
STAD.forEach((t, n) => console.log(`  nieuwe strijder tegen ${t.naam}: ${kansen[n]}%`));
if (kansen[0] < 55) faal("Titus is te zwaar voor een nieuwe strijder");
if (kansen.at(-1) > 25) faal("Ursus is te makkelijk voor een nieuwe strijder");

// Een strijder die ~400 sestertii heeft uitgegeven moet de centurio aankunnen; voor Ursus moet meer.
const ervaren = vulAan({});
Object.assign(ervaren.aan, { pantser: "leer", helm: "kap" });
ervaren.training = { kracht: 3, hp: 2, beh: 1 };
const kosten = ["leer", "kap"].reduce((s, id) => s + ITEM[id].prijs, 0) + [3, 2, 1].reduce((s, n) => s + Array.from({ length: n }, (_, i) => trainPrijs(i)).reduce((a, b) => a + b, 0), 0);
const k = winkans(ervaren, 2);
console.log(`  ervaren strijder (${kosten} sestertii uitgegeven) tegen ${STAD[2].naam}: ${k}%`);
if (k < 40) faal("training en uitrusting helpen te weinig tegen Marcus");
const u = winkans(ervaren, 3);
console.log(`  ervaren strijder tegen ${STAD[3].naam}: ${u}%`);
const sterk = vulAan({});
Object.assign(sterk.aan, { pantser: "malien", helm: "galea", wapen: "bijl" });
sterk.training = { kracht: 5, hp: 4, beh: 3, sta: 2 };
const us = winkans(sterk, 3);
console.log(`  sterke strijder (maliën, galea, bijl, veel training) tegen ${STAD[3].naam}: ${us}%`);
if (us < 45) faal("ook een sterke strijder maakt te weinig kans tegen Ursus");

// vrij spel: zo sterk als de baas van het vorige gebied, voorspelbaar en langzaam sterker
const novio = { id: "noviomagus", vrij: { niveau: { hp: 72, sta: 60, kracht: 4, beh: 4, pantser: 1, charisma: 4 }, beloning: 36 } };
const vs = (w, p) => vrijTegen({ vrij: { noviomagus: { w, p } } }, novio);
if (JSON.stringify(vs(0, 5)) !== JSON.stringify(vs(0, 5))) faal("vrij spel: zelfde ronde geeft een andere tegenstander");
if (vs(0, 5).naam === vs(0, 6).naam && vs(0, 6).naam === vs(0, 7).naam) faal("vrij spel: tegenstanders verschillen niet");
const vrij0 = Math.round(Array.from({ length: 12 }, (_, p) => winkans(geoefend, vs(0, p), 200)).reduce((a, b) => a + b) / 12);
const vrij20 = Math.round(Array.from({ length: 12 }, (_, p) => winkans(ervaren, vs(20, p), 200)).reduce((a, b) => a + b) / 12);
console.log(`  vrij spel in Noviomagus: geoefende strijder ${vrij0}%, ervaren strijder na 20 vrije overwinningen (×${vrijGroei(20).toFixed(2)}) ${vrij20}%`);
if (vrij0 < 25 || vrij0 > 75) faal("vrij spel in Noviomagus is niet vergelijkbaar met de baas van het woud");

// grotere arena's (11 en 13 vakken): gevechten eindigen nog steeds
for (const baan of [11, 13]) console.log(`  nieuwe strijder tegen ${STAD[1].naam} op ${baan} vakken: ${winkans(nieuw, 1, 800, false, baan)}%`);
// rennen en schoppen houden zich aan de baan
{
  const g = maakGevecht(maakStrijder({ naam: "A", kant: "a", x: 1 }), maakStrijder({ naam: "B", kant: "b", x: 11 }), rnd, 13);
  doe(g, "renvooruit"); if (g.a.x !== 4) faal(`rennen gaat 3 vakken (staat op ${g.a.x})`);
  g.a.x = 10; g.b.x = 11; g.beurt = "a"; g.rnd = () => 0;
  doe(g, "schop"); if (g.b.x !== 12) faal(`schop tegen de muur blijft op de baan (staat op ${g.b.x})`);
  for (let i = 0; i < 500; i++) { doe(g, kiesActie(g, g.beurt)); if (g.klaar) break; if (g.a.x < 0 || g.b.x > 12 || g.a.x >= g.b.x) { faal("strijders van de baan of door elkaar heen"); break; } }
}
if (fout) process.exit(1);
console.log("OK: gevechten eindigen, de moeilijkheid loopt op en het kamp helpt");
