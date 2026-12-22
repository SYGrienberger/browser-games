// Gereedschap voor de tests van het sociale deel (worker/sociaal/): een echte SQLite in het geheugen en een eigen klok.
import { DatabaseSync } from "node:sqlite";
import { faal } from "../hulp.js";
import { kaartVan } from "../../../worker/kaart.js";
import { Fout } from "../../../worker/gemeen.js";
import { vulAan } from "../../../src/spel/winkel.js";

// de SQL van een Durable Object, nagedaan: exec(…).toArray() en .one()
const db = new DatabaseSync(":memory:");
export const sql = { exec(q, ...a) {
  if (!a.length && /;\s*\S/.test(q)) { db.exec(q); return; }
  const rijen = db.prepare(q).all(...a).map((r) => ({ ...r }));
  return { toArray: () => rijen, one: () => { if (rijen.length !== 1) throw new Error("one(): niet precies één rij"); return rijen[0]; } };
} };
// een klok die we vooruit kunnen zetten
const echt = Date.now; let extra = 0; Date.now = () => echt() + extra;
export const later = (ms) => { extra += ms; };
export const nee = (f, status, m) => { try { f(); } catch (e) { if (e instanceof Fout && e.status === status) return e.message; throw e; } faal(m); };
export const is = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) faal(`${m}: ${JSON.stringify(a)} in plaats van ${JSON.stringify(b)}`); };
export const kaart = (naam, nov = 4) => kaartVan(vulAan({ ch: { naam, kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: nov } }));
