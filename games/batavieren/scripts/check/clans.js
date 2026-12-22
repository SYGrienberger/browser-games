// Clans (worker/sociaal/clans.js, clanvragen.js, clandorp.js) en wat het dorp in een gevecht doet (spel/clan.js).
import { sql, later, nee, is, kaart } from "./hulp/sociaal.js";
import { faal } from "./hulp.js";
import { maakDelen, hier } from "../../worker/sociaal/delen.js";
import { GEBOUWEN, BEGIN_DORP, MAX_NIVEAU, MIN_GIFT, kosten, duur, voordeel, weekVan, weekEind } from "../../src/data/clandorp.js";
import { metGrootboek, eersteBoek } from "../../src/spel/grootboek.js";
import { soortVan } from "../../src/data/gevechten.js";
import { tafelRegels } from "../../src/data/modi/raid.regels.js";
import { xpUit } from "../../src/data/ervaring.js";
import { XP_VOOR } from "../../src/spel/level.js";
import { vulAan } from "../../src/spel/winkel.js";

const D = maakDelen(sql), { mensen, vrienden, toezicht, clans, clandorp, clanvragen } = D;
const [A, B, C, E] = ["a", "b", "c", "e"].map((x) => x.repeat(12)), W = { kleur: 1, kleur2: 3, patroon: "zon" };
[[A, "Hilde"], [B, "Brinno"], [C, "Fenna"], [E, "Udo"]].forEach(([p, n]) => mensen.zet(p, kaart(n)));
const clan = (p) => clans.overzicht(p).clan, wens = (naam, open = false) => ({ naam, wapen: W, open });

// ---- beginnen
nee(() => clans.maak(A, wens("x")), 400, "een te korte clannaam mag");
nee(() => clans.maak(A, wens("Klootzak")), 400, "een scheldwoord als clannaam mag");
nee(() => clans.maak(A, { ...wens("De Wolven"), wapen: { kleur: 99, kleur2: 0, patroon: "zon" } }), 400, "een onbekende kleur mag");
clans.maak(A, wens("De Wolven"));
is([clan(A).naam, clan(A).rol, clan(A).dorp, clan(A).max], ["De Wolven", "leider", BEGIN_DORP, 10], "een nieuwe clan");
nee(() => clans.maak(A, wens("Tweede")), 409, "je kunt twee clans hebben");
nee(() => clans.maak(B, wens("de  wolven")), 409, "twee clans met dezelfde naam");
const id = clan(A).id;

// ---- erbij: vragen, nee, de code, uitnodigen
is(clanvragen.erbij(B, { id }), { naam: "De Wolven", lid: false }, "een dichte clan vraag je");
nee(() => clanvragen.erbij(B, { id }), 409, "twee keer vragen mag");
is([hier(D, A).clan.verzoeken, clan(A).verzoeken.map((v) => v.naam)], [1, ["Brinno"]], "de leider ziet het verzoek");
nee(() => clanvragen.antwoord(C, B, true), 409, "iemand van buiten neemt mensen aan");
clanvragen.antwoord(A, B, false);
is([clan(B), clans.overzicht(B).gevraagd.length], [null, 1], "een nee hoort de vrager niet");
later(61_000);
nee(() => clanvragen.erbij(B, { code: "XXXXXX" }), 404, "een foute code werkt");
is(clanvragen.erbij(B, { code: clan(A).code }).lid, true, "met de code ben je er meteen bij");
is([clan(B).rol, clan(B).verzoeken], ["lid", []], "een nieuw lid");
nee(() => clanvragen.nodig(A, C), 403, "wie geen vriend is, kun je uitnodigen");
vrienden.vraag(A, { code: vrienden.code(C) }); vrienden.antwoord(C, A, true);
clanvragen.nodig(A, C);
is(hier(D, C).clan.uitnodigingen, [{ van: A, naam: "Hilde", clan: "De Wolven", id }], "de uitnodiging komt aan");
nee(() => clanvragen.neemAan(E, id, true), 409, "iemand anders neemt de uitnodiging aan");
clanvragen.neemAan(C, id, true);
is(clan(C).leden.length, 3, "drie leden");
vrienden.vraag(A, { code: vrienden.code(E) }); vrienden.antwoord(E, A, true); toezicht.blokkeer(E, A, true); vrienden.zet(A, E, "ja");
clanvragen.nodig(A, E); is(hier(D, E).clan.uitnodigingen, [], "een uitnodiging van wie je blokkeert komt aan");

// ---- wie mag wat
nee(() => clans.beheer(B, C, "uit"), 403, "een lid zet iemand eruit");
clans.beheer(A, B, "oudste");
nee(() => clans.beheer(B, A, "uit"), 403, "een oudste zet de leider eruit");
nee(() => clans.beheer(B, C, "oudste"), 403, "een oudste deelt rollen uit");
nee(() => clans.stelIn(B, { wapen: W, open: true }), 403, "een oudste verandert het schild");
clans.stelIn(A, { wapen: W, open: true });
const code = clan(A).code; clans.beheer(B, C, "uit");
is([clan(C), clan(A).code === code], [null, false], "eruit, en de code is nieuw");
nee(() => clanvragen.erbij(C, { id }), 409, "wie eruit is gezet, loopt zo weer binnen");
is(clanvragen.erbij(E, { id }).lid, true, "bij een open clan ben je er meteen bij");
is([clans.lijst("wolv").length, clans.lijst("%").length, clans.lijst("beren").length], [1, 1, 0], "zoeken op naam");

// ---- het dorp
nee(() => clandorp.geef(A, 1.5), 400, "een halve sestertius"); nee(() => clandorp.geef(A, -5), 400, "min vijf sestertii"); nee(() => clandorp.geef(C, 10), 409, "geven zonder clan");
nee(() => clandorp.bouw(A, "voorraad"), 409, "bouwen zonder geld");
clandorp.geef(A, 5000); nee(() => clandorp.bouw(E, "voorraad"), 403, "een lid begint een bouw"); nee(() => clandorp.bouw(A, "toren"), 400, "een onbekend gebouw");
clandorp.bouw(A, "voorraad");
is([clan(A).kas, clan(A).dorp.voorraad, clan(A).bouw.wat], [5000 - kosten("voorraad", 1), 0, "voorraad"], "de bouw begint");
nee(() => clandorp.bouw(A, "oefenveld"), 409, "twee gebouwen tegelijk");
later(duur(1) + 1);
is([clan(A).dorp.voorraad, clan(A).bouw], [1, null], "de bouw is klaar");
nee(() => clandorp.bouw(A, "voorraad"), 409, "hoger dan de hal");
clandorp.bouw(A, "handelspost"); later(duur(1) + 1);
is(clandorp.bonus(B), { id, naam: "De Wolven", goud: 2, xp: 0 }, "wat een lid eraan heeft"); is(clandorp.bonus(C), null, "wat je zonder clan krijgt");

// ---- de weekkist
nee(() => clandorp.kist(E), 409, "een kist zonder mee te betalen");
clandorp.geef(E, MIN_GIFT); is([clandorp.kist(E), clan(E).kist.mag], [1, false], "de weekkist");
nee(() => clandorp.kist(E), 409, "twee kisten in een week"); clandorp.kistTerug(E); is(clandorp.kist(E), 1, "na een mislukte poging");
clans.weg(E); clanvragen.erbij(E, { code: clan(A).code }); clandorp.geef(E, MIN_GIFT); nee(() => clandorp.kist(E), 409, "nog een kist na wisselen van clan");
later(7 * 86_400_000); is([clan(E).gift, clan(E).kist.gehad], [0, false], "een nieuwe week begint opnieuw");
const ma = Date.UTC(2026, 11, 21); is([weekVan(ma) - weekVan(ma - 1), weekEind(ma)], [1, ma + 7 * 86_400_000], "een week begint op maandag");

// ---- weggaan: de oudste volgt op; de laatste doet het licht uit
clans.weg(A); is([clan(B).rol, clan(B).leden.length], ["leider", 2], "de oudste volgt de leider op");
clans.weg(B); clans.weg(E); is([clans.rij(id), clans.lijst().length], [null, 0], "de laatste weg: de clan is er niet meer");

// ---- in een gevecht: spel en server geven precies het voordeel, en een save van buiten telt niet
const WIN = { klaar: true, gewonnen: true, publiek: 0, hp: 40, maxHp: 50, deel: 1 }, vol = { id: "x", naam: "De Wolven", goud: 20, xp: 10 };
const speler = (c) => Object.assign(vulAan({ v: 5, ch: { naam: "Test" }, goud: 0, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 4 }, vrij: {}, vlaggen: {}, ervaring: XP_VOOR[14] }), { clan: c });
for (const n of [1, "vrij", { modus: "missie", id: "rovers" }, { modus: "overleven" }]) {
  const [a, b] = [null, vol].map((c) => { const s = speler(c), xp = xpUit(s, "woud", n, WIN); const r = soortVan("woud", n).verwerk(s, WIN); return { goud: s.goud, xp, r }; });
  is([b.goud - a.goud, b.r.clan?.goud], [Math.floor(a.goud * 0.2), Math.floor(a.goud * 0.2)], `goud met een clan (${JSON.stringify(n)})`);
  if (Math.abs(b.xp / a.xp - 1.1) > 0.05) faal(`clans: ervaring met een clan (${JSON.stringify(n)}): ${a.xp} → ${b.xp}`);
}
for (const [raid, k] of [["duel", 1], ["cohort", 1.2]]) { const [a, b] = [null, vol].map((c) => { const s = speler(c); tafelRegels(raid).verwerk(s, WIN); return s.goud; }); is(b, Math.floor(a * k), `goud met een clan (${raid})`); }
is(eersteBoek({ ...speler(vol) }).clan, null, "een clan uit de save van de speler telt mee");
is(metGrootboek(speler(vol), eersteBoek(speler(vol))).clan, null, "de save wint van het grootboek");

// ---- de gebouwen zelf: elk niveau is duurder, duurt langer en geeft nooit minder
for (const wat of Object.keys(GEBOUWEN)) for (let L = 2; L <= MAX_NIVEAU; L++) {
  const [v, n] = [L - 1, L].map((x) => voordeel({ [wat]: x }));
  if (kosten(wat, L) <= kosten(wat, L - 1) || duur(L) <= duur(L - 1) || Object.keys(n).some((k) => n[k] < v[k])) faal(`clandorp: ${wat} niveau ${L} klopt niet`);
}
