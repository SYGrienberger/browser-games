// Het oude adres van Batavieren (arena.grienberger.net). Hier staan de exportcodes van vóór de
// verhuizing; batavieren.grienberger.net haalt ze op via een service binding. De site zelf stuurt door.
//
// Een code is "<id 10 hex>.<token 32 hex>". Elke speler is één Durable Object (op id); de server
// bewaart alleen een hash van de token. Wie de code heeft, speelt als jou.
//
//   POST /api/nieuw                      -> { code }
//   GET  /api/spel     (X-Code: <code>)  -> { data, t }
//   PUT  /api/spel     (X-Code) { data } -> { t }
import { DurableObject } from "cloudflare:workers";

const MAX = 200_000;   // bytes; een save is een paar kB
const CODE_RE = /^([0-9a-f]{10})\.([0-9a-f]{32})$/;

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
function gelijk(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export function leesCode(tekst) {
  const m = CODE_RE.exec(String(tekst ?? "").trim().toLowerCase());
  return m ? { id: m[1], token: m[2] } : null;
}

class Fout extends Error { constructor(status, bericht) { super(bericht); this.status = status; } }

// ------------------------------------------------------------------ één speler

export class Speler extends DurableObject {
  // Fouten gaan als waarde terug: eigen eigenschappen van een Error overleven RPC niet.
  async call(methode, ...args) {
    if (!["maak", "lees", "schrijf"].includes(methode)) return { err: { status: 400, bericht: "Onbekend" } };
    try { return { ok: await this[methode](...args) }; }
    catch (e) { if (e instanceof Fout) return { err: { status: e.status, bericht: e.message } }; throw e; }
  }
  async maak(token) {
    if (await this.ctx.storage.get("meta")) throw new Fout(409, "Bestaat al.");
    await this.ctx.storage.put("meta", { hash: await sha256(token), sinds: Date.now() });
    return true;
  }
  async controleer(token) {
    const meta = await this.ctx.storage.get("meta");
    if (!meta || !gelijk(await sha256(token), meta.hash)) throw new Fout(401, "Die code kennen we niet.");
  }
  async lees(token) {
    await this.controleer(token);
    const s = await this.ctx.storage.get("spel");
    return s ? { data: JSON.parse(s.json), t: s.t } : { data: null, t: null };
  }
  async schrijf(token, json) {
    await this.controleer(token);
    const t = Date.now();
    await this.ctx.storage.put("spel", { json, t });
    return { t };
  }
}

// ------------------------------------------------------------------ HTTP

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function roep(env, id, methode, ...args) {
  const r = await env.SPELERS.get(env.SPELERS.idFromName(`speler:${id}`)).call(methode, ...args);
  if (r.err) throw new Fout(r.err.status, r.err.bericht);
  return r.ok;
}

async function api(req, env, pad) {
  if (pad === "/api/nieuw" && req.method === "POST") {
    for (let i = 0; i < 3; i++) {
      const id = randomHex(5), token = randomHex(16);
      try { await roep(env, id, "maak", token); return json({ code: `${id}.${token}` }); }
      catch (e) { if (!(e instanceof Fout && e.status === 409)) throw e; }
    }
    throw new Fout(500, "Probeer het nog eens.");
  }
  if (pad === "/api/spel") {
    const c = leesCode(req.headers.get("X-Code"));
    if (!c) throw new Fout(401, "Geen geldige code.");
    if (req.method === "GET") return json(await roep(env, c.id, "lees", c.token));
    if (req.method === "PUT") {
      const tekst = await req.text();
      if (tekst.length > MAX) throw new Fout(413, "Te veel data.");
      let data;
      try { data = JSON.parse(tekst).data; } catch { throw new Fout(400, "Ongeldige JSON."); }
      if (!data || typeof data !== "object" || !data.ch) throw new Fout(400, "Geen strijder in de data.");
      return json(await roep(env, c.id, "schrijf", c.token, JSON.stringify(data)));
    }
  }
  throw new Fout(404, "Niet gevonden.");
}

export default {
  async fetch(req, env) {
    const pad = new URL(req.url).pathname;
    if (pad.startsWith("/api/")) {
      try { return await api(req, env, pad); }
      catch (e) { return e instanceof Fout ? json({ fout: e.message }, e.status) : json({ fout: "Serverfout." }, 500); }
    }
    return env.ASSETS.fetch(req);
  },
};
