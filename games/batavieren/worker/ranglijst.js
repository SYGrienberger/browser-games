// De ranglijst: één Durable Object voor iedereen, met een SQLite-tabel. Ook van wie de unieke items zijn.
// Wie er online is en wie wie uitdaagt, staat in het sociale deel (sociaal.js).
import { DurableObject } from "cloudflare:workers";
import { levelVan, beginXp } from "../src/spel/level.js";

const WINST_PER_MIN = 2, WINST_START = 3;
const BEGIN_LV = levelVan(beginXp({ woud: 4, noviomagus: 4 }));   // iedereen op de lijst is minstens zo ver

const DAG = 86_400_000;

export class Ranglijst extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelers (pid TEXT PRIMARY KEY, naam TEXT NOT NULL, winst INTEGER NOT NULL, verlies INTEGER NOT NULL, t INTEGER NOT NULL, info TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS op_winst ON spelers (winst DESC, t DESC);
      CREATE INDEX IF NOT EXISTS op_tijd ON spelers (t DESC);
      CREATE TABLE IF NOT EXISTS uniek (basis TEXT PRIMARY KEY, pid TEXT NOT NULL, t INTEGER NOT NULL);`);
  }
  // Een uniek item (er bestaat er maar één): wie het eerst komt, krijgt het. true = van jou.
  claim(basis, pid) {
    this.sql.exec("INSERT OR IGNORE INTO uniek (basis, pid, t) VALUES (?, ?, ?)", basis, pid, Date.now());
    return this.sql.exec("SELECT pid FROM uniek WHERE basis = ?", basis).one().pid === pid;
  }
  // Op de lijst draag je alleen unieke items die echt van jou zijn.
  eigenUniek(pid, aan) {
    const r = { ...aan };
    for (const [slot, basis] of Object.entries(r)) {
      const rij = this.sql.exec("SELECT pid FROM uniek WHERE basis = ?", basis).toArray()[0];
      if (rij && rij.pid !== pid) delete r[slot];
    }
    return r;
  }
  // s = kaartVan(save) (kaart.js), of null om de speler van de lijst te halen; sinds = wanneer de code
  // gemaakt is
  bij(pid, s, sinds = Date.now()) {
    if (!s) return void this.sql.exec("DELETE FROM spelers WHERE pid = ?", pid);
    // De save komt van de speler zelf, dus wantrouwen: je kunt niet sneller winnen dan een paar
    // gevechten per minuut. Nieuw op de lijst: vanaf het maken van je code; daarna vanaf je
    // vorige plek op de lijst.
    const oud = this.sql.exec("SELECT winst, t FROM spelers WHERE pid = ?", pid).toArray()[0];
    const minuten = (t) => Math.max(0, Math.floor((Date.now() - t) / 60_000));
    const max = oud ? oud.winst + WINST_START + WINST_PER_MIN * minuten(oud.t) : WINST_START + WINST_PER_MIN * minuten(sinds);
    s = { ...s, winst: Math.min(s.winst, max), info: { ...s.info, aan: this.eigenUniek(pid, s.info.aan) } };
    this.sql.exec(`INSERT INTO spelers (pid, naam, winst, verlies, t, info) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (pid) DO UPDATE SET naam = excluded.naam, winst = excluded.winst, verlies = excluded.verlies, t = excluded.t, info = excluded.info`,
      pid, s.naam, s.winst, s.verlies, Date.now(), JSON.stringify(s.info));
  }
  // soort "level": hoogste level (wie sinds de levels niet speelde: BEGIN_LV); "sterk": meeste overwinningen; "actief": wie het laatst speelde (afgelopen week);
  // "online": wie het spel nu open heeft (om uit te dagen); online: hun pids (sociaal/mensen.js)
  lijst(soort = "level", ik = null, online = [], n = 50) {
    const nu = Date.now(), aan = new Set(online), pids = JSON.stringify(online), LV = `COALESCE(json_extract(info, '$.lv'), ${BEGIN_LV})`;
    const rij = (r) => ({ pid: r.pid, naam: r.naam, winst: r.winst, verlies: r.verlies, t: r.t, online: aan.has(r.pid), lv: BEGIN_LV, ...JSON.parse(r.info) });
    const spelers = (soort === "actief"
      ? this.sql.exec("SELECT * FROM spelers WHERE t > ? ORDER BY t DESC LIMIT ?", nu - 7 * DAG, n)
      : soort === "online"
        ? this.sql.exec("SELECT * FROM spelers WHERE pid IN (SELECT value FROM json_each(?)) ORDER BY winst DESC LIMIT ?", pids, n)
        : this.sql.exec(`SELECT * FROM spelers ORDER BY ${soort === "sterk" ? "" : `${LV} DESC, `}winst DESC, t DESC LIMIT ?`, n)).toArray().map(rij);
    // je plek: op overwinningen, en anders op level (bij gelijk level: op overwinningen)
    const plek = (r) => soort !== "sterk" ? this.sql.exec(`SELECT COUNT(*) AS n FROM spelers WHERE ${LV} > ? OR (${LV} = ? AND (winst > ? OR (winst = ? AND t > ?)))`, r.lv, r.lv, r.winst, r.winst, r.t).one().n + 1
      : this.sql.exec("SELECT COUNT(*) AS n FROM spelers WHERE winst > ? OR (winst = ? AND t > ?)", r.winst, r.winst, r.t).one().n + 1;
    for (const s of spelers) s.plek = plek(s);
    const mij = ik ? this.sql.exec("SELECT * FROM spelers WHERE pid = ?", ik).toArray()[0] : null;
    return {
      spelers, nu,
      ik: mij ? { ...rij(mij), plek: plek(rij(mij)) } : null,
      totaal: this.sql.exec("SELECT COUNT(*) AS n FROM spelers").one().n,
      actief: this.sql.exec("SELECT COUNT(*) AS n FROM spelers WHERE t > ?", nu - 10 * 60_000).one().n,
      online: this.sql.exec("SELECT COUNT(*) AS n FROM spelers WHERE pid IN (SELECT value FROM json_each(?))", pids).one().n,
    };
  }
}
