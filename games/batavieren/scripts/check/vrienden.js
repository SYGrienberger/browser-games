// Vrienden, uitdagen en meevragen: de regels van de server (worker/sociaal/), op een echte SQLite in het geheugen.
import { DatabaseSync } from "node:sqlite";
import { faal } from "./hulp.js";
import { maakDelen, hier } from "../../worker/sociaal/delen.js";
import { MAX_VRIENDEN, MAX_OPEN, GELDIG_MS } from "../../worker/sociaal/vrienden.js";
import { ONLINE_MS } from "../../worker/sociaal/mensen.js";
import { OPEN_MS } from "../../worker/sociaal/oproepen.js";
import { kaartVan } from "../../worker/kaart.js";
import { Fout } from "../../worker/gemeen.js";
import { vulAan } from "../../src/spel/winkel.js";

// de SQL van een Durable Object, nagedaan: exec(…).toArray() en .one()
const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...a) {
  if (!a.length && /;\s*\S/.test(q)) { db.exec(q); return; }
  const rijen = db.prepare(q).all(...a).map((r) => ({ ...r }));
  return { toArray: () => rijen, one: () => { if (rijen.length !== 1) throw new Error("one(): niet precies één rij"); return rijen[0]; } };
} };
// een klok die we vooruit kunnen zetten
const echt = Date.now; let extra = 0; Date.now = () => echt() + extra;
const nee = (f, status, m) => { try { f(); } catch (e) { if (e instanceof Fout && e.status === status) return e.message; throw e; } faal(m); };
const is = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) faal(`${m}: ${JSON.stringify(a)} in plaats van ${JSON.stringify(b)}`); };

const D = maakDelen(sql), { mensen: M, vrienden: V, oproepen: O } = D;
const kaart = (naam, nov = 4) => kaartVan(vulAan({ ch: { naam, kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: nov } }));
const rustig = () => V.keer.clear();
for (const [pid, naam, nov, lijst] of [["a", "Anna", 4, true], ["b", "Brecht", 4, true], ["c", "Cato", 0, true], ["d", "Doutzen", 4, false]]) M.zet(pid, kaart(naam, nov), lijst);

// ---- kaart en online
is(kaart("Kut").naam, "Batavier", "een scheldnaam komt op de kaart");
if (M.kaart("a").online) faal("wie niets zei, is online");
is(hier(D, "a"), { bekend: true, oproepen: [], verzoeken: [] }, "\"ik ben er\"");
is(hier(D, "vreemd").bekend, false, "een onbekende speler is bekend");
is(M.kaart("a").online, true, "online");
M.zet("d", kaart("Doutzen")); is(M.kaart("d").lijst, false, "een nieuwe kaart zet je terug op de ranglijst");

// ---- vriendcode en verzoeken
const code = V.code("b");
if (!/^[A-Z2-9]{6}$/.test(code) || V.code("b") !== code || V.code("a") === code) faal("de vriendcode klopt niet");
nee(() => V.vraag("a", { code: "ZZZZZZ" }), 404, "een onbekende vriendcode werkt");
nee(() => V.vraag("b", { code }), 400, "je kunt jezelf als vriend vragen");
nee(() => V.vraag("a", { pid: "d" }), 404, "wie niet op de ranglijst wil, is zonder code te vinden");
nee(() => V.vraag("a", { pid: "c" }), 404, "wie nog niet op de ranglijst staat, is zonder code te vinden");
is(V.vraag("a", { code }), { naam: "Brecht", vriend: false }, "een verzoek");
const dubbel = nee(() => V.vraag("a", { pid: "b" }), 409, "twee keer vragen mag");
is(hier(D, "b").verzoeken.map((v) => [v.van, v.naam]), [["a", "Anna"]], "het verzoek komt niet aan");
if (V.zijn("a", "b") || V.overzicht("a").vrienden.length) faal("vrienden zonder dat de ander ja zei");
nee(() => V.antwoord("c", "a", true), 409, "een ander kan op jouw verzoek antwoorden");
nee(() => V.antwoord("a", "b", true), 409, "je kunt op je eigen verzoek ja zeggen");
// nee: dat hoort de vrager niet, en hij kan het niet meteen nog eens vragen
V.antwoord("b", "a", false);
is(V.overzicht("a").gevraagd.map((s) => s.naam), ["Brecht"], "wie nee zei, verdwijnt bij de vrager");
is(nee(() => V.vraag("a", { code }), 409, "na een nee mag je meteen weer vragen"), dubbel, "na een nee hoort de vrager iets anders");
is(V.verzoeken("b"), [], "een geweigerd verzoek staat er nog");
extra += GELDIG_MS + 1; rustig();
is(V.vraag("a", { code }).vriend, false, "na een tijd mag het weer");
is(V.vraag("b", { pid: "a" }), { naam: "Anna", vriend: true }, "elkaar vragen maakt vrienden");
if (!V.zijn("a", "b") || !V.zijn("b", "a")) faal("vriendschap is niet wederzijds");
extra += GELDIG_MS + 1; if (!V.zijn("a", "b")) faal("een vriendschap verloopt");
const o = V.overzicht("a"); is([o.vrienden.map((s) => s.pid), o.gevraagd, o.verzoeken], [["b"], [], []], "het overzicht");
if ("lijst" in o.vrienden[0] || o.vrienden[0].winst === undefined || !o.vrienden[0].ch) faal("de kaart van een vriend klopt niet");
nee(() => V.vraag("a", { code }), 409, "een vriend nog eens vragen mag");
nee(() => { for (let i = 0; i < 20; i++) try { V.vraag("a", { code: `QQQQQ${i % 10}` }); } catch (e) { if (e.status !== 404) throw e; } }, 429, "codes raden mag eindeloos");
// grenzen
for (let i = 0; i < 80; i++) M.zet(`x${i}`, kaart("Xantha"), true);
let n = 0; const vol = nee(() => { for (;; n++) { rustig(); V.vraag("d", { pid: `x${n}` }); } }, 409, "eindeloos veel verzoeken"); is(n, MAX_OPEN, `verzoeken (${vol})`);
for (let i = 0; i < MAX_VRIENDEN; i++) { rustig(); V.vraag(`x${i}`, { code: V.code("c") }); V.antwoord("c", `x${i}`, true); }
rustig(); V.vraag("a", { code: V.code("c") }); nee(() => V.antwoord("c", "a", true), 409, "eindeloos veel vrienden");

// ---- uitdagen
hier(D, "b");
nee(() => O.magDuel("a", "a"), 409, "je kunt jezelf uitdagen");
O.magDuel("a", "b"); O.roep("duel", "a", "Anna", "b", "LOBB1", "duel");
nee(() => O.magDuel("a", "b"), 409, "twee keer uitdagen mag");
is(hier(D, "b").oproepen.map((u) => [u.soort, u.van, u.naam, u.lobby]), [["duel", "a", "Anna", "LOBB1"]], "de uitdaging komt niet aan");
is(O.nee("LOBB1", "a"), null, "een ander kan jouw uitdaging weigeren"); if (O.nee("LOBB1", "b")?.van !== "a" || O.nee("LOBB1", "b")) faal("weigeren gaat niet één keer");
O.magDuel("a", "b"); hier(D, "d"); hier(D, "c");
nee(() => O.magDuel("a", "d"), 409, "wie niet op de ranglijst wil, is voor iedereen uit te dagen");
rustig(); V.vraag("a", { code: V.code("d") }); V.antwoord("d", "a", true); O.magDuel("a", "d");
nee(() => O.magDuel("a", "c"), 409, "wie Noviomagus niet uitspeelde, is uit te dagen");

// ---- meevragen voor een raid
nee(() => O.vraagMee("a", "Anna", "x1", "RAID1", "cohort"), 403, "je kunt een vreemde meevragen");
O.vraagMee("a", "Anna", "b", "RAID1", "cohort"); O.vraagMee("a", "Anna", "d", "RAID1", "cohort");
is(O.voor("b").map((u) => [u.soort, u.wat]), [["raid", "cohort"]], "het meevragen komt niet aan");
nee(() => O.vraagMee("a", "Anna", "b", "RAID1", "cohort"), 409, "je kunt blijven meevragen");
O.nee("RAID1", "d"); extra += OPEN_MS + 1; is(O.voor("b"), [], "een oproep verloopt niet");
hier(D, "b"); hier(D, "d"); O.vraagMee("a", "Anna", "b", "RAID1", "cohort"); nee(() => O.vraagMee("a", "Anna", "d", "RAID1", "cohort"), 409, "na een nee mag je meevragen");
O.weg("RAID1"); is(O.voor("b"), [], "de raid begon, maar de oproep staat er nog");
extra += ONLINE_MS + 1; nee(() => O.vraagMee("a", "Anna", "b", "RAID2", "cohort"), 409, "je kunt iemand meevragen die er niet is");

// ---- weg
V.weg("b", "a"); if (V.zijn("a", "b") || V.zijn("b", "a")) faal("weghalen werkt maar aan één kant");
rustig(); is(V.vraag("a", { code }).vriend, false, "na weghalen mag je opnieuw vragen");
