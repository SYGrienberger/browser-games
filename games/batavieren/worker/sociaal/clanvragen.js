// Bij een clan komen: met de clancode of bij een open clan meteen; anders vraag je het (soort "verzoek"), en een
// leider of oudste zegt ja of nee. Andersom kun je een vriend uitnodigen ("uitnodiging"). Een nee hoort de vrager niet.
import { Fout } from "../gemeen.js";

export const GELDIG_MS = 14 * 86_400_000;
const MAX_OPEN = 5, MAX_UIT = 30, POGING_PER_MIN = 10;

export class Clanvragen {
  constructor(sql, delen) {
    this.sql = sql; this.delen = delen; this.keer = new Map();
    sql.exec(`CREATE TABLE IF NOT EXISTS clanvraag (clan TEXT NOT NULL, pid TEXT NOT NULL, soort TEXT NOT NULL, van TEXT NOT NULL, staat TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (clan, pid, soort));
      CREATE INDEX IF NOT EXISTS clanvraag_pid ON clanvraag (pid, soort);`);
  }
  staat(clan, pid, soort) { return this.sql.exec("SELECT staat FROM clanvraag WHERE clan = ? AND pid = ? AND soort = ? AND t > ?", clan, pid, soort, Date.now() - GELDIG_MS).toArray()[0]?.staat ?? null; }
  zet(clan, pid, soort, van, staat) { this.sql.exec("INSERT OR REPLACE INTO clanvraag (clan, pid, soort, van, staat, t) VALUES (?, ?, ?, ?, ?, ?)", clan, pid, soort, van, staat, Date.now()); }
  open(waar, ...a) { return this.sql.exec(`SELECT clan, pid, van, t, staat FROM clanvraag WHERE ${waar} AND t > ? ORDER BY t DESC LIMIT ?`, ...a, Date.now() - GELDIG_MS, MAX_UIT).toArray(); }

  // Wie wil erbij: [{ pid, naam, lv, t }] (voor de leider en de oudsten)
  verzoeken(clan) { return this.open("clan = ? AND soort = 'verzoek' AND staat = 'open'", clan).map((r) => { const k = this.delen.mensen.kaart(r.pid); return k && { pid: r.pid, naam: k.naam, lv: k.lv, t: r.t }; }).filter(Boolean); }
  // Wie nodigde mij uit: [{ clan, naam, van, door, t }]
  uitnodigingen(pid) {
    if (this.delen.clans.lid(pid)) return [];
    return this.open("pid = ? AND soort = 'uitnodiging' AND staat = 'open'", pid).map((r) => { const C = this.delen.clans.rij(r.clan); return C && { ...this.delen.clans.kort(C), van: r.van, door: this.delen.clans.naam(r.van), t: r.t }; }).filter(Boolean);
  }
  // Welke clans vroeg ik (ook als het nee was: dat hoor je niet).
  gevraagd(pid) { return this.open("pid = ? AND soort = 'verzoek'", pid).map((r) => this.delen.clans.rij(r.clan)).filter(Boolean).map((C) => ({ id: C.id, naam: C.naam })); }
  // Voor "ik ben er": waar kun je op antwoorden? { uitnodigingen: [{ van, naam, clan, id }], verzoeken: aantal }
  wacht(pid) {
    const L = this.delen.clans.lid(pid);
    return { uitnodigingen: this.uitnodigingen(pid).map((u) => ({ van: u.van, naam: u.door, clan: u.naam, id: u.id })), verzoeken: L && L.rol !== "lid" ? this.verzoeken(L.clan).length : 0 };
  }

  // wie: { code } (meteen erbij) of { id } (open: meteen; anders een verzoek). Geeft { naam, lid }.
  erbij(pid, wie) {
    this.rustig(pid);
    const { clans } = this.delen;
    if (clans.lid(pid)) throw new Fout(409, "Je zit al in een clan.");
    const id = wie.code ? this.sql.exec("SELECT id FROM clan WHERE code = ?", wie.code).toArray()[0]?.id : wie.id, C = id && clans.rij(id);
    if (!C) throw new Fout(404, wie.code ? "Die clancode kennen we niet." : "Die clan bestaat niet (meer).");
    const eruit = this.staat(C.id, pid, "verzoek") === "nee";
    // wie eruit is gezet (of een nee kreeg), komt niet zomaar terug bij een open clan; met de code wel
    if (wie.code || (C.open && !eruit)) return { naam: clans.erbij(pid, C.id), lid: true };
    clans.plek(C);
    if (this.staat(C.id, pid, "verzoek")) throw new Fout(409, `Je hebt het ${C.naam} al gevraagd.`);
    if (this.open("pid = ? AND soort = 'verzoek' AND staat = 'open'", pid).length >= MAX_OPEN) throw new Fout(409, "Je hebt al genoeg clans gevraagd. Wacht even op antwoord.");
    this.zet(C.id, pid, "verzoek", pid, "open");
    return { naam: C.naam, lid: false };
  }
  // Een leider of oudste antwoordt op het verzoek van wie.
  antwoord(pid, wie, ja) {
    const { clan } = this.delen.clans.mijn(pid, "oudste");
    if (this.staat(clan, wie, "verzoek") !== "open") throw new Fout(409, "Dat verzoek is er niet meer.");
    if (!ja) return void this.zetNee(clan, wie);
    if (this.delen.clans.lid(wie)) { this.wegVan(wie); throw new Fout(409, "Die zit intussen in een andere clan."); }
    this.delen.clans.erbij(wie, clan);
  }
  // Een vriend uitnodigen. Blokkeert die jou, dan lijkt het gewoon verstuurd.
  nodig(pid, wie) {
    const { clans, vrienden, mensen, toezicht } = this.delen, { clan } = clans.mijn(pid, "oudste"), naam = mensen.kaart(wie)?.naam;
    if (!naam || !vrienden.zijn(pid, wie)) throw new Fout(403, "Je kunt alleen vrienden uitnodigen.");
    if (clans.lid(wie)) throw new Fout(409, `${naam} zit al in een clan.`);
    clans.plek(clans.rij(clan));
    if (this.staat(clan, wie, "uitnodiging")) throw new Fout(409, `${naam} is al uitgenodigd.`);
    this.zet(clan, wie, "uitnodiging", pid, toezicht.blokkeert(wie, pid) ? "nee" : "open");
    return { naam };
  }
  // pid antwoordt op een uitnodiging van clan id.
  neemAan(pid, id, ja) {
    if (this.staat(id, pid, "uitnodiging") !== "open") throw new Fout(409, "Die uitnodiging is er niet meer.");
    if (!ja) return void this.zet(id, pid, "uitnodiging", pid, "nee");
    this.delen.clans.erbij(pid, id);
  }
  zetNee(clan, pid) { this.zet(clan, pid, "verzoek", pid, "nee"); }
  wegVan(pid) { this.sql.exec("DELETE FROM clanvraag WHERE pid = ?", pid); }
  wegClan(clan) { this.sql.exec("DELETE FROM clanvraag WHERE clan = ?", clan); }

  rustig(pid) {
    const nu = Date.now(), k = (this.keer.get(pid) ?? []).filter((t) => nu - t < 60_000);
    if (k.length >= POGING_PER_MIN) throw new Fout(429, "Even rustig aan.");
    if (this.keer.size > 500) this.keer.clear();
    this.keer.set(pid, [...k, nu]);
  }
}
