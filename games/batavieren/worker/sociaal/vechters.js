// De ghost van elke speler: hoe hij nu vecht (uitrusting, level en speelstijl; worker/kaart.js: vechterVan). Bij elke
// save en elk gevecht komt de nieuwste. Zo kan een ander tegen hem vechten terwijl hij er niet is.
export class Vechters {
  constructor(sql) {
    this.sql = sql;
    sql.exec("CREATE TABLE IF NOT EXISTS vechter (pid TEXT PRIMARY KEY, t INTEGER NOT NULL, vechter TEXT NOT NULL);");
  }
  zet(pid, vechter) { if (vechter) this.sql.exec("INSERT OR REPLACE INTO vechter (pid, t, vechter) VALUES (?, ?, ?)", pid, Date.now(), JSON.stringify(vechter)); }
  // { naam, titel, lv, ch, haar, baard, uitrusting, waarden, t } of null
  van(pid) { const r = this.sql.exec("SELECT t, vechter FROM vechter WHERE pid = ?", pid).toArray()[0]; return r ? { ...JSON.parse(r.vechter), t: r.t } : null; }
}
