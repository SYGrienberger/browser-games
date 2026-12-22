// De clanchat (worker/sociaal/clanchat.js): wie leest wat, wat is nieuw, en melden en blokkeren in een clan.
import { sql, later, nee, is, kaart } from "./hulp/sociaal.js";
import { maakDelen, hier } from "../../worker/sociaal/delen.js";
import { BEWAAR, BEWAAR_MS } from "../../worker/sociaal/clanchat.js";
import { STIL_MS } from "../../worker/sociaal/toezicht.js";

const D = maakDelen(sql), { mensen: M, clans: C, clanvragen: E, clanchat: P, toezicht: T } = D;
for (const [pid, naam] of [["a", "Anna"], ["b", "Brecht"], ["c", "Cato"], ["d", "Dirk"]]) M.zet(pid, kaart(naam), true);
const wapen = { kleur: 1, kleur2: 3, patroon: "zon" }, id = C.maak("a", { naam: "De Wolven", wapen, open: true }), ander = C.maak("d", { naam: "De Beren", wapen, open: true });
E.erbij("b", { id });
const teksten = (pid, na) => P.lees(pid, na).map((b) => `${b.naam}${b.mijn ? "*" : ""}: ${b.tekst}`), nieuw = (pid) => hier(D, pid).clan.chat;

// ---- schrijven en lezen
nee(() => P.stuur("c", "hoi"), 409, "wie geen clan heeft, schrijft"); nee(() => P.lees("c"), 409, "wie geen clan heeft, leest"); nee(() => P.stuur("a", "  "), 400, "een leeg bericht");
is(P.stuur("a", "Hoi, jij lul").tekst, "Hoi, jij ***", "de zeef"); later(1000); P.stuur("a", "Oorlog?");
is([nieuw("a"), nieuw("b").n, nieuw("b").naam, C.overzicht("b").clan.chat, nieuw("d")], [null, 2, "Anna", 2, null], "wat nieuw is");
const eerste = nieuw("b").id; later(1000); P.stuur("a", "Nu?"); is(nieuw("b").id, eerste, "er komt niet bij elk bericht een nieuw balkje");
is(teksten("b"), ["Anna: Hoi, jij ***", "Anna: Oorlog?", "Anna: Nu?"], "lezen"); is(nieuw("b"), null, "gelezen");
const { id: laatst } = P.stuur("b", "Ja!"); is([nieuw("a").n, teksten("a", laatst - 1)], [1, ["Brecht: Ja!"]], "alleen wat nieuwer is");
is(teksten("d"), [], "een andere clan leest mee");
// wie erbij komt, leest niets terug
later(1000); E.erbij("c", { id }); is([teksten("c"), nieuw("c")], [[], null], "wie nieuw is, leest terug"); later(1000); P.stuur("b", "Welkom"); is(teksten("c"), ["Brecht: Welkom"], "wie nieuw is, leest mee");
nee(() => { for (let i = 0; i < 40; i++) P.stuur("a", `${i}`); }, 429, "eindeloos veel berichten"); later(61_000);

// ---- blokkeren en melden
T.blokkeer("c", "b", true); later(1000); P.stuur("b", "Hallo Cato"); is([teksten("c").some((x) => x.startsWith("Brecht")), nieuw("c")], [false, null], "van wie je blokkeert, zie je niets");
is(teksten("a").at(-1), "Brecht: Hallo Cato", "de rest leest het wel"); T.blokkeer("c", "b", false); is(teksten("c").at(-1), "Brecht: Hallo Cato", "weer toelaten");
nee(() => T.meld("a", "c", "clan"), 409, "melden wie niets schreef"); nee(() => T.meld("a", "d", "clan"), 409, "melden wie niet in je clan zit");
P.stuur("a", "Na zijn laatste"); T.meld("a", "b", "clan");
const [m] = T.meldingen(); is([m.over, m.berichten.length, m.berichten.at(-1).tekst, m.berichten.at(-1).naam, m.berichten[0].pid], ["Brecht", 18, "Hallo Cato", "Brecht", undefined], "de melding");
T.klaar(m.id, true); nee(() => P.stuur("b", "hoi"), 403, "wie stil staat, schrijft"); later(STIL_MS + 1); P.stuur("b", "Sorry");

// ---- opruimen
for (let i = 0; i < BEWAAR + 20; i++) { later(10_000); P.stuur("a", `nr ${i}`); }
const n = (clan) => sql.exec("SELECT COUNT(*) AS n FROM clanbericht WHERE clan = ?", clan).one().n; P.stuur("d", "Alleen"); is([n(id), n(ander)], [BEWAAR, 1], "zoveel blijven er staan");
C.weg("b"); nee(() => P.lees("b"), 409, "wie weg is, leest mee"); later(1000); E.erbij("b", { id }); is(teksten("b"), [], "wie terugkomt, leest terug");
C.weg("d"); is(n(ander), 0, "een clan die weg is"); later(BEWAAR_MS + 1); is([teksten("a"), nieuw("c")], [[], null], "oude berichten verlopen");
