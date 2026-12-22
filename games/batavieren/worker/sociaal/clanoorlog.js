// De clanoorlog: een dag lang vechten twee clans tegen elkaars ghosts (vechters.js). De regels:
// src/data/clanoorlog.js; de clans van het spel zelf: src/data/nepclans.js; wat een clan ervan ziet: oorlogsbeeld.js. Bij het begin nemen we een kopie van elke strijder,
// dus wie daarna sterker wordt, blijft voor de ander even sterk.
//
// Tabellen: oorlogzoek (clans die een tegenstander zoeken), oorlog, oorlogdeel (de strijders, met een nummer per kant),
// oorlogaanval (klaar 0: het gevecht loopt nog, of is afgebroken), oorlogrust (wie even niet mee wil doen).
// Een aanval kost meteen een beurt: afbreken levert dus niets op. Er loopt geen klok: stand() kijkt of er iets moet gebeuren.
import { DUUR, ZOEKTIJD, UITLOOP, AANVALLEN_PER, MAX_STRIJDERS, MAX_VERSCHIL, KAS, sterrenVan, tel, winnaar } from "../../src/data/clanoorlog.js";
import { kiesNepclan, nepPloeg, nepAanvallen } from "../../src/data/nepclans.js";
import { Fout } from "../gemeen.js";
import { overzicht } from "./oorlogsbeeld.js";

const DAG = 86_400_000, STIL = 14 * DAG;          // wie zo lang niet speelde, doet niet mee
const BEWAAR = 60 * DAG, BUIT_MS = 7 * DAG;
const ANDER = { a: "b", b: "a" };
const getal = () => crypto.getRandomValues(new Uint32Array(1))[0];
const gem = (ploeg, n) => ploeg.slice(0, n).reduce((t, v) => t + v.lv, 0) / n;

export class Clanoorlog {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS oorlogzoek (clan TEXT PRIMARY KEY, t INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS oorlog (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT NOT NULL, b TEXT NOT NULL, wie TEXT NOT NULL, n INTEGER NOT NULL, van INTEGER NOT NULL, tot INTEGER NOT NULL, uitslag TEXT);
      CREATE INDEX IF NOT EXISTS oorlog_a ON oorlog (a, id); CREATE INDEX IF NOT EXISTS oorlog_b ON oorlog (b, id);
      CREATE TABLE IF NOT EXISTS oorlogdeel (oorlog INTEGER NOT NULL, kant TEXT NOT NULL, nr INTEGER NOT NULL, pid TEXT, vechter TEXT NOT NULL, buit INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (oorlog, kant, nr));
      CREATE INDEX IF NOT EXISTS oorlogdeel_pid ON oorlogdeel (pid, oorlog);
      CREATE TABLE IF NOT EXISTS oorlogaanval (id INTEGER PRIMARY KEY AUTOINCREMENT, oorlog INTEGER NOT NULL, kant TEXT NOT NULL, wie INTEGER NOT NULL, doel INTEGER NOT NULL, sterren INTEGER NOT NULL DEFAULT 0, deel REAL NOT NULL DEFAULT 0, klaar INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS oorlogaanval_o ON oorlogaanval (oorlog);
      CREATE TABLE IF NOT EXISTS oorlogrust (pid TEXT PRIMARY KEY);`);
  }
  rijen(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  lees(r) { return r ? { ...r, wie: JSON.parse(r.wie), uitslag: r.uitslag ? JSON.parse(r.uitslag) : null } : null; }

  // ---- wie doen er mee
  rust(pid) { return this.rijen("SELECT 1 FROM oorlogrust WHERE pid = ?", pid).length > 0; }
  meedoen(pid, ja) { this.delen.clans.mijn(pid); this.sql.exec(ja ? "DELETE FROM oorlogrust WHERE pid = ?" : "INSERT OR REPLACE INTO oorlogrust (pid) VALUES (?)", pid); }
  // De strijders van een clan, de sterkste eerst.
  ploeg(clan) {
    return this.delen.clans.leden(clan).filter((l) => !this.rust(l.pid)).map((l) => ({ pid: l.pid, ...this.delen.vechters.van(l.pid) }))
      .filter((v) => v.waarden && v.t > Date.now() - STIL).sort((p, q) => q.lv - p.lv).slice(0, MAX_STRIJDERS);
  }

  // ---- een tegenstander zoeken
  zoekt(clan) { return this.rijen("SELECT t FROM oorlogzoek WHERE clan = ?", clan)[0] ?? null; }
  zoek(pid) {
    const { clan } = this.delen.clans.mijn(pid, "oudste"), wij = this.ploeg(clan);
    if (this.stand(clan)) throw new Fout(409, "Jullie zijn al in oorlog.");
    if (this.zoekt(clan)) throw new Fout(409, "Jullie zoeken al een tegenstander.");
    if (!wij.length) throw new Fout(409, "Er kan nog niemand meedoen.");
    const past = this.rijen("SELECT clan FROM oorlogzoek").map((z) => ({ clan: z.clan, ploeg: this.ploeg(z.clan) })).map((z) => {
      const n = Math.min(wij.length, z.ploeg.length);
      return { ...z, n, verschil: n ? Math.abs(gem(wij, n) - gem(z.ploeg, n)) : Infinity };
    }).filter((z) => z.n && z.verschil <= MAX_VERSCHIL && Math.max(wij.length, z.ploeg.length) <= 2 * z.n).sort((p, q) => p.verschil - q.verschil)[0];
    if (past) return this.begin(clan, wij, this.kaart(past.clan), past.ploeg);
    this.sql.exec("INSERT INTO oorlogzoek (clan, t) VALUES (?, ?)", clan, Date.now());
    this.delen.clandorp.schrijf(clan, `${this.delen.clans.naam(pid)} zoekt een tegenstander voor een oorlog`);
  }
  stopZoek(pid) { this.sql.exec("DELETE FROM oorlogzoek WHERE clan = ?", this.delen.clans.mijn(pid, "oudste").clan); }
  kaart(id) { const C = this.delen.clans.rij(id); return { id, naam: C.naam, wapen: C.wapen }; }

  // ---- het begin. zij: { id, naam, wapen }; een clan van het spel zelf heeft id "" en zijn aanvallen liggen al klaar.
  begin(clan, wij, zij, hun) {
    const n = Math.min(wij.length, hun.length), van = Date.now(), wie = { a: this.kaart(clan), b: zij };
    this.sql.exec("INSERT INTO oorlog (a, b, wie, n, van, tot) VALUES (?, ?, ?, ?, ?, ?)", clan, zij.id, JSON.stringify(wie), n, van, van + DUUR);
    const { id } = this.sql.exec("SELECT MAX(id) AS id FROM oorlog").one();
    for (const [kant, ploeg] of [["a", wij], ["b", hun]]) ploeg.slice(0, n).forEach(({ pid = null, t: _, ...v }, i) => this.sql.exec("INSERT INTO oorlogdeel (oorlog, kant, nr, pid, vechter) VALUES (?, ?, ?, ?, ?)", id, kant, i + 1, pid, JSON.stringify(v)));
    for (const [C, met] of [[clan, zij.naam], [zij.id, wie.a.naam]]) if (C) { this.sql.exec("DELETE FROM oorlogzoek WHERE clan = ?", C); this.delen.clandorp.schrijf(C, `Oorlog tegen ${met}! ${n} tegen ${n}, een dag lang`); }
    return id;
  }
  tegenNepclan(clan, ploeg) {
    const vorige = this.lees(this.rijen("SELECT * FROM oorlog WHERE a = ? OR b = ? ORDER BY id DESC LIMIT 1", clan, clan)[0]);
    const seed = getal(), C = kiesNepclan(gem(ploeg, ploeg.length), seed, vorige && (vorige.a === clan ? vorige.wie.b : vorige.wie.a).naam);
    const id = this.begin(clan, ploeg, { id: "", naam: C.naam, wapen: C.wapen }, nepPloeg(C, ploeg));
    for (const a of nepAanvallen(ploeg.length, seed, Date.now())) this.sql.exec("INSERT INTO oorlogaanval (oorlog, kant, wie, doel, sterren, deel, klaar, t) VALUES (?, 'b', ?, ?, ?, ?, 1, ?)", id, a.wie, a.doel, a.sterren, a.deel, a.t);
  }

  // De oorlog van deze clan zoals hij nu is, of null. Is er lang genoeg gezocht, dan begint hij hier; is de tijd om, dan eindigt hij.
  stand(clan) {
    const nu = Date.now(), O = this.lees(this.rijen("SELECT * FROM oorlog WHERE (a = ? OR b = ?) AND uitslag IS NULL LIMIT 1", clan, clan)[0]);
    if (O) {
      if (nu < O.tot) return O;
      const loopt = nu < O.tot + UITLOOP && this.rijen("SELECT 1 FROM oorlogaanval WHERE oorlog = ? AND klaar = 0", O.id).length;
      if (loopt) return O;
      this.einde(O); return null;
    }
    const z = this.zoekt(clan); if (!z || nu < z.t + ZOEKTIJD) return null;
    const ploeg = this.ploeg(clan);
    if (!ploeg.length) { this.wegClan(clan); return null; }
    this.tegenNepclan(clan, ploeg);
    return this.stand(clan);
  }
  // Wat er tot nu toe is gebeurd (een nepclan valt later op de dag aan).
  aanvallen(O) { return this.rijen("SELECT * FROM oorlogaanval WHERE oorlog = ? AND t <= ? ORDER BY t, id", O.id, Date.now()); }
  punten(O, aanvallen = this.aanvallen(O)) { return Object.fromEntries(["a", "b"].map((k) => [k, tel(aanvallen.filter((x) => x.kant === k), O.n)])); }

  einde(O) {
    const aanvallen = this.aanvallen(O), P = this.punten(O, aanvallen), winst = winnaar(P.a, P.b);
    const kant = (k) => ({ sterren: P[k].sterren, deel: P[k].deel });
    this.sql.exec("UPDATE oorlog SET uitslag = ? WHERE id = ?", JSON.stringify({ a: kant("a"), b: kant("b"), winst }), O.id);
    for (const k of ["a", "b"]) {
      if (!O[k] || !this.delen.clans.rij(O[k])) continue;
      const soort = !winst ? "gelijk" : winst === k ? "winst" : "verlies", goud = aanvallen.some((x) => x.kant === k) ? KAS[soort] * O.n : 0;
      this.delen.clandorp.verdien(O[k], goud);
      this.delen.clandorp.schrijf(O[k], `${{ winst: "Gewonnen van", verlies: "Verloren van", gelijk: "Gelijk tegen" }[soort]} ${O.wie[ANDER[k]].naam}: ${P[k].sterren} tegen ${P[ANDER[k]].sterren} sterren${goud ? `, ${goud} sestertii in de kas` : ""}`, O.tot);
    }
    // de kopieën van de strijders zijn niet meer nodig, en heel oude oorlogen ook niet
    this.sql.exec("UPDATE oorlogdeel SET vechter = '' WHERE oorlog = ?", O.id);
    for (const [t, k] of [["oorlogaanval", "oorlog"], ["oorlogdeel", "oorlog"], ["oorlog", "id"]]) this.sql.exec(`DELETE FROM ${t} WHERE ${k} IN (SELECT id FROM oorlog WHERE uitslag IS NOT NULL AND tot < ?)`, Date.now() - BEWAAR);
  }
  wegClan(clan) { this.sql.exec("DELETE FROM oorlogzoek WHERE clan = ?", clan); }

  // ---- aanvallen
  // Mijn plek in de oorlog van mijn clan: { O, kant, nr, over } of null.
  mijnPlek(pid, clan) {
    const O = this.stand(clan); if (!O) return null;
    const kant = O.a === clan ? "a" : "b", D = this.rijen("SELECT nr FROM oorlogdeel WHERE oorlog = ? AND kant = ? AND pid = ?", O.id, kant, pid)[0];
    if (!D) return { O, kant, nr: null, over: 0 };
    return { O, kant, nr: D.nr, over: Math.max(0, AANVALLEN_PER - this.rijen("SELECT 1 FROM oorlogaanval WHERE oorlog = ? AND kant = ? AND wie = ?", O.id, kant, D.nr).length) };
  }
  // Ik val nummer doel aan: { aanval, vechter }. De beurt is meteen op; begint het gevecht toch niet, dan aanvalTerug.
  valAan(pid, doel) {
    const P = this.mijnPlek(pid, this.delen.clans.mijn(pid).clan);
    if (!P || Date.now() >= P.O.tot) throw new Fout(409, "Jullie zijn niet (meer) in oorlog.");
    if (!P.nr) throw new Fout(409, "Je doet deze oorlog niet mee. De volgende wel!");
    if (!P.over) throw new Fout(409, "Je hebt al je aanvallen gedaan.");
    const D = this.rijen("SELECT vechter FROM oorlogdeel WHERE oorlog = ? AND kant = ? AND nr = ?", P.O.id, ANDER[P.kant], doel)[0];
    if (!D) throw new Fout(404, "Die strijder is er niet.");
    this.sql.exec("INSERT INTO oorlogaanval (oorlog, kant, wie, doel, t) VALUES (?, ?, ?, ?, ?)", P.O.id, P.kant, P.nr, doel, Date.now());
    const { id } = this.sql.exec("SELECT MAX(id) AS id FROM oorlogaanval").one(), v = JSON.parse(D.vechter), clan = P.O.wie[ANDER[P.kant]].naam;
    return { aanval: id, vechter: { ...v, intro: [v.speler ? `De ghost van ${v.naam} staat klaar voor ${clan}.` : `${v.naam} vecht voor ${clan}.`] } };
  }
  aanvalTerug(aanval) { this.sql.exec("DELETE FROM oorlogaanval WHERE id = ? AND klaar = 0", aanval); }
  // Het gevecht is nagespeeld (uit: van uitkomstVan). Is de oorlog al voorbij, dan telt het niet meer.
  uitslag(aanval, uit) {
    const A = this.rijen("SELECT * FROM oorlogaanval WHERE id = ? AND klaar = 0", aanval)[0]; if (!A) return false;
    if (this.rijen("SELECT 1 FROM oorlog WHERE id = ? AND uitslag IS NOT NULL", A.oorlog).length) return false;
    const deel = Math.round(Math.max(0, Math.min(1, uit.deel ?? 0)) * 100) / 100;
    this.sql.exec("UPDATE oorlogaanval SET sterren = ?, deel = ?, klaar = 1 WHERE id = ?", uit.opgegeven ? 0 : sterrenVan(uit), deel, aanval);
    return true;
  }

  // ---- de buit: één kist voor elke gewonnen oorlog waarin je zelf aanviel
  teHalen(pid) {
    return this.rijen(`SELECT o.id, d.kant, o.uitslag FROM oorlogdeel d JOIN oorlog o ON o.id = d.oorlog WHERE d.pid = ? AND d.buit = 0 AND o.uitslag IS NOT NULL AND o.tot > ?
      AND EXISTS (SELECT 1 FROM oorlogaanval x WHERE x.oorlog = o.id AND x.kant = d.kant AND x.wie = d.nr)`, pid, Date.now() - BUIT_MS).filter((r) => JSON.parse(r.uitslag).winst === r.kant).map((r) => r.id);
  }
  // Meteen afgestreept; lukt het geven niet, dan buitTerug.
  buit(pid) {
    const ids = this.teHalen(pid); if (!ids.length) throw new Fout(409, "Er ligt geen buit voor je klaar.");
    this.zetBuit(pid, ids, 1); return ids;
  }
  buitTerug(pid, ids) { this.zetBuit(pid, ids, 0); }
  zetBuit(pid, ids, v) { for (const id of ids) this.sql.exec("UPDATE oorlogdeel SET buit = ? WHERE oorlog = ? AND pid = ?", v, id, pid); }

  // ---- wat iemand ziet
  overzicht(C, L) { return overzicht(this, C, L); }
  // Voor "ik ben er": { id, tegen, over, buit } of null.
  wacht(pid) {
    const L = this.delen.clans.lid(pid); if (!L) return null;
    const P = this.mijnPlek(pid, L.clan), buit = this.teHalen(pid).length;
    if (!P?.over && !buit) return null;
    return { id: P?.O.id ?? null, tegen: P ? P.O.wie[ANDER[P.kant]].naam : null, over: P?.over ?? 0, buit };
  }
}
