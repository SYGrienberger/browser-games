// De moeilijkheid van het verhaal en vrij spel: loopt hij op, en helpt het kamp?
import { ITEMS, ITEM, lookUitrusting, vulAan } from "../../src/spel/winkel.js";
import { LEGER } from "../../src/data/verhaal/castellum.js";
import { faal, nieuw, winkans, geoefend, ervaren, train, novio, inIJzer } from "./hulp.js";
import { heeft } from "../../src/spel/inventaris.js";
import { bosman, WOUD, woudTegen, STAD } from "../../src/data/verhaal.js";
import { levelVan } from "../../src/spel/level.js";
import { vrijTegen, vrijGroei } from "../../src/data/vrijspel.js";

// alle items bestaan in de juiste lagen en de startuitrusting is gratis
for (const i of ITEMS) if (!i.slot || !i.look) faal(`item ${i.id} mist slot of look`);
for (const id of Object.values(nieuw.aan)) if (!heeft(nieuw, id) || ITEM[id].prijs) faal(`startitem ${id} is niet in bezit of niet gratis`);

// het eerste gevecht in het bos (naakt, vuisten) moet een nieuwe strijder meestal winnen
const bos = winkans(nieuw, "bos", 1500, true);
console.log(`  naakte nieuwe strijder tegen ${bosman(nieuw, (a) => lookUitrusting(nieuw, a)).naam}: ${bos}% in ${winkans.beurten.toFixed(1)} beurten`);
if (bos < 75 || bos > 97) faal("het gevecht in het bos is niet goed in balans");
// en kort: het is het allereerste gevecht
if (winkans.beurten > 14) faal(`het gevecht in het bos duurt te lang (${winkans.beurten.toFixed(1)} beurten)`);

// gebied 1, het woud: oplopend, en de baas vraagt om wat training of uitrusting
const woud = WOUD.map((_, n) => (n ? winkans(nieuw, `woud:${n}`) : null));
WOUD.forEach((_, n) => n && console.log(`  nieuwe strijder tegen ${woudTegen(n, nieuw, (a) => lookUitrusting(nieuw, a)).naam}: ${woud[n]}%`));
if (woud[1] < 65) faal("de eerste tegenstander in het woud is te zwaar");
if (woud.at(-1) > 40) faal("de baas van het woud is te makkelijk zonder training");
const b = winkans(geoefend, `woud:${WOUD.length - 1}`);
console.log(`  met kap en ${geoefend.punten.kracht} punten kracht tegen de baas: ${b}%`);
if (b < 42) faal("training en uitrusting helpen te weinig tegen de baas van het woud");

// gebied 2, Noviomagus: Titus is te doen, Ursus de kampioen vraagt flink wat training
const kansen = STAD.map((t, n) => winkans(nieuw, n));
STAD.forEach((t, n) => console.log(`  nieuwe strijder tegen ${t.naam}: ${kansen[n]}%`));
if (kansen[0] < 55) faal("Titus is te zwaar voor een nieuwe strijder");
if (kansen.at(-1) > 25) faal("Ursus is te makkelijk voor een nieuwe strijder");
const k = winkans(ervaren, 2);
console.log(`  ervaren strijder (leer, kap, level ${levelVan(ervaren.ervaring)}) tegen ${STAD[2].naam}: ${k}%`);
if (k < 40) faal("training en uitrusting helpen te weinig tegen Marcus");
const u = winkans(ervaren, 3);
console.log(`  ervaren strijder tegen ${STAD[3].naam}: ${u}%`);
const sterk = vulAan({});
Object.assign(sterk.aan, { pantser: "malien", helm: "galea", wapen: "bijl" });
train(sterk, { kracht: 5, hp: 4, beh: 3, sta: 2 });
const us = winkans(sterk, 3);
console.log(`  sterke strijder (maliën, galea, bijl, veel training) tegen ${STAD[3].naam}: ${us}%`);
if (us < 45) faal("ook een sterke strijder maakt te weinig kans tegen Ursus");
const vs = (w, p) => vrijTegen({ vrij: { noviomagus: { w, p } } }, novio);
if (JSON.stringify(vs(0, 5)) !== JSON.stringify(vs(0, 5))) faal("vrij spel: zelfde ronde geeft een andere tegenstander");
if (vs(0, 5).naam === vs(0, 6).naam && vs(0, 6).naam === vs(0, 7).naam) faal("vrij spel: tegenstanders verschillen niet");
const vrij0 = Math.round(Array.from({ length: 12 }, (_, p) => winkans(geoefend, vs(0, p), 200)).reduce((a, b) => a + b) / 12);
const vrij20 = Math.round(Array.from({ length: 12 }, (_, p) => winkans(ervaren, vs(20, p), 200)).reduce((a, b) => a + b) / 12);
console.log(`  vrij spel in Noviomagus: geoefende strijder ${vrij0}%, ervaren strijder na 20 vrije overwinningen (×${vrijGroei(20).toFixed(2)}) ${vrij20}%`);
if (vrij0 < 25 || vrij0 > 75) faal("vrij spel in Noviomagus is niet vergelijkbaar met de baas van het woud");

// gebied 3, Castellum: met brons kom je binnen, maar voor de drilmeester wil je ijzer (en de levels die je onderweg krijgt)
const ijzer = inIJzer(), leger = (s) => LEGER.map((t, n) => winkans(s, t, 500, false, n === 3 ? 13 : 11)), [l1, l2] = [leger(sterk), leger(ijzer)];
LEGER.forEach((t, n) => console.log(`  tegen ${t.naam}: net aangekomen ${l1[n]}%, level ${levelVan(ijzer.ervaring)} in ijzer ${l2[n]}%`));
if (l1[0] < 40) faal("Servius is te zwaar voor wie net aankomt");
if (l1[3] > 45) faal("Rufus is te makkelijk zonder ijzer");
if (l2[3] < 40 || l2[3] > 80) faal("Rufus is met ijzer niet in balans");
if (l2.some((x, n) => x < l1[n] + 5)) faal("ijzer en een paar levels helpen te weinig in Castellum");
