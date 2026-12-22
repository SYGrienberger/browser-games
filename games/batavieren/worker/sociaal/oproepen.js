// Oproepen: wat iemand je nu vraagt en wat vanzelf vervalt. soort "duel": een uitdaging; "raid": kom in mijn lobby.
// Bij een oproep hoort altijd een tafel op de raid-server (lobby). Begint die of gaat hij weg, dan vervalt de oproep.
import { TAFELS } from "../../src/data/raids.js";
import { Fout } from "../gemeen.js";

export const OPEN_MS = 120_000;           // zo lang staat een oproep open
const MAX_DUELS = 3;                      // zoveel uitdagingen tegelijk

export class Oproepen {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS oproep (lobby TEXT NOT NULL, naar TEXT NOT NULL, soort TEXT NOT NULL, van TEXT NOT NULL, naam TEXT NOT NULL, wat TEXT NOT NULL, staat TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (lobby, naar));
      CREATE INDEX IF NOT EXISTS oproep_naar ON oproep (naar, t);`);
  }
  voor(pid) { return this.sql.exec("SELECT soort, van, naam, lobby, wat, t FROM oproep WHERE naar = ? AND staat = 'open' AND t > ? ORDER BY t DESC LIMIT 3", pid, Date.now() - OPEN_MS).toArray(); }
  roep(soort, van, naam, naar, lobby, wat) {
    this.sql.exec("DELETE FROM oproep WHERE t < ?", Date.now() - 10 * OPEN_MS);
    this.sql.exec("INSERT OR REPLACE INTO oproep (lobby, naar, soort, van, naam, wat, staat, t) VALUES (?, ?, ?, ?, ?, ?, 'open', ?)", lobby, naar, soort, van, naam, wat, Date.now());
  }
  // Mag van naar uitdagen? Vrienden altijd; anderen alleen als ze op de ranglijst staan. Gooit een Fout als het niet mag.
  magDuel(van, naar) {
    const { mensen, vrienden, toezicht } = this.delen, K = mensen.kaart(naar), sinds = Date.now() - OPEN_MS;
    if (van === naar) throw new Fout(409, "Jezelf uitdagen gaat niet.");
    if (!K || !(K.lijst || vrienden.zijn(van, naar))) throw new Fout(409, "Die Batavier staat niet op de ranglijst.");
    if (!K.klaar) throw new Fout(409, `${K.naam} mag nog geen tweegevechten doen: eerst Noviomagus uitspelen.`);
    if (!K.online || toezicht.blokkeert(naar, van)) throw new Fout(409, "Die Batavier is nu niet online.");
    if (this.sql.exec("SELECT COUNT(*) AS n FROM oproep WHERE van = ? AND soort = 'duel' AND staat = 'open' AND t > ?", van, sinds).one().n >= MAX_DUELS) throw new Fout(409, "Je hebt al genoeg uitdagingen openstaan. Wacht even.");
    if (this.sql.exec("SELECT 1 FROM oproep WHERE van = ? AND naar = ? AND soort = 'duel' AND staat = 'open' AND t > ?", van, naar, sinds).toArray().length) throw new Fout(409, "Je hebt deze Batavier net al uitgedaagd.");
  }
  // Een vriend meevragen naar je lobby: één keer per lobby (na 2 minuten zonder antwoord mag het nog eens).
  vraagMee(van, naam, naar, lobby, raid) {
    const { mensen, vrienden } = this.delen, K = mensen.kaart(naar);
    if (!K || !vrienden.zijn(van, naar)) throw new Fout(403, "Je kunt alleen vrienden meevragen.");
    if (!K.online) throw new Fout(409, `${K.naam} is nu niet online.`);
    if (!TAFELS[raid]?.open({ voortgang: K.voortgang ?? {} })) throw new Fout(409, `Deze raid is nog dicht voor ${K.naam}.`);
    const oud = this.sql.exec("SELECT staat, t FROM oproep WHERE lobby = ? AND naar = ?", lobby, naar).toArray()[0];
    if (oud?.staat === "nee") throw new Fout(409, `${K.naam} kan nu niet.`);
    if (oud && oud.t > Date.now() - OPEN_MS) throw new Fout(409, `Je hebt ${K.naam} net al gevraagd.`);
    this.roep("raid", van, naam, naar, lobby, raid);
  }
  // pid wil niet. Geeft de oproep terug, of null als hij niet voor pid was.
  nee(lobby, pid) {
    const r = this.sql.exec("SELECT * FROM oproep WHERE lobby = ? AND naar = ? AND staat = 'open'", lobby, pid).toArray()[0];
    if (r) this.sql.exec("UPDATE oproep SET staat = 'nee' WHERE lobby = ? AND naar = ?", lobby, pid);
    return r ?? null;
  }
  wegTussen(van, naar) { this.sql.exec("DELETE FROM oproep WHERE van = ? AND naar = ?", van, naar); }
  weg(lobby) { this.sql.exec("DELETE FROM oproep WHERE lobby = ?", lobby); }
}
