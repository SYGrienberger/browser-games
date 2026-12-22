// Toezicht: iemand blokkeren (dat doe je zelf), een gesprek melden, en wat de beheerder daarmee doet.
// Een melding bewaart de laatste berichten zoals ze waren. Wie beheerder is, staat in BEHEER (wrangler.jsonc).
import { Fout } from "../gemeen.js";

export const STIL_MS = 7 * 86_400_000;            // wie stilgezet is, kan zo lang geen berichten sturen
const MEE = 20;                                   // zoveel berichten gaan mee met een melding
const PER_DAG = 5, BEWAAR_MS = 90 * 86_400_000;

export class Toezicht {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS blok (pid TEXT NOT NULL, wie TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (pid, wie));
      CREATE TABLE IF NOT EXISTS stil (pid TEXT PRIMARY KEY, tot INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS melding (id INTEGER PRIMARY KEY AUTOINCREMENT, door TEXT NOT NULL, over TEXT NOT NULL, berichten TEXT NOT NULL, t INTEGER NOT NULL, klaar INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS melding_door ON melding (door, t);`);
  }
  naam(pid) { return this.delen.mensen.kaart(pid)?.naam ?? "Onbekend"; }

  // ---- blokkeren: de ander merkt er niets van, behalve dat jullie geen vrienden meer zijn
  blokkeert(pid, wie) { return this.sql.exec("SELECT 1 FROM blok WHERE pid = ? AND wie = ?", pid, wie).toArray().length > 0; }
  geblokkeerd(pid) { return this.sql.exec("SELECT wie FROM blok WHERE pid = ? ORDER BY t DESC", pid).toArray().map((r) => ({ pid: r.wie, naam: this.naam(r.wie) })); }
  blokkeer(pid, wie, aan) {
    if (!aan) return void this.sql.exec("DELETE FROM blok WHERE pid = ? AND wie = ?", pid, wie);
    const { mensen, vrienden, oproepen } = this.delen;
    if (pid === wie || !mensen.kaart(wie)) throw new Fout(404, "Die Batavier kennen we niet.");
    this.sql.exec("INSERT OR IGNORE INTO blok (pid, wie, t) VALUES (?, ?, ?)", pid, wie, Date.now());
    vrienden.weg(pid, wie);
    if (vrienden.staat(wie, pid) === "vraag") vrienden.zet(wie, pid, "nee");
    oproepen.wegTussen(wie, pid);
  }

  // ---- melden. waar: "clan" = wat hij in de clanchat schreef, anders jullie gesprek
  meld(door, over, waar = null) {
    const nu = Date.now(), berichten = waar === "clan" ? this.delen.clanchat.bewijs(door, over) : this.delen.inbox.lees(door, over).slice(-MEE);
    if (!berichten.some((b) => !b.mijn)) throw new Fout(409, "Er is nog niets om te melden.");
    if (this.sql.exec("SELECT 1 FROM melding WHERE door = ? AND over = ? AND klaar = 0", door, over).toArray().length) throw new Fout(409, "Je hebt dit al gemeld. De beheerder kijkt ernaar.");
    if (this.sql.exec("SELECT COUNT(*) AS n FROM melding WHERE door = ? AND t > ?", door, nu - 86_400_000).one().n >= PER_DAG) throw new Fout(429, "Je hebt vandaag al genoeg gemeld.");
    this.sql.exec("DELETE FROM melding WHERE t < ?", nu - BEWAAR_MS);
    this.sql.exec("INSERT INTO melding (door, over, berichten, t) VALUES (?, ?, ?, ?)", door, over, JSON.stringify(berichten), nu);
  }

  // ---- de beheerder (codes: de vriendcodes uit BEHEER)
  isBeheer(pid, codes) { const c = String(codes ?? "").toUpperCase().split(/[\s,]+/).filter(Boolean); return c.length > 0 && c.includes(this.delen.vrienden.code(pid)); }
  // Open meldingen, oudste eerst. In berichten is "mijn": van wie het meldde; naam: wie het schreef (alleen in een clan).
  meldingen() {
    return this.sql.exec("SELECT * FROM melding WHERE klaar = 0 ORDER BY t LIMIT 20").toArray().map((r) => ({ id: r.id, t: r.t, door: this.naam(r.door), over: this.naam(r.over), berichten: JSON.parse(r.berichten) }));
  }
  // Klaar met een melding; stil: true zet degene over wie het gaat een week stil.
  klaar(id, stil) {
    const r = this.sql.exec("SELECT over FROM melding WHERE id = ? AND klaar = 0", id).toArray()[0];
    if (!r) throw new Fout(409, "Die melding is er niet meer.");
    if (stil) this.sql.exec("INSERT OR REPLACE INTO stil (pid, tot) VALUES (?, ?)", r.over, Date.now() + STIL_MS);
    this.sql.exec("UPDATE melding SET klaar = 1 WHERE id = ?", id);
  }
  magPraten(pid) {
    const tot = this.sql.exec("SELECT tot FROM stil WHERE pid = ?", pid).toArray()[0]?.tot ?? 0, over = tot - Date.now();
    if (over > 0) throw new Fout(403, `Je kunt nu geen berichten sturen, na een melding. Over ${Math.ceil(over / 86_400_000)} dagen weer wel.`);
  }
}
