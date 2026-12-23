// Kisten verdienen: precies bij de gevechten die in docs/uitrusting.md staan, en nooit meer dan je mag bewaren.
import { vulAan } from "../../src/spel/winkel.js";
import { soortVan } from "../../src/data/gevechten.js";
import { tafelRegels, legendeVan, raidZeges, ZEKER } from "../../src/data/modi/raid.regels.js";
import { RAIDS } from "../../src/data/raids.js";
import { GROOTBOEK } from "../../src/spel/grootboek.js";
import { plaatsStand } from "../../src/data/plaatsen.js";
import { MAX_KISTEN, KIST_PER } from "../../src/spel/buit.js";
import { verkoopPrijs } from "../../src/spel/inventaris.js";
import { faal } from "./hulp.js";

const WIN = { klaar: true, gewonnen: true, publiek: 0, hp: 40, maxHp: 50, deel: 1 }, MIS = { ...WIN, gewonnen: false, hp: 0, deel: 0 };
const speler = (woud = 4, noviomagus = 2) => vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang: { woud, noviomagus }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
const erbij = (save, regels, uit = WIN) => { const n = save.kisten.length, r = regels.verwerk(save, uit); return { n: save.kisten.length - n, r }; };
const wil = (waar, m) => { if (!waar) faal(`kisten: ${m}`); };

// vrij spel en overleven: precies elke KIST_PER-e keer
for (const n of ["vrij", { modus: "overleven" }]) {
  const s = speler(), R = soortVan("noviomagus", n), kreeg = [];
  for (let i = 1; i <= KIST_PER * 2; i++) if (erbij(s, R).n) kreeg.push(i);
  wil(kreeg.join() === [KIST_PER, KIST_PER * 2].join(), `${JSON.stringify(n)} geeft er een na ${kreeg.join(", ") || "nooit"}`);
}
{ // verliezen geeft nooit een kist, en telt niet mee
  const s = speler(), R = soortVan("woud", "vrij");
  for (let i = 0; i < KIST_PER * 2; i++) erbij(s, R, MIS);
  wil(!s.kisten.length, "verliezen geeft een kist");
}
{ // de baas: alleen de eerste keer
  const s = speler(3, 0), R = soortVan("woud", 3);
  wil(erbij(s, R).n === 1 && s.kisten[0] === "woudkist", "de baas van het woud geeft geen woudkist");
  wil(erbij(s, R).n === 0, "de baas geeft elke keer een kist");
}
{ // een missie: alleen de eerste keer; een raid: elke keer; een tweegevecht: nooit
  const s = speler(), M = soortVan("woud", { modus: "missie", id: "rovers" });
  wil(erbij(s, M).n === 1 && erbij(s, M).n === 0, "een missie geeft niet precies één kist");
  wil(erbij(s, tafelRegels("cohort")).n === 1 && erbij(s, tafelRegels("cohort")).n === 1, "een raid geeft niet elke keer een kist");
  wil(erbij(s, tafelRegels("duel")).n === 0, "een tweegevecht geeft een kist");
}
{ // vol: je krijgt er geen bij, en het spel weet dat
  const s = speler(); s.kisten = Array(MAX_KISTEN).fill("woudkist");
  const { n, r } = erbij(s, tafelRegels("cohort"));
  wil(n === 0 && r.kist?.vol, "je kunt meer kisten krijgen dan je mag bewaren");
}
for (const id of Object.keys(RAIDS)) {   // de legende van een raidbaas: zeker bij de ZEKER-ste overwinning, en maar één keer
  const s = speler(), T = tafelRegels(id), heeft = () => s.inventaris.filter((x) => x.basis === legendeVan(id).basis).length, na = [];
  erbij(s, T, MIS);
  for (let i = 1; i <= ZEKER * 2; i++) { erbij(s, T); na.push(heeft()); }
  wil(na[ZEKER - 2] === 0 && na[ZEKER - 1] === 1 && na.at(-1) === 1, `raid ${id} geeft zijn legende na ${na.join()} zeges`);
  wil(raidZeges(s, id) === ZEKER * 2, `raid ${id} telt een verloren raid mee`);
}
wil(GROOTBOEK.includes("raids"), "de server houdt niet bij hoe vaak je een raid won");
{ // een raidbaas staat pas op de kaart als hij open is, en je begint er nooit alleen aan
  const s = speler(4, 0), n = { modus: "raid", id: "cohort" };
  wil(plaatsStand(s, "noviomagus", "poort") === null && plaatsStand(speler(), "noviomagus", "poort") === "open", "de raid staat op het verkeerde moment op de kaart");
  const t = speler(); Object.assign(t.tocht, { gebied: "noviomagus", plek: "poort" });
  wil(!soortVan("noviomagus", n).mag(t), "je kunt alleen aan een raid beginnen");
}
// iets bijzonders brengt bij verkoop meer op
const prijs = ["gewoon", "goed", "zeldzaam", "legendarisch"].map((zeldzaam) => verkoopPrijs({ uid: "gladius", basis: "gladius", zeldzaam }));
wil(prijs.every((p, i) => !i || p > prijs[i - 1]), `zeldzame spullen zijn niet meer waard: ${prijs.join(", ")}`);
console.log(`  kisten: elke ${KIST_PER} zeges of golven een; een gladius verkoop je voor ${prijs.join(", ")}`);
