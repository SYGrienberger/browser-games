// De inbox, blokkeren en melden (worker/sociaal/inbox.js en toezicht.js), en de zeef voor wat spelers typen.
import { faal } from "./hulp.js";
import { sql, later, nee, is, kaart } from "./hulp/sociaal.js";
import { maakDelen, hier } from "../../worker/sociaal/delen.js";
import { BEWAAR, BEWAAR_MS } from "../../worker/sociaal/inbox.js";
import { STIL_MS } from "../../worker/sociaal/toezicht.js";
import { schoonBericht, schoneNaam, MAX_BERICHT } from "../../worker/filter.js";

// ---- de zeef
for (const [ruw, uit] of [
  ["Kom je mee naar de arena? <3", "Kom je mee naar de arena? <3"], ["Mooie verbetering, wat een schittering!", "Mooie verbetering, wat een schittering!"],
  ["Jij KUT speler", "Jij *** speler"], ["kankerlijer", "***"], ["wat een motherfucker", "wat een ***"], ["Janus en Sextus", "Janus en Sextus"],
  ["kijk op https://slecht.example/x of www.a.b", "kijk op [weggehaald] of [weggehaald]"], ["ga naar site.com/gratis nu", "ga naar [weggehaald] nu"], ["mail jan@post.nl", "mail [weggehaald]"],
  ["bel 06 12 34 56 78 even", "bel [weggehaald] even"], ["ik heb 12500 goud en level 34", "ik heb 12500 goud en level 34"], ["Goed gevecht.Nu ik", "Goed gevecht.Nu ik"],
  ["  a\n\n\u202eb  ", "a b"], [null, ""], ["   ", ""], ["x".repeat(999), "x".repeat(MAX_BERICHT)],
]) is(schoonBericht(ruw), uit, `de zeef: ${JSON.stringify(ruw)}`);
is([schoneNaam("Kut"), schoneNaam("Sextus"), schoneNaam("teringjan")], ["Batavier", "Sextus", "Batavier"], "namen");

const D = maakDelen(sql), { mensen: M, vrienden: V, oproepen: O, inbox: I, toezicht: T } = D;
for (const [pid, naam] of [["a", "Anna"], ["b", "Brecht"], ["c", "Cato"]]) M.zet(pid, kaart(naam), true);
const vrienden = (x, y) => { V.keer.clear(); V.vraag(x, { code: V.code(y) }); V.antwoord(y, x, true); };

// ---- berichten: alleen tussen vrienden, ook als de ander er niet is
nee(() => I.stuur("a", "b", "hoi"), 403, "je kunt een vreemde een bericht sturen");
vrienden("a", "b"); vrienden("c", "b");
is(V.overzicht("a").vrienden[0].gesprek, null, "een leeg gesprek");
is(I.stuur("a", "b", "Hoi  Brecht, jij lul").tekst, "Hoi Brecht, jij ***", "wat bewaard wordt");
nee(() => I.stuur("a", "b", "  "), 400, "een leeg bericht");
I.stuur("a", "b", "Morgen een raid?"); I.stuur("c", "b", "Hallo");
later(3 * 86_400_000);
is(hier(D, "b").berichten.map((x) => [x.naam, x.n]), [["Cato", 1], ["Anna", 2]], "berichten van toen je er niet was");
const g = V.overzicht("b").vrienden.find((s) => s.pid === "a").gesprek; is([g.tekst, g.mijn, g.nieuw], ["Morgen een raid?", false, 2], "de lijst met gesprekken");
nee(() => I.lees("c", "a"), 403, "een ander kan een gesprek lezen");
const r = I.lees("b", "a"); is(r.map((x) => [x.mijn, x.tekst]), [[false, "Hoi Brecht, jij ***"], [false, "Morgen een raid?"]], "het gesprek");
is(hier(D, "b").berichten.map((x) => x.naam), ["Cato"], "gelezen telt nog als nieuw (of ook die van een ander)");
I.stuur("b", "a", "Ja!"); is(I.lees("b", "a", r.at(-1).id).map((x) => [x.mijn, x.tekst]), [[true, "Ja!"]], "alleen wat nieuw is");
is(hier(D, "a").berichten.map((x) => x.n), [1], "een antwoord komt aan");
nee(() => { for (let i = 0; i < 40; i++) I.stuur("a", "b", `${i}`); }, 429, "eindeloos veel berichten");
later(61_000);
for (let i = 0; i < BEWAAR + 20; i++) { later(10_000); I.stuur("a", "b", `nr ${i}`); }
const n = sql.exec("SELECT COUNT(*) AS n FROM bericht WHERE paar = 'a:b'").one().n; if (n !== BEWAAR) faal(`er blijven ${n} berichten staan`);
is(sql.exec("SELECT COUNT(*) AS n FROM bericht WHERE paar = 'b:c'").one().n, 1, "opruimen raakt een ander gesprek");

// ---- melden
nee(() => T.meld("c", "b"), 409, "melden zonder bericht van de ander");
T.meld("b", "a"); nee(() => T.meld("b", "a"), 409, "twee keer hetzelfde melden");
is([T.isBeheer("c", ""), T.isBeheer("c", undefined), T.isBeheer("c", `XXXXXX, ${V.code("c").toLowerCase()}`), T.isBeheer("a", V.code("c"))], [false, false, true, false], "wie de beheerder is");
const [m] = T.meldingen(); is([m.door, m.over, m.berichten.length, m.berichten.at(-1).tekst], ["Brecht", "Anna", 20, `nr ${BEWAAR + 19}`], "de melding");
T.klaar(m.id, true); is(T.meldingen(), [], "een melding blijft staan"); nee(() => T.klaar(m.id, true), 409, "twee keer afhandelen");
nee(() => I.stuur("a", "b", "hoi"), 403, "wie stil staat, kan sturen"); I.stuur("b", "a", "Rustig maar");
later(STIL_MS + 1); I.stuur("a", "b", "Sorry");

// ---- blokkeren
hier(D, "b"); O.roep("duel", "a", "Anna", "b", "LOBB1", "duel");
T.blokkeer("b", "a", true);
is([V.zijn("a", "b"), O.voor("b"), hier(D, "b").berichten.some((x) => x.van === "a"), T.geblokkeerd("b")], [false, [], false, [{ pid: "a", naam: "Anna" }]], "na blokkeren");
nee(() => I.stuur("a", "b", "hoi"), 403, "wie geblokkeerd is, kan sturen"); nee(() => O.magDuel("a", "b"), 409, "wie geblokkeerd is, kan uitdagen");
V.keer.clear(); is(V.vraag("a", { pid: "b" }), { naam: "Brecht", vriend: false }, "wie geblokkeerd is, merkt het"); is(V.verzoeken("b"), [], "een verzoek van wie geblokkeerd is");
nee(() => V.vraag("b", { pid: "a" }), 409, "vragen wie je zelf blokkeerde");
nee(() => T.blokkeer("b", "b", true), 404, "jezelf blokkeren");
T.blokkeer("b", "a", false); V.keer.clear(); is(V.vraag("b", { pid: "a" }).vriend, false, "weer toelaten");
later(BEWAAR_MS + 1); is(hier(D, "b").berichten, [], "oude berichten verlopen niet");
