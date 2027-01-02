// Slopen en opwaarderen: schroot betaalt hoogstens de helft van een stap, levert nooit winst op, en drie epische stukken
// geven precies het setstuk dat je koos.
import { ITEMS, ITEM } from "../../src/data/items.js";
import { EPISCH, SETS } from "../../src/data/items/episch.js";
import { GROOTBOEK, eersteBoek, metGrootboek } from "../../src/spel/grootboek.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { geef, verkoopPrijs, kanVerkopen } from "../../src/spel/inventaris.js";
import { MAX_NIVEAU, stapPrijs } from "../../src/spel/niveau.js";
import { betaling } from "../../src/spel/smeden.js";
import { schrootVoor, inTeLeveren, teRuilen, RUIL } from "../../src/spel/slopen.js";
import { vulAan } from "../../src/spel/winkel.js";
import { faal } from "./hulp.js";

const wil = (waar, m) => { if (!waar) faal(`slopen: ${m}`); };
const nieuw = (goud = 0) => vulAan({ v: 5, ch: { naam: "Test" }, voortgang: { woud: 4 }, vrij: {}, vlaggen: {}, goud });
const mag = (s, soort, args) => { try { return handel(s, soort, args) ?? true; } catch (e) { if (!(e instanceof Nee)) throw e; return null; } };
const kopie = (x) => JSON.parse(JSON.stringify(x));

wil(GROOTBOEK.includes("schroot") && eersteBoek({ ch: { naam: "T" }, schroot: 9e9 }).schroot === 0, "de server houdt je schroot niet zelf bij");
{ // slopen en ermee verbeteren; de server komt op hetzelfde uit
  const s = nieuw(1e4), oud = geef(s, "seax"), x = geef(s, "seax"), server = metGrootboek(nieuw(), kopie(eersteBoek(s)));
  s.aan.wapen = oud.uid; server.aan.wapen = oud.uid;
  for (const w of [s, server]) { handel(w, "sloop", { uid: oud.uid }); handel(w, "verbeter", { uid: x.uid, gebied: "woud" }); }
  const prijs = stapPrijs(ITEM.seax, 0), deel = Math.min(Math.floor(prijs / 2), schrootVoor(oud));
  wil(s.goud === 1e4 - prijs + deel && s.schroot === schrootVoor(oud) - deel && s.aan.wapen !== oud.uid, "een stap met schroot kost niet wat er staat");
  wil(s.goud === server.goud && s.schroot === server.schroot && JSON.stringify(s.inventaris) === JSON.stringify(server.inventaris), "spel en server komen anders uit");
  wil(!mag(s, "sloop", { uid: oud.uid }) && !mag(s, "sloop", { uid: "framea" }) && !mag(s, "sloop", { uid: "geen-helm" }), "je kunt iets slopen dat je niet hebt, of dat niks waard is");
  const arm = nieuw(0), y = geef(arm, "seax"); arm.schroot = 1e6; arm.goud = 0;
  wil(!mag(arm, "verbeter", { uid: y.uid, gebied: "woud" }) && arm.schroot === 1e6, "verbeteren lukt met alleen schroot");
  wil(betaling(arm, y).schroot * 2 <= betaling(arm, y).prijs, "schroot betaalt meer dan de helft");
}
// slopen levert meer op dan verkopen, maar nooit zoveel als je erin stopte
for (const it of ITEMS) for (const zeldzaam of [undefined, "zeldzaam", "episch", "legendarisch"]) {
  const x = { uid: it.id, basis: it.id, ...(zeldzaam ? { zeldzaam } : {}) }; if (!kanVerkopen(x)) continue;
  wil(schrootVoor(x) >= verkoopPrijs(x), `${it.id}: slopen levert minder op dan verkopen`);
  if (it.winkel && !zeldzaam) wil(schrootVoor(x) < it.prijs * 0.6, `${it.id}: kopen en slopen loont`);
  for (let n = 0; n < MAX_NIVEAU; n++) wil(schrootVoor({ ...x, niveau: n + 1 }) - schrootVoor({ ...x, niveau: n }) <= stapPrijs(it, n), `${it.id}: verbeteren en slopen loont`);
}
{ // ruilen
  const los = (g) => EPISCH.filter((i) => i.vondst === g && i.zeldzaam === "episch" && !i.set).map((i) => i.id), stuk = (g) => `${Object.values(SETS).find((S) => S.gebied === g).id}-helm`;
  const s = nieuw(), xs = los("venen").map((id) => geef(s, id, { zeldzaam: "episch" })), uids = xs.map((x) => x.uid), voor = s.inventaris.length, server = kopie(s);
  wil(!mag(s, "ruil", { basis: stuk("vetera"), uids }), "vroege stukken zijn goed voor een latere set");
  wil(!mag(s, "ruil", { basis: stuk("venen"), uids: uids.slice(1) }) && !mag(s, "ruil", { basis: stuk("venen"), uids: [uids[0], uids[0], uids[1]] }), "minder dan drie stukken is ook goed");
  wil(!mag(s, "ruil", { basis: los("venen")[0], uids }) && !mag(s, "ruil", { basis: "constructor", uids }) && !mag(s, "ruil", { basis: EPISCH.find((i) => i.zeldzaam === "legendarisch").id, uids }), "je kunt ruilen voor iets dat niet bij een set hoort");
  s.aan[ITEM[xs[0].basis].slot] = uids[0]; wil(!mag(s, "ruil", { basis: stuk("venen"), uids }), "wat je draagt, kun je inruilen"); s.aan = kopie(server.aan);
  const r = mag(s, "ruil", { basis: stuk("castellum"), uids }); handel(server, "ruil", { basis: stuk("castellum"), uids });
  wil(r?.exemplaar.basis === stuk("castellum") && s.inventaris.length === voor - RUIL + 1 && s.gevonden.includes(stuk("castellum")) && r.exemplaar.mods.length, "je krijgt niet het stuk dat je koos");
  wil(JSON.stringify(s.inventaris) === JSON.stringify(server.inventaris), "de server ruilt anders");
  geef(s, "seax"); wil(inTeLeveren(s, ITEM[stuk("woud")]).every((x) => ITEM[x.basis].zeldzaam === "episch"), "gewone spullen staan tussen wat je kunt inruilen");
  wil(EPISCH.filter(teRuilen).length === 80, "niet elk setstuk is te ruilen");
}
console.log(`  slopen: een ${ITEM.seax.naam.toLowerCase()} van ${ITEM.seax.prijs} geeft ${schrootVoor({ basis: "seax" })} schroot, verkopen ${verkoopPrijs({ basis: "seax" })}`);
