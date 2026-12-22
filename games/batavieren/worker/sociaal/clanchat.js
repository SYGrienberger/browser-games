// De clanchat: berichten voor iedereen in je clan. Door dezelfde zeef en met hetzelfde toezicht als berichten tussen
// vrienden. Je leest wat er geschreven is sinds je erbij kwam; van wie je blokkeerde zie je niets.
import { Fout } from "../gemeen.js";
import { schoonBericht } from "../filter.js";

export const BEWAAR = 200, BEWAAR_MS = 90 * 86_400_000;       // zoveel berichten per clan, en hoogstens zo lang
const TOON = 60, PER_MIN = 15, MEE = 20;                      // MEE: zoveel berichten gaan mee met een melding

export class Clanchat {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS clanbericht (id INTEGER PRIMARY KEY AUTOINCREMENT, clan TEXT NOT NULL, van TEXT NOT NULL, tekst TEXT NOT NULL, t INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS clanbericht_clan ON clanbericht (clan, id);
      CREATE INDEX IF NOT EXISTS clanbericht_van ON clanbericht (van, t);
      CREATE TABLE IF NOT EXISTS clangelezen (pid TEXT PRIMARY KEY, id INTEGER NOT NULL);`);
  }
  // Wat dit lid mag lezen na bericht na, de nieuwste max, oudste eerst: [{ id, mijn, pid, naam, tekst, t }]
  berichten({ pid, clan, sinds }, na = 0, max = TOON) {
    const { mensen, toezicht } = this.delen, weg = new Set(toezicht.geblokkeerd(pid).map((b) => b.pid)), namen = new Map();
    const naam = (p) => { if (!namen.has(p)) namen.set(p, mensen.kaart(p)?.naam ?? "Iemand"); return namen.get(p); };
    return this.sql.exec("SELECT id, van, tekst, t FROM clanbericht WHERE clan = ? AND id > ? AND t >= ? ORDER BY id DESC LIMIT ?", clan, na, Math.max(sinds, Date.now() - BEWAAR_MS), BEWAAR).toArray()
      .filter((b) => !weg.has(b.van)).slice(0, max).reverse().map(({ van, ...b }) => ({ ...b, mijn: van === pid, pid: van, naam: naam(van) }));
  }
  // Geeft het bericht zoals het bewaard is (dus na de zeef).
  stuur(pid, ruw) {
    const L = this.delen.clans.mijn(pid), nu = Date.now(), tekst = schoonBericht(ruw);
    this.delen.toezicht.magPraten(pid);
    if (!tekst) throw new Fout(400, "Typ eerst een bericht.");
    if (this.sql.exec("SELECT COUNT(*) AS n FROM clanbericht WHERE van = ? AND t > ?", pid, nu - 60_000).one().n >= PER_MIN) throw new Fout(429, "Even rustig aan.");
    this.sql.exec("INSERT INTO clanbericht (clan, van, tekst, t) VALUES (?, ?, ?, ?)", L.clan, pid, tekst, nu);
    this.sql.exec("DELETE FROM clanbericht WHERE clan = ? AND (t < ? OR id <= COALESCE((SELECT id FROM clanbericht WHERE clan = ? ORDER BY id DESC LIMIT 1 OFFSET ?), 0))", L.clan, nu - BEWAAR_MS, L.clan, BEWAAR);
    return this.berichten(L, 0, 1)[0];
  }
  // De chat openen: alles is dan gelezen.
  lees(pid, na = 0) {
    const L = this.delen.clans.mijn(pid), { id } = this.sql.exec("SELECT COALESCE(MAX(id), 0) AS id FROM clanbericht WHERE clan = ?", L.clan).one();
    if (id > this.gelezen(pid)) this.sql.exec("INSERT OR REPLACE INTO clangelezen (pid, id) VALUES (?, ?)", pid, id);
    return this.berichten(L, na);
  }
  gelezen(pid) { return this.sql.exec("SELECT id FROM clangelezen WHERE pid = ?", pid).toArray()[0]?.id ?? 0; }
  // Voor "ik ben er" en het scherm: { n, naam, id } (van wie het laatste is, en het eerste dat je niet las) of null.
  ongelezen(pid) {
    const L = this.delen.clans.lid(pid); if (!L) return null;
    const nieuw = this.berichten(L, this.gelezen(pid), BEWAAR).filter((b) => !b.mijn);
    return nieuw.length ? { n: nieuw.length, naam: nieuw.at(-1).naam, id: nieuw[0].id } : null;
  }
  // Voor een melding over iemand: wat er gezegd is, tot en met zijn laatste bericht.
  bewijs(pid, over) {
    const alles = this.berichten(this.delen.clans.mijn(pid), 0, BEWAAR);
    return alles.slice(0, alles.findLastIndex((b) => b.pid === over) + 1).slice(-MEE).map(({ pid: _, ...b }) => b);
  }
  wegClan(clan) { this.sql.exec("DELETE FROM clanbericht WHERE clan = ?", clan); }
}
