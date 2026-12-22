// De ranglijst: één Durable Object voor iedereen, met een SQLite-tabel. Ook wie er online is, de
// uitdagingen voor een tweegevecht, en van wie de unieke items zijn.
import { DurableObject } from "cloudflare:workers";
import { levelNu, levelVan, beginXp } from "../src/spel/level.js";
import { REGELS } from "../src/data/gevechten.js";

const WINST_PER_MIN = 2, WINST_START = 3;
const BEGIN_LV = levelVan(beginXp({ woud: 4, noviomagus: 4 }));   // iedereen op de lijst is minstens zo ver
const STAD_KLAAR = REGELS.noviomagus.verhaal.length;               // de kampioen van de arena verslagen
const ONLINE_MS = 30_000;          // zo lang na je laatste "ik ben er" ben je online (het spel vraagt elke 8 s)
const UITDAGING_MS = 120_000;      // zo lang staat een uitdaging open

const DAG = 86_400_000;

// Alleen wat de ranglijst nodig heeft, en alleen in een veilige vorm (de save komt van de speler).
const tekst = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n) : "");
const getal = (v, max = 1e7) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const kleur = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
function plat(o, maak, max = 16) {
  const r = {};
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o).slice(0, max)) { const w = maak(v); if (/^[a-z0-9_-]{1,20}$/i.test(k) && w !== undefined && w !== "") r[k] = w; }
  return r;
}
// Een naam op de ranglijst: letters (ook met accenten), cijfers, spatie en ' - . en geen scheldwoorden.
// Lange scheldwoorden tellen overal in de naam, korte alleen als heel woord (anders vallen Janus,
// Sextus en Pikachu er ook onder).
const SCHELD_IN = /(kanker|klootzak|mongool|hitler|fuck|nigg|tering|tyfus|neuke|porn|hoere)/;
const SCHELD_WOORD = new Set(["kut", "lul", "hoer", "pik", "anus", "sex", "seks", "shit", "bitch", "cunt", "fag", "slut", "whore", "penis", "nazi", "neuk", "slet"]);
export function schoneNaam(v) {
  const n = tekst(v, 16).normalize("NFC").replace(/[^\p{L}\p{N} '.-]/gu, "").replace(/\s+/g, " ").trim();
  if (!n || !/\p{L}/u.test(n)) return "";
  const laag = n.toLowerCase(), woorden = laag.split(/[^\p{L}]+/u).filter(Boolean);
  const vies = SCHELD_IN.test(woorden.join("")) || woorden.some((w) => SCHELD_WOORD.has(w)) || SCHELD_WOORD.has(woorden.join(""));
  return vies ? "Batavier" : n;
}
// De kleuren van wat iemand draagt, als één verf-object (zoals verfVan in spel/inventaris.js).
// Sinds save v4 heeft elk exemplaar in data.inventaris zijn eigen verf; daarvoor stond het in data.verf.
const OUDE_VERF = { boven: ["boven", "kleur"], trim: ["boven", "trim"], onder: ["onder", "kleur"], mantel: ["mantel", "kleur"], schild: ["schild", "kleur"], schild2: ["schild", "kleur2"], patroon: ["schild", "patroon"] };
function verfVan(data) {
  if (!Array.isArray(data.inventaris)) return data.verf;
  const v = {};
  for (const [slot, uid] of Object.entries(data.aan ?? {})) {
    const x = data.inventaris.find((x) => x?.uid === uid); if (!x?.verf || typeof x.verf !== "object") continue;
    for (const [oud, [s, veld]] of Object.entries(OUDE_VERF)) if (s === slot && x.verf[veld] != null) v[oud] = x.verf[veld];
  }
  return v;
}
// boek: het grootboek van de server (worker/scheidsrechter.js); daaruit komen overwinningen en voortgang.
export function samenvatting(data, boek = null) {
  const ch = data?.ch; if (!ch || typeof ch !== "object") return null;
  const naam = schoneNaam(ch.naam); if (!naam) return null;
  if (boek) data = { ...data, winst: boek.winst, verlies: boek.verlies, voortgang: boek.voortgang };
  // pas op de lijst als je Noviomagus hebt uitgespeeld (zoals ranglijstOpen in het spel); wie er al
  // op stond maar nog niet zo ver is, gaat er bij de volgende keer opslaan af
  if (!(getal(data.voortgang?.noviomagus, 99) >= STAD_KLAAR)) return null;
  return {
    naam, winst: getal(data.winst), verlies: getal(data.verlies),
    info: {
      ch: { ...plat(ch, (v) => (typeof v === "number" ? getal(v, 99) : tekst(v, 20))), naam },
      // aan: per slot de uid van een exemplaar ("leer~k3x9"): op de lijst alleen de soort
      aan: plat(data.aan, (v) => tekst(String(v).split("~")[0], 30)),
      verf: plat(verfVan(data), (v) => kleur(v) ?? (typeof v === "string" && /^[a-z]{1,12}$/.test(v) ? v : undefined)),
      voortgang: plat(data.voortgang, (v) => getal(v, 99)),
      duel: { w: getal(boek?.duel?.w ?? 0), v: getal(boek?.duel?.v ?? 0) },
      lv: levelNu(boek ?? data),      // (oude rijen hebben level: het totaal van de skills van toen)
    },
  };
}

export class Ranglijst extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelers (pid TEXT PRIMARY KEY, naam TEXT NOT NULL, winst INTEGER NOT NULL, verlies INTEGER NOT NULL, t INTEGER NOT NULL, info TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS op_winst ON spelers (winst DESC, t DESC);
      CREATE INDEX IF NOT EXISTS op_tijd ON spelers (t DESC);
      CREATE TABLE IF NOT EXISTS uniek (basis TEXT PRIMARY KEY, pid TEXT NOT NULL, t INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS aanwezig (pid TEXT PRIMARY KEY, t INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS uitdaging (lobby TEXT PRIMARY KEY, van TEXT NOT NULL, naam TEXT NOT NULL, naar TEXT NOT NULL, t INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS uitdaging_naar ON uitdaging (naar, t);`);
  }
  // ---- tweegevechten
  // Je bent er (het spel vraagt elke paar seconden naar uitdagingen). Geeft de open uitdagingen voor jou.
  hier(pid) {
    const nu = Date.now();
    this.sql.exec("INSERT INTO aanwezig (pid, t) VALUES (?, ?) ON CONFLICT (pid) DO UPDATE SET t = excluded.t", pid, nu);
    // af en toe opruimen
    if (Math.random() < 0.05) { this.sql.exec("DELETE FROM aanwezig WHERE t < ?", nu - DAG); this.sql.exec("DELETE FROM uitdaging WHERE t < ?", nu - UITDAGING_MS); }
    return this.sql.exec("SELECT van, naam, lobby, t FROM uitdaging WHERE naar = ? AND t > ? ORDER BY t DESC LIMIT 3", pid, nu - UITDAGING_MS).toArray();
  }
  online(pid) { return (this.sql.exec("SELECT t FROM aanwezig WHERE pid = ?", pid).toArray()[0]?.t ?? 0) > Date.now() - ONLINE_MS; }
  // Mag van naar uitdagen? Geeft een reden als het niet mag (RPC: geen Error-eigenschappen), anders null.
  magUitdagen(van, naar) {
    if (van === naar) return "Jezelf uitdagen gaat niet.";
    if (!this.sql.exec("SELECT 1 FROM spelers WHERE pid = ?", naar).toArray().length) return "Die Batavier staat niet op de ranglijst.";
    if (!this.online(naar)) return "Die Batavier is nu niet online.";
    const nu = Date.now();
    if (this.sql.exec("SELECT COUNT(*) AS n FROM uitdaging WHERE van = ? AND t > ?", van, nu - UITDAGING_MS).one().n >= 3) return "Je hebt al genoeg uitdagingen openstaan. Wacht even.";
    if (this.sql.exec("SELECT 1 FROM uitdaging WHERE van = ? AND naar = ? AND t > ?", van, naar, nu - UITDAGING_MS).toArray().length) return "Je hebt deze Batavier net al uitgedaagd.";
    return null;
  }
  uitdaag(van, naam, naar, lobby) {
    this.sql.exec("INSERT INTO uitdaging (lobby, van, naam, naar, t) VALUES (?, ?, ?, ?, ?)", lobby, van, naam, naar, Date.now());
  }
  // Een uitdaging weg (aangenomen, afgewezen of vervallen). pid: alleen als die erbij hoort. Geeft hem terug.
  uitdagingWeg(lobby, pid = null) {
    const r = this.sql.exec("SELECT * FROM uitdaging WHERE lobby = ?", lobby).toArray()[0];
    if (!r || (pid && r.naar !== pid && r.van !== pid)) return null;
    this.sql.exec("DELETE FROM uitdaging WHERE lobby = ?", lobby);
    return r;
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
  // s = samenvatting(save), of null om de speler van de lijst te halen; sinds = wanneer de code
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
  // "online": wie het spel nu open heeft (om uit te dagen)
  lijst(soort = "level", ik = null, n = 50) {
    const nu = Date.now(), LV = `COALESCE(json_extract(info, '$.lv'), ${BEGIN_LV})`;
    const rij = (r) => ({ pid: r.pid, naam: r.naam, winst: r.winst, verlies: r.verlies, t: r.t, online: this.online(r.pid), lv: BEGIN_LV, ...JSON.parse(r.info) });
    const spelers = (soort === "actief"
      ? this.sql.exec("SELECT * FROM spelers WHERE t > ? ORDER BY t DESC LIMIT ?", nu - 7 * DAG, n)
      : soort === "online"
        ? this.sql.exec("SELECT s.* FROM spelers s JOIN aanwezig a ON a.pid = s.pid WHERE a.t > ? ORDER BY s.winst DESC LIMIT ?", nu - ONLINE_MS, n)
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
      online: this.sql.exec("SELECT COUNT(*) AS n FROM aanwezig WHERE t > ?", nu - ONLINE_MS).one().n,
    };
  }
}
