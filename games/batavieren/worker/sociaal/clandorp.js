// Het dorp van een clan: de kas, wat er staat en wat er gebouwd wordt, de weekkist en het logboek. Wat een gebouw
// kost en doet: src/data/clandorp.js. Er loopt geen klok: wie de clan opvraagt, ziet of de bouw klaar is (stand).
import { GEBOUWEN, MIN_GIFT, MAX_GIFT, kosten, duur, voordeel, bouwNee, weekVan, weekEind } from "../../src/data/clandorp.js";
import { Fout } from "../gemeen.js";

const LOG = 30;                                   // zoveel regels blijven er staan

export class Clandorp {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS clanlog (id INTEGER PRIMARY KEY AUTOINCREMENT, clan TEXT NOT NULL, t INTEGER NOT NULL, tekst TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS clanlog_clan ON clanlog (clan, id);
      CREATE TABLE IF NOT EXISTS clankist (pid TEXT PRIMARY KEY, week INTEGER NOT NULL);`);
  }
  voordeel(C) { return voordeel(C.dorp); }
  // De clan zoals hij nu is: een bouw waarvan de tijd om is, staat er dan.
  stand(id) {
    const C = this.delen.clans.rij(id);
    if (!C?.bouw || C.bouw.klaar > Date.now()) return C;
    const { wat, klaar } = C.bouw;
    C.dorp[wat] = (C.dorp[wat] ?? 0) + 1; C.bouw = null;
    this.sql.exec("UPDATE clan SET dorp = ?, bouw = NULL WHERE id = ?", JSON.stringify(C.dorp), id);
    this.schrijf(id, `${GEBOUWEN[wat].naam} niveau ${C.dorp[wat]} is klaar`, klaar);
    return C;
  }
  // Wat iemands clan hem geeft in een gevecht: { id, naam, goud, xp } of null (save.clan, spel/clan.js).
  bonus(pid) {
    const L = this.delen.clans.lid(pid); if (!L) return null;
    const C = this.stand(L.clan), { goud, xp } = voordeel(C.dorp);
    return { id: C.id, naam: C.naam, goud, xp };
  }
  giftNu(L) { return L.week === weekVan(Date.now()) ? L.gift : 0; }
  overzicht(C, L) {
    const nu = Date.now(), n = voordeel(C.dorp).kisten, gift = this.giftNu(L);
    return { kas: C.kas, dorp: C.dorp, bouw: C.bouw, gift, kist: { n, mag: n > 0 && gift >= MIN_GIFT && !this.gehad(L.pid), gehad: this.gehad(L.pid), tot: weekEind(nu) },
      log: this.sql.exec("SELECT t, tekst FROM clanlog WHERE clan = ? ORDER BY id DESC LIMIT ?", C.id, LOG).toArray() };
  }
  schrijf(id, tekst, t = Date.now()) {
    this.sql.exec("INSERT INTO clanlog (clan, t, tekst) VALUES (?, ?, ?)", id, t, tekst);
    this.sql.exec("DELETE FROM clanlog WHERE clan = ? AND id <= COALESCE((SELECT id FROM clanlog WHERE clan = ? ORDER BY id DESC LIMIT 1 OFFSET ?), 0)", id, id, LOG);
  }
  wegVan(id) { this.sql.exec("DELETE FROM clanlog WHERE clan = ?", id); }

  // Goud in de kas. De server (api/clans.js) heeft het dan al bij de speler weggehaald.
  geef(pid, n) {
    if (!Number.isInteger(n) || n < 1 || n > MAX_GIFT) throw new Fout(400, "Hoeveel wil je geven?");
    const L = this.delen.clans.mijn(pid);
    this.sql.exec("UPDATE clan SET kas = kas + ? WHERE id = ?", n, L.clan);
    this.sql.exec("UPDATE clanlid SET totaal = totaal + ?, week = ?, gift = ? WHERE pid = ?", n, weekVan(Date.now()), this.giftNu(L) + n, pid);
    this.schrijf(L.clan, `${this.delen.clans.naam(pid)} gaf ${n.toLocaleString("nl-NL")} sestertii`);
  }
  // Goud van buiten (een gewonnen oorlog).
  verdien(id, n) { this.sql.exec("UPDATE clan SET kas = kas + ? WHERE id = ?", n, id); }
  bouw(pid, wat) {
    if (!Object.hasOwn(GEBOUWEN, wat)) throw new Fout(400, "Dat gebouw kennen we niet.");
    const { clan } = this.delen.clans.mijn(pid, "oudste"), C = this.stand(clan), nee = bouwNee({ ...C, bezig: C.bouw }, wat);
    if (nee) throw new Fout(409, nee);
    const L = (C.dorp[wat] ?? 0) + 1, nu = Date.now();
    this.sql.exec("UPDATE clan SET kas = kas - ?, bouw = ? WHERE id = ?", kosten(wat, L), JSON.stringify({ wat, van: nu, klaar: nu + duur(L) }), clan);
    this.schrijf(clan, `${this.delen.clans.naam(pid)} begon aan ${GEBOUWEN[wat].naam.toLowerCase()} niveau ${L}`);
  }

  // ---- de weekkist: per speler één keer per week, ook als hij van clan wisselt
  gehad(pid) { return this.sql.exec("SELECT week FROM clankist WHERE pid = ?", pid).toArray()[0]?.week === weekVan(Date.now()); }
  // Hoeveel kisten krijgt hij? Meteen afgestreept; lukt het geven niet, dan kistTerug.
  kist(pid) {
    const L = this.delen.clans.mijn(pid), { kisten } = voordeel(this.stand(L.clan).dorp);
    if (!kisten) throw new Fout(409, "Jullie hebben nog geen voorraadschuur.");
    if (this.gehad(pid)) throw new Fout(409, "Je hebt je kist van deze week al.");
    if (this.giftNu(L) < MIN_GIFT) throw new Fout(409, `Geef deze week eerst ${MIN_GIFT} sestertii aan de kas.`);
    this.sql.exec("INSERT OR REPLACE INTO clankist (pid, week) VALUES (?, ?)", pid, weekVan(Date.now()));
    return kisten;
  }
  kistTerug(pid) { this.sql.exec("DELETE FROM clankist WHERE pid = ?", pid); }
}
