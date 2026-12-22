// Clans: wie erin zit en wie de baas is. Het dorp staat in clandorp.js, verzoeken en uitnodigingen in clanvragen.js.
// Rollen: leider (één, mag alles), oudste (neemt mensen aan en bouwt), lid. Gaat de leider weg, dan volgt de oudste
// met de meeste dagen, of anders het lid dat er het langst is. Gaat de laatste weg, dan is de clan er niet meer.
import { BEGIN_DORP } from "../../src/data/clandorp.js";
import { geldigWapen } from "../../src/spel/wapenschild.js";
import { schoneNaam } from "../filter.js";
import { deelCode, Fout } from "../gemeen.js";

const RANG = { lid: 0, oudste: 1, leider: 2 };
const TOON = 20;                                  // zoveel clans in de lijst om te zoeken

export class Clans {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen;
    sql.exec(`CREATE TABLE IF NOT EXISTS clan (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, naam TEXT NOT NULL, sleutel TEXT NOT NULL UNIQUE, wapen TEXT NOT NULL, open INTEGER NOT NULL, kas INTEGER NOT NULL DEFAULT 0, dorp TEXT NOT NULL, bouw TEXT, t INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS clanlid (pid TEXT PRIMARY KEY, clan TEXT NOT NULL, rol TEXT NOT NULL, sinds INTEGER NOT NULL, totaal INTEGER NOT NULL DEFAULT 0, week INTEGER NOT NULL DEFAULT 0, gift INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS clanlid_clan ON clanlid (clan);`);
  }
  // ---- opzoeken
  rij(id) { const r = this.sql.exec("SELECT * FROM clan WHERE id = ?", id).toArray()[0]; return r ? { ...r, open: !!r.open, wapen: JSON.parse(r.wapen), dorp: JSON.parse(r.dorp), bouw: r.bouw ? JSON.parse(r.bouw) : null } : null; }
  lid(pid) { return this.sql.exec("SELECT * FROM clanlid WHERE pid = ?", pid).toArray()[0] ?? null; }
  leden(id) { return this.sql.exec("SELECT * FROM clanlid WHERE clan = ? ORDER BY sinds, pid", id).toArray(); }
  aantal(id) { return this.sql.exec("SELECT COUNT(*) AS n FROM clanlid WHERE clan = ?", id).one().n; }
  // Mijn lidmaatschap; gooit een Fout als ik er geen heb, of niet genoeg te zeggen.
  mijn(pid, rol = "lid") {
    const L = this.lid(pid);
    if (!L) throw new Fout(409, "Je zit niet (meer) in een clan.");
    if (RANG[L.rol] < RANG[rol]) throw new Fout(403, rol === "leider" ? "Dat mag alleen de leider." : "Dat mogen alleen de leider en de oudsten.");
    return L;
  }
  // Hoe een clan er voor een ander uitziet.
  kort(C) { return { id: C.id, naam: C.naam, wapen: C.wapen, open: C.open, hal: C.dorp.hal, leden: this.aantal(C.id), max: this.delen.clandorp.voordeel(C).leden }; }

  // Alles voor het scherm Clan. clan: null als je er geen hebt.
  overzicht(pid) {
    const { mensen, clandorp, clanvragen } = this.delen, nu = Date.now(), L = this.lid(pid);
    if (!L) return { nu, clan: null, uitgenodigd: clanvragen.uitnodigingen(pid), gevraagd: clanvragen.gevraagd(pid) };
    this.delen.clanoorlog.stand(L.clan);           // eerst: een oorlog die net voorbij is, vult de kas
    const C = clandorp.stand(L.clan), baas = RANG[L.rol] > 0;
    const leden = this.leden(C.id).map((l) => { const { lijst, ...k } = mensen.kaart(l.pid) ?? { pid: l.pid, naam: "Onbekend", lv: 1, t: l.sinds, ch: {}, aan: {}, verf: {}, voortgang: {} }; return { ...k, mijn: l.pid === pid, rol: l.rol, sinds: l.sinds, totaal: l.totaal, week: clandorp.giftNu(l) }; });
    return { nu, clan: { ...this.kort(C), code: C.code, rol: L.rol, ...clandorp.overzicht(C, L), oorlog: this.delen.clanoorlog.overzicht(C, L), chat: this.delen.clanchat.ongelezen(pid)?.n ?? 0, leden: leden.sort((a, b) => RANG[b.rol] - RANG[a.rol] || b.totaal - a.totaal), verzoeken: baas ? clanvragen.verzoeken(C.id) : [] } };
  }
  // Clans om bij te gaan. zoek: (een stuk van) de naam; zonder: wie plek heeft, open clans eerst.
  lijst(zoek = "") {
    const z = sleutel(zoek), waar = z ? "WHERE instr(sleutel, ?) > 0" : "";
    return this.sql.exec(`SELECT id FROM clan ${waar} ORDER BY open DESC, t DESC LIMIT 60`, ...(z ? [z] : [])).toArray()
      .map((r) => this.kort(this.delen.clandorp.stand(r.id))).filter((c) => z || c.leden < c.max).slice(0, TOON);
  }

  // ---- beginnen, erbij en weg
  // Mag dit? Geeft { naam, wapen, open } zoals ze bewaard worden. (De server haalt daarna pas het geld weg.)
  keurNieuw(pid, { naam, wapen, open }) {
    if (this.lid(pid)) throw new Fout(409, "Je zit al in een clan.");
    const n = schoneNaam(naam), w = geldigWapen(wapen);
    if (n.length < 3) throw new Fout(400, "Een clannaam heeft minstens 3 letters.");
    if (n === "Batavier") throw new Fout(400, "Die naam kan niet. Kies een andere.");
    if (!w) throw new Fout(400, "Dat schild klopt niet.");
    if (this.sql.exec("SELECT 1 FROM clan WHERE sleutel = ?", sleutel(n)).toArray().length) throw new Fout(409, "Er is al een clan met die naam.");
    return { naam: n, wapen: w, open: open === true };
  }
  maak(pid, wens) {
    const { naam, wapen, open } = this.keurNieuw(pid, wens), nu = Date.now(), id = deelCode(10);
    this.sql.exec("INSERT INTO clan (id, code, naam, sleutel, wapen, open, dorp, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", id, this.nieuweCode(), naam, sleutel(naam), JSON.stringify(wapen), open ? 1 : 0, JSON.stringify(BEGIN_DORP), nu);
    this.zetErbij(pid, id, "leider");
    this.delen.clandorp.schrijf(id, `${this.naam(pid)} heeft de clan opgericht`);
    return id;
  }
  nieuweCode() { for (;;) { const c = deelCode(6); if (!this.sql.exec("SELECT 1 FROM clan WHERE code = ?", c).toArray().length) return c; } }
  naam(pid) { return this.delen.mensen.kaart(pid)?.naam ?? "Iemand"; }
  zetErbij(pid, id, rol) {
    this.sql.exec("INSERT INTO clanlid (pid, clan, rol, sinds) VALUES (?, ?, ?, ?)", pid, id, rol, Date.now());
    this.delen.clanvragen.wegVan(pid);
  }
  // Iemand erbij; gooit een Fout als hij al een clan heeft of als het vol is.
  erbij(pid, id) {
    const C = this.rij(id);
    if (!C) throw new Fout(404, "Die clan bestaat niet (meer).");
    if (this.lid(pid)) throw new Fout(409, "Je zit al in een clan.");
    this.plek(C);
    this.zetErbij(pid, id, "lid");
    this.delen.clandorp.schrijf(id, `${this.naam(pid)} hoort er nu bij`);
    return C.naam;
  }
  plek(C) { const { leden } = this.delen.clandorp.voordeel(this.delen.clandorp.stand(C.id)); if (this.aantal(C.id) >= leden) throw new Fout(409, `${C.naam} zit vol (${leden} leden). Een hogere hal geeft meer plek.`); }

  weg(pid) {
    const { clan, rol } = this.mijn(pid);
    this.sql.exec("DELETE FROM clanlid WHERE pid = ?", pid);
    const over = this.leden(clan);
    if (!over.length) { this.sql.exec("DELETE FROM clan WHERE id = ?", clan); this.delen.clandorp.wegVan(clan); this.delen.clanoorlog.wegClan(clan); this.delen.clanchat.wegClan(clan); return void this.delen.clanvragen.wegClan(clan); }
    this.delen.clandorp.schrijf(clan, `${this.naam(pid)} is weggegaan`);
    if (rol === "leider") { const op = over.find((l) => l.rol === "oudste") ?? over[0]; this.zetRol(op.pid, "leider"); this.delen.clandorp.schrijf(clan, `${this.naam(op.pid)} is nu de leider`); }
  }
  // Wie eruit gaat, kent de clancode: die wordt dan een andere.
  // doe: "oudste", "lid" of "leider" (dan geef je het leiderschap over): alleen de leider. "uit": ook een oudste, maar alleen een gewoon lid.
  beheer(pid, wie, doe) {
    const ik = this.mijn(pid, "oudste"), hij = this.lid(wie);
    if (pid === wie || hij?.clan !== ik.clan) throw new Fout(409, "Die zit niet in je clan.");
    if (ik.rol !== "leider" && !(doe === "uit" && hij.rol === "lid")) throw new Fout(403, "Dat mag alleen de leider.");
    const naam = this.naam(wie), log = (t) => this.delen.clandorp.schrijf(ik.clan, t);
    if (doe === "uit") { this.sql.exec("DELETE FROM clanlid WHERE pid = ?", wie); this.delen.clanvragen.zetNee(ik.clan, wie); this.sql.exec("UPDATE clan SET code = ? WHERE id = ?", this.nieuweCode(), ik.clan); return log(`${naam} is uit de clan gezet`); }
    if (!Object.hasOwn(RANG, doe)) throw new Fout(400, "Wat wil je doen?");
    if (doe === "leider") this.zetRol(pid, "oudste");
    this.zetRol(wie, doe); log(`${naam} is nu ${doe === "lid" ? "gewoon lid" : `de ${doe}`}`.replace("de oudste", "oudste"));
  }
  zetRol(pid, rol) { this.sql.exec("UPDATE clanlid SET rol = ? WHERE pid = ?", rol, pid); }
  // Het schild, en of iedereen er zomaar bij mag (open) of het eerst moet vragen.
  stelIn(pid, { wapen, open }) {
    const { clan } = this.mijn(pid, "leider"), w = geldigWapen(wapen);
    if (!w) throw new Fout(400, "Dat schild klopt niet.");
    this.sql.exec("UPDATE clan SET wapen = ?, open = ? WHERE id = ?", JSON.stringify(w), open === true ? 1 : 0, clan);
  }
}
// Waar we op vergelijken: "De  Wolven" en "de wolven" zijn dezelfde naam.
const sleutel = (naam) => schoneNaam(naam).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
