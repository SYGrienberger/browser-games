// Wie is wie: van elke speler de kaart die anderen zien (worker/kaart.js), en wie er nu online is.
const DAG = 86_400_000;
export const ONLINE_MS = 30_000;          // zo lang na je laatste "ik ben er" ben je online (kern/oproepen.js vraagt elke 8 of 20 s)

export class Mensen {
  constructor(sql) {
    this.sql = sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS kaart (pid TEXT PRIMARY KEY, lijst INTEGER NOT NULL, t INTEGER NOT NULL, kaart TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS aanwezig (pid TEXT PRIMARY KEY, t INTEGER NOT NULL);`);
  }
  // opLijst: wil deze speler op de ranglijst (en dus vindbaar zijn)? null: zoals het was (nieuw: niet)
  zet(pid, kaart, opLijst = null) {
    this.sql.exec(`INSERT INTO kaart (pid, lijst, t, kaart) VALUES (?, ?, ?, ?)
      ON CONFLICT (pid) DO UPDATE SET ${opLijst === null ? "" : "lijst = excluded.lijst, "}t = excluded.t, kaart = excluded.kaart`, pid, opLijst ? 1 : 0, Date.now(), JSON.stringify(kaart));
  }
  // { pid, naam, winst, verlies, klaar, ch, aan, verf, voortgang, duel, lv, t, lijst, online } of null
  kaart(pid) {
    const r = this.sql.exec("SELECT * FROM kaart WHERE pid = ?", pid).toArray()[0]; if (!r) return null;
    const { info, ...k } = JSON.parse(r.kaart);
    return { ...info, ...k, pid, t: r.t, lijst: !!r.lijst, online: this.online(pid) };
  }
  hier(pid) {
    const nu = Date.now();
    this.sql.exec("INSERT INTO aanwezig (pid, t) VALUES (?, ?) ON CONFLICT (pid) DO UPDATE SET t = excluded.t", pid, nu);
    if (Math.random() < 0.05) this.sql.exec("DELETE FROM aanwezig WHERE t < ?", nu - DAG);     // af en toe opruimen
  }
  online(pid) { return (this.sql.exec("SELECT t FROM aanwezig WHERE pid = ?", pid).toArray()[0]?.t ?? 0) > Date.now() - ONLINE_MS; }
  wieOnline() { return this.sql.exec("SELECT pid FROM aanwezig WHERE t > ?", Date.now() - ONLINE_MS).toArray().map((r) => r.pid); }
}
