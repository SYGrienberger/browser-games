// Server van batavieren.grienberger.net: bewaart de voortgang bij een exportcode, zodat je op een
// ander apparaat verder kunt. Verder serveert Cloudflare de gebouwde site (dist/).
//
// Een code is "<id 10 hex>.<token 32 hex>". Elke speler is één Durable Object (op id); de server
// bewaart alleen een hash van de token. Wie de code heeft, speelt als jou.
//
//   POST /api/nieuw                      -> { code }
//   GET  /api/spel     (X-Code: <code>)  -> { data, t, boek }
//   PUT  /api/spel     (X-Code) { data, lijst } -> { t }   (lijst: false = niet op de ranglijst)
//   GET  /api/ranglijst?soort=sterk|actief|online&ik=<pid> -> { spelers, ik, totaal, actief, online, nu }
//   POST /api/gevecht        (X-Code) { gebied, n, data }        -> { id, opzet, bron }
//   POST /api/gevecht/klaar  (X-Code) { id, acties, opgegeven }  -> { uitkomst, weg, boek }
//   POST /api/handeling      (X-Code) { soort, args }            -> { boek, r }  (kopen, verkopen …: spel/handelingen.js)
//   POST /api/raid           (X-Code) { raid }                   -> { lobby }   (een nieuwe raid)
//   GET  /api/raid/<LOBBY>   WebSocket: meedoen aan een raid (zie worker/raid.js)
//   GET  /api/uitdagingen    (X-Code)                            -> { uitdagingen: [{ van, naam, lobby, t }] }
//                            (ook: "ik ben online"; het spel vraagt dit om de paar seconden)
//   POST /api/uitdaging      (X-Code) { naar: pid }              -> { lobby }   (een tweegevecht)
//   POST /api/uitdaging/nee  (X-Code) { lobby }                  -> { ok }
//
// Tweegevechten: op de ranglijst daag je iemand uit die nu online is. De uitdaging staat in de
// Ranglijst (tabel uitdaging); het gevecht zelf is een tafel in de Raid-server (raid "duel"),
// waar alleen jullie twee in mogen.
//
// Gevechten: de server is scheidsrechter (worker/scheidsrechter.js). Hij deelt elk gevecht uit
// met een eigen seed, speelt het na afloop na met de acties van de speler en houdt in een
// grootboek bij wat er echt gewonnen is. De ranglijst kijkt naar dat grootboek, niet naar de save.
//
// De ranglijst is één Durable Object (Ranglijst) met een SQLite-tabel: bij elke PUT zet de server
// een samenvatting van de save erin (naam, uiterlijk, uitrusting, overwinningen, laatst actief).
// Spelers staan erin onder een publiek id (pid): een hash van hun id, zodat de code geheim blijft.
//
// Tegen valsspelen (de save komt van de speler zelf, dus de server kan niet alles controleren):
// - schrijven (POST/PUT) mag alleen vanaf de eigen site (Origin);
// - per speler maximaal SCHRIJF_PER_MIN keer opslaan per minuut;
// - overwinningen en voortgang op de ranglijst komen uit het grootboek: alleen gevechten die de
//   server zelf heeft nagespeeld tellen (een oude save telt één keer mee als beginstand);
// - op de ranglijst kom je pas als je Noviomagus hebt uitgespeeld (de kampioen verslagen), en daar
//   stijg je hooguit een paar overwinningen per minuut sinds je code bestaat;
// - namen: alleen letters, cijfers en een paar leestekens, zonder scheldwoorden.
//
// Bestanden: api.js (de adressen hierboven), speler.js, ranglijst.js, raid.js (de Durable Objects),
// scheidsrechter.js (naspelen), gemeen.js (hulpjes). Een nieuw adres = een regel in ROUTES (api.js).
import { api, json } from "./api.js";
import { Fout } from "./gemeen.js";

export { leesCode, pidVan } from "./gemeen.js";
export { Speler } from "./speler.js";
export { Ranglijst, samenvatting, schoneNaam } from "./ranglijst.js";
export { Raid } from "./raid.js";

export default {
  async fetch(req, env, ctx) {
    const pad = new URL(req.url).pathname;
    if (pad.startsWith("/api/")) {
      try { return await api(req, env, pad, ctx); }
      catch (e) { return e instanceof Fout ? json({ fout: e.message }, e.status) : json({ fout: "Serverfout." }, 500); }
    }
    return env.ASSETS.fetch(req);
  },
};
