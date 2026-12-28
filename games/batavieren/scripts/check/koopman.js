// De kistenkoopman: betalen, hoogstens zoveel per dag, de beloofde kansen, en nooit winst door te verkopen.
import { vulAan, ITEM } from "../../src/spel/winkel.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { GROOTBOEK, eersteBoek } from "../../src/spel/grootboek.js";
import { REGELS } from "../../src/data/gevechten.js";
import { WAREN, PER_DAG } from "../../src/data/koopman.js";
import { prijsVan, gewoneIn, bijzondereIn, nogVandaag } from "../../src/spel/koopman.js";
import { verkoopPrijs, MAX_TAS, geef } from "../../src/spel/inventaris.js";
import { toeval } from "../../src/spel/toeval.js";
import { faal } from "./hulp.js";

const DAG = 86400_000, NU = 1000 * DAG, wil = (waar, m) => { if (!waar) faal(`koopman: ${m}`); };
const speler = (gebied = "woud", goud = 1e6) => { const s = vulAan({ ch: { naam: "K" }, voortgang: { woud: 4 }, goud }); Object.assign(s.tocht, { gebied, plek: "kamp" }); return s; };
const nee = (f, m) => { try { f(); faal(`koopman: ${m}`); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const koop = (s, kist, r, nu = NU) => handel(s, "gok", { kist }, nu, r);

{ // de grens per dag: drie gewone samen, één dure, en morgen opnieuw
  const s = speler(), r = toeval(4), goud = s.goud, prijs = prijsVan("wapenkist", "woud");
  koop(s, "wapenkist", r);
  wil(s.goud === goud - prijs, "kopen kost niet de prijs die erbij staat");
  koop(s, "pantserkist", r); koop(s, "kledingkist", r);
  nee(() => koop(s, "wapenkist", r), `een ${PER_DAG.gewoon + 1}e gewone kist op één dag lukt`);
  koop(s, "pronkkist", r); nee(() => koop(s, "pronkkist", r), "twee dure kisten op één dag lukt");
  wil(nogVandaag(s, "gewoon", NU + DAG) === PER_DAG.gewoon, "morgen is hij nog steeds leeg");
  koop(s, "wapenkist", r, NU + DAG);
}
nee(() => koop(speler("woud", 1), "wapenkist", toeval(1)), "kopen zonder geld lukt");
nee(() => koop(speler(), "woudkist", toeval(1)), "een kist die hij niet heeft lukt");
nee(() => { const s = speler(); s.tocht.plek = "onderweg"; koop(s, "wapenkist", toeval(1)); }, "kopen buiten het kamp lukt");
nee(() => { const s = speler(); while (s.inventaris.length < MAX_TAS) geef(s, "seax"); koop(s, "wapenkist", toeval(1)); }, "kopen met een volle tas lukt");
wil(GROOTBOEK.includes("koopman") && eersteBoek({ ch: { naam: "K" }, koopman: { dag: 1, tel: { gewoon: -99 } } }).koopman.dag === 0, "de server houdt de grens per dag niet zelf bij");

const deel = [], BASIS = Object.fromEntries(Object.keys(REGELS).map((g) => [g, speler(g)]));
for (const gebied of Object.keys(REGELS)) for (const [id, W] of Object.entries(WAREN)) {
  wil(gewoneIn(id, gebied).length >= 3 && bijzondereIn(id, gebied).length, `${id} in ${gebied} heeft te weinig om uit te kiezen`);
  const r = toeval(7), tel = {}, N = 1500; let op = 0;
  for (let i = 0; i < N; i++) {
    const s = { ...BASIS[gebied], koopman: undefined, inventaris: [...BASIS[gebied].inventaris], gevonden: [] }, { exemplaar: x } = koop(s, id, r);
    tel[x.zeldzaam] = (tel[x.zeldzaam] ?? 0) + 1; op += verkoopPrijs(x);
    if (W.slots && !W.slots.includes(ITEM[x.basis].slot)) faal(`koopman: ${id} geeft een ${x.basis}`);
  }
  for (const [z, k] of Object.entries(W.kans)) wil(Math.abs((100 * (tel[z] ?? 0)) / N - k) < 5, `${id} in ${gebied}: ${z} komt in ${Math.round((100 * tel[z]) / N)}% voor, niet in ${k}%`);
  const terug = op / N / prijsVan(id, gebied); deel.push(terug);
  wil(terug < 0.7, `${id} in ${gebied}: verkopen levert ${Math.round(terug * 100)}% van de prijs op`);
}
console.log(`  koopman: verkopen wat erin zat levert ${Math.round(Math.min(...deel) * 100)} tot ${Math.round(Math.max(...deel) * 100)}% van de prijs op; wapenkist ${prijsVan("wapenkist", "woud")} (Woud) tot ${prijsVan("wapenkist", "vetera")} (Vetera)`);
