// Vrienden: je vraagt iemand met zijn vriendcode, of vanaf de ranglijst; pas als de ander ja zegt, zijn jullie vrienden.
// Tabel vriend: één rij per richting. "vraag": van wil vrienden worden met naar. "ja": vrienden (dan zijn er twee
// rijen). "nee": naar wilde niet. Dat hoort van niet, en hij kan het zolang de rij geldt niet nog eens vragen.
import { deelCode, Fout } from "../gemeen.js";

export const MAX_VRIENDEN = 50;
export const MAX_OPEN = 20;                       // zoveel verzoeken mag je hebben openstaan
export const GELDIG_MS = 14 * 86_400_000;         // zo lang blijft een verzoek (of een nee) staan
const VRAAG_PER_MIN = 10;                         // tegen het raden van codes

export class Vrienden {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen; this.keer = new Map();
    sql.exec(`CREATE TABLE IF NOT EXISTS vriendcode (pid TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE);
      CREATE TABLE IF NOT EXISTS vriend (van TEXT NOT NULL, naar TEXT NOT NULL, staat TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (van, naar));
      CREATE INDEX IF NOT EXISTS vriend_naar ON vriend (naar, staat);`);
  }
  // Je vriendcode (niet de exportcode: hiermee kan niemand als jou spelen).
  code(pid) {
    const lees = () => this.sql.exec("SELECT code FROM vriendcode WHERE pid = ?", pid).toArray()[0]?.code;
    for (let i = 0; i < 5 && !lees(); i++) this.sql.exec("INSERT OR IGNORE INTO vriendcode (pid, code) VALUES (?, ?)", pid, deelCode(6));
    return lees();
  }
  staat(van, naar) { return this.sql.exec("SELECT staat FROM vriend WHERE van = ? AND naar = ? AND (staat = 'ja' OR t > ?)", van, naar, Date.now() - GELDIG_MS).toArray()[0]?.staat ?? null; }
  zijn(a, b) { return this.staat(a, b) === "ja"; }
  aantal(pid) { return this.sql.exec("SELECT COUNT(*) AS n FROM vriend WHERE van = ? AND staat = 'ja'", pid).one().n; }
  zet(van, naar, staat) { this.sql.exec("INSERT OR REPLACE INTO vriend (van, naar, staat, t) VALUES (?, ?, ?, ?)", van, naar, staat, Date.now()); }

  // Wie wil er vrienden met je worden: [{ van, naam, lv, t }]
  verzoeken(pid) {
    return this.sql.exec("SELECT van, t FROM vriend WHERE naar = ? AND staat = 'vraag' AND t > ? ORDER BY t DESC LIMIT ?", pid, Date.now() - GELDIG_MS, MAX_OPEN).toArray()
      .map((r) => { const k = this.delen.mensen.kaart(r.van); return k && { van: r.van, naam: k.naam, lv: k.lv, t: r.t }; }).filter(Boolean);
  }
  // Alles voor het scherm Vrienden. gevraagd: ook wie nee zei (dat hoor je niet).
  overzicht(pid) {
    const { inbox, toezicht } = this.delen;
    const rij = (w) => { const { lijst, ...k } = this.delen.mensen.kaart(w) ?? {}; return k.pid ? k : null; };
    const wie = (waar, ...a) => this.sql.exec(`SELECT naar FROM vriend WHERE van = ? AND ${waar} ORDER BY t DESC`, pid, ...a).toArray().map((r) => rij(r.naar)).filter(Boolean);
    return {
      nu: Date.now(), code: this.code(pid), max: MAX_VRIENDEN, verzoeken: this.verzoeken(pid),
      geblokkeerd: toezicht.geblokkeerd(pid),
      vrienden: wie("staat = 'ja'").map((k) => ({ ...k, gesprek: inbox.laatste(pid, k.pid) })).sort((a, b) => b.online - a.online || b.t - a.t),
      gevraagd: wie("staat != 'ja' AND t > ?", Date.now() - GELDIG_MS).map(({ pid: p, naam }) => ({ pid: p, naam })),
    };
  }
  // wie: { code } (een vriendcode) of { pid } (vanaf de ranglijst). Geeft { naam, vriend } (vriend: het is meteen rond).
  vraag(van, wie) {
    this.rustig(van);
    const naar = wie.code ? this.sql.exec("SELECT pid FROM vriendcode WHERE code = ?", wie.code).toArray()[0]?.pid : wie.pid;
    const K = naar ? this.delen.mensen.kaart(naar) : null;
    // zonder code vind je alleen wie op de ranglijst wil staan
    if (!K || (!wie.code && !(K.lijst && K.klaar))) throw new Fout(404, wie.code ? "Die vriendcode kennen we niet." : "Die Batavier staat niet op de ranglijst.");
    if (naar === van) throw new Fout(400, "Dat ben je zelf.");
    if (this.zijn(van, naar)) throw new Fout(409, `Jij en ${K.naam} zijn al vrienden.`);
    if (this.delen.toezicht.blokkeert(van, naar)) throw new Fout(409, `Je hebt ${K.naam} geblokkeerd. Laat hem eerst weer toe bij Vrienden.`);
    if (this.staat(naar, van) === "vraag") { this.antwoord(van, naar, true); return { naam: K.naam, vriend: true }; }
    if (this.staat(van, naar)) throw new Fout(409, `Je hebt ${K.naam} al gevraagd.`);
    if (this.aantal(van) >= MAX_VRIENDEN) throw new Fout(409, `Je hebt al ${MAX_VRIENDEN} vrienden.`);
    if (this.sql.exec("SELECT COUNT(*) AS n FROM vriend WHERE van = ? AND staat != 'ja' AND t > ?", van, Date.now() - GELDIG_MS).one().n >= MAX_OPEN) throw new Fout(409, "Je hebt al veel verzoeken openstaan. Wacht even op antwoord.");
    // geblokkeerd: het lijkt gewoon verstuurd
    this.zet(van, naar, this.delen.toezicht.blokkeert(naar, van) ? "nee" : "vraag");
    return { naam: K.naam, vriend: false };
  }
  // pid antwoordt op het verzoek van van
  antwoord(pid, van, ja) {
    if (this.staat(van, pid) !== "vraag") throw new Fout(409, "Dat verzoek is er niet meer.");
    if (!ja) return void this.zet(van, pid, "nee");
    if (this.aantal(pid) >= MAX_VRIENDEN) throw new Fout(409, `Je hebt al ${MAX_VRIENDEN} vrienden.`);
    if (this.aantal(van) >= MAX_VRIENDEN) throw new Fout(409, "Die Batavier heeft al te veel vrienden.");
    this.zet(van, pid, "ja"); this.zet(pid, van, "ja");
  }
  weg(pid, met) { this.sql.exec("DELETE FROM vriend WHERE staat = 'ja' AND ((van = ? AND naar = ?) OR (van = ? AND naar = ?))", pid, met, met, pid); }

  rustig(pid) {
    const nu = Date.now(), k = (this.keer.get(pid) ?? []).filter((t) => nu - t < 60_000);
    if (k.length >= VRAAG_PER_MIN) throw new Fout(429, "Even rustig aan.");
    if (this.keer.size > 500) this.keer.clear();
    this.keer.set(pid, [...k, nu]);
  }
}
