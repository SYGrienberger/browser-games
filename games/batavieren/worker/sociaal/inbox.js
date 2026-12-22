// De inbox: berichten tussen vrienden. Ze staan op de server, dus de ander hoeft er niet te zijn. De tekst gaat
// eerst door de zeef (filter.js). Zijn jullie geen vrienden meer, dan zie je het gesprek niet.
import { Fout } from "../gemeen.js";
import { schoonBericht } from "../filter.js";

export const BEWAAR = 200;                        // zoveel berichten per gesprek
export const BEWAAR_MS = 90 * 86_400_000;         // en hoogstens zo lang
const TOON = 60, PER_MIN = 15;

const paarVan = (a, b) => [a, b].sort().join(":");

export class Inbox {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS bericht (id INTEGER PRIMARY KEY AUTOINCREMENT, paar TEXT NOT NULL, van TEXT NOT NULL, naar TEXT NOT NULL, tekst TEXT NOT NULL, t INTEGER NOT NULL, gelezen INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS bericht_paar ON bericht (paar, id);
      CREATE INDEX IF NOT EXISTS bericht_nieuw ON bericht (naar, gelezen);
      CREATE INDEX IF NOT EXISTS bericht_van ON bericht (van, t);`);
  }
  vriend(pid, met) { if (!this.delen.vrienden.zijn(pid, met)) throw new Fout(403, "Je kunt alleen berichten sturen aan vrienden."); }

  // Geeft het bericht zoals het bewaard is (dus na de zeef).
  stuur(van, naar, ruw) {
    this.vriend(van, naar);
    this.delen.toezicht.magPraten(van);
    const tekst = schoonBericht(ruw), nu = Date.now(), paar = paarVan(van, naar);
    if (!tekst) throw new Fout(400, "Typ eerst een bericht.");
    if (this.sql.exec("SELECT COUNT(*) AS n FROM bericht WHERE van = ? AND t > ?", van, nu - 60_000).one().n >= PER_MIN) throw new Fout(429, "Even rustig aan.");
    this.sql.exec("INSERT INTO bericht (paar, van, naar, tekst, t) VALUES (?, ?, ?, ?, ?)", paar, van, naar, tekst, nu);
    this.sql.exec("DELETE FROM bericht WHERE paar = ? AND (t < ? OR id <= COALESCE((SELECT id FROM bericht WHERE paar = ? ORDER BY id DESC LIMIT 1 OFFSET ?), 0))", paar, nu - BEWAAR_MS, paar, BEWAAR);
    return this.gesprek(van, naar).at(-1);
  }
  // De laatste berichten, oudste eerst: [{ id, mijn, tekst, t }]; na: alleen wat nieuwer is dan dit id.
  gesprek(pid, met, na = 0) {
    return this.sql.exec("SELECT id, van, tekst, t FROM bericht WHERE paar = ? AND id > ? AND t > ? ORDER BY id DESC LIMIT ?", paarVan(pid, met), na, Date.now() - BEWAAR_MS, TOON).toArray()
      .reverse().map(({ van, ...b }) => ({ ...b, mijn: van === pid }));
  }
  // Een gesprek openen: wat de ander stuurde, is dan gelezen.
  lees(pid, met, na = 0) {
    this.vriend(pid, met);
    this.sql.exec("UPDATE bericht SET gelezen = 1 WHERE naar = ? AND gelezen = 0 AND van = ?", pid, met);
    return this.gesprek(pid, met, na);
  }
  // Voor de lijst met vrienden: het laatste bericht, en hoeveel je er nog niet las. null: nog nooit gepraat.
  laatste(pid, met) {
    const b = this.sql.exec("SELECT van, tekst, t FROM bericht WHERE paar = ? AND t > ? ORDER BY id DESC LIMIT 1", paarVan(pid, met), Date.now() - BEWAAR_MS).toArray()[0];
    return b ? { tekst: b.tekst, t: b.t, mijn: b.van === pid, nieuw: this.sql.exec("SELECT COUNT(*) AS n FROM bericht WHERE naar = ? AND gelezen = 0 AND van = ?", pid, met).one().n } : null;
  }
  // Voor "ik ben er": van wie heb je iets nieuws: [{ van, naam, id, n }]
  ongelezen(pid) {
    return this.sql.exec("SELECT van, MAX(id) AS id, COUNT(*) AS n FROM bericht WHERE naar = ? AND gelezen = 0 AND t > ? GROUP BY van ORDER BY id DESC", pid, Date.now() - BEWAAR_MS).toArray()
      .filter((r) => this.delen.vrienden.zijn(pid, r.van)).map((r) => ({ ...r, naam: this.delen.mensen.kaart(r.van)?.naam ?? "Een vriend" }));
  }
}
