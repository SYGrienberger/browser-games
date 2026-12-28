// De adressen van de server: ROUTES hieronder (een groep adressen mag in een eigen bestand in api/). Een route krijgt R:
//   R.req, R.env, R.ctx, R.url
//   R.code()             de spelercode uit de header X-Code: { id, token }; anders 401
//   R.data(max?)         de JSON uit het bericht; te groot 413, geen JSON 400
//   R.speler(methode, …) een methode van de Speler (Durable Object) van deze code
//   R.pid()              zijn publieke id
// en geeft gewone data terug (wordt JSON) of een Response. Fout: gooi new Fout(status, "tekst").
import { metGrootboek } from "./scheidsrechter.js";
import { werkBij } from "./kaart.js";
import { SOCIAAL } from "./api/sociaal.js";
import { BERICHTEN } from "./api/berichten.js";
import { CLANS } from "./api/clans.js";
import { CLANCHAT } from "./api/clanchat.js";
import { CLANOORLOG, meldAanval } from "./api/clanoorlog.js";
import { randomHex, leesCode, pidVan, Fout, roep, ranglijst, raidVan, nieuweLobby, sociaal, clanVan } from "./gemeen.js";
import { raidRegels } from "../src/data/modi/raid.regels.js";
import { RAIDS } from "../src/data/raids.js";

const MAX = 100_000;               // bytes; een save is een paar kB
const PID = /^[0-9a-f]{12}$/, LOBBY = /^[A-Z0-9]{5}$/;

const ROUTES = {
  async "POST /api/nieuw"({ env }) {
    for (let i = 0; i < 3; i++) {
      const id = randomHex(5), token = randomHex(16);
      try { await roep(env, id, "maak", token); return { code: `${id}.${token}` }; }
      catch (e) { if (!(e instanceof Fout && e.status === 409)) throw e; }
    }
    throw new Fout(500, "Probeer het nog eens.");
  },

  // ---- de save
  async "GET /api/spel"({ env, code }) {
    const c = code();
    return alsSpeler(env, c, () => roep(env, c.id, "lees", c.token));
  },
  async "PUT /api/spel"({ env, ctx, code, data }) {
    const c = code(), { data: save, lijst } = (await data()) ?? {};
    if (!save || typeof save !== "object" || !save.ch) throw new Fout(400, "Geen strijder in de data.");
    const { t, sinds, boek, stijl } = await alsSpeler(env, c, () => roep(env, c.id, "schrijf", c.token, JSON.stringify(save)));
    // pas na een geldige code: de ranglijst bijwerken (op de achtergrond)
    ctx.waitUntil(pidVan(c.id).then((pid) => werkBij(env, pid, { data: save, boek, stijl, sinds }, lijst !== false)).catch(() => {}));
    return { t };
  },

  // ---- gevechten en handelingen
  async "POST /api/gevecht"({ env, code, data, speler, pid }) {
    code();
    const b = (await data()) ?? {};
    if (b.n?.modus === "oorlog") throw new Fout(400, "Een aanval begint via de clanoorlog.");      // api/clanoorlog.js kiest de tegenstander
    return speler("begin", b.data, b.gebied, b.n, await clanVan(env, await pid()));
  },
  // een gevecht zonder nummer, gespeeld toen wij er niet (op tijd) waren
  async "POST /api/gevecht/na"({ env, ctx, code, data, speler, pid }) {
    const c = code(), b = (await data()) ?? {}, r = await speler("na", b, c.id), wie = await pid();
    ctx.waitUntil(werkBij(env, wie, r, b.lijst !== false).catch(() => {}));
    return { uitkomst: r.uitkomst, boek: r.boek };
  },
  async "POST /api/gevecht/klaar"({ env, ctx, code, data, speler, pid }) {
    const c = code(), b = (await data()) ?? {};
    const r = await speler("klaar", String(b.id ?? ""), b.acties, !!b.opgegeven, c.id);
    await meldAanval(env, r.aanval, r.uitkomst);
    const wie = await pid();
    ctx.waitUntil(werkBij(env, wie, r, b.lijst !== false).catch(() => {}));
    return { uitkomst: r.uitkomst, weg: r.weg, boek: r.boek };
  },
  async "POST /api/handeling"({ code, data, speler }) {
    code();
    const b = await data(4000);
    return speler("handel", String(b?.soort ?? ""), b?.args ?? {});
  },

  // ---- raids: een nieuwe lobby; meedoen gaat via een WebSocket (worker/raid.js)
  async "POST /api/raid"({ env, code, data, speler }) {
    code();
    const b = await data();
    if (!Object.hasOwn(RAIDS, b?.raid)) throw new Fout(404, "Die raid bestaat niet.");
    const { data: save, boek } = await speler("raidSpeler");
    if (!save?.ch) throw new Fout(400, "Bij deze code hoort nog geen strijder.");
    if (!raidRegels({ id: RAIDS[b.raid].gebied }, { id: b.raid }).magMee(metGrootboek(save, boek ?? {}))) throw new Fout(403, "Deze raid is nog dicht voor jou.");
    return { lobby: await nieuweLobby(env, b.raid) };
  },
  async "GET /api/raid/*"({ req, env }, lobby) {
    if (!LOBBY.test(lobby)) throw new Fout(404, "Niet gevonden.");
    if (!eigenSite(req)) throw new Fout(403, "Alleen vanaf de site zelf.");
    return raidVan(env, lobby).fetch(req);
  },

  async "GET /api/ranglijst"({ env, url }) {
    const q = url.searchParams, ik = q.get("ik"), soort = q.get("soort");
    const online = await sociaal(env, "mensen", "wieOnline");
    return ranglijst(env).lijst(["sterk", "actief", "online"].includes(soort) ? soort : "level", PID.test(ik ?? "") ? ik : null, online);
  },

  ...SOCIAAL,        // vrienden, uitdagen, meevragen (api/sociaal.js)
  ...BERICHTEN,      // berichten, blokkeren, melden (api/berichten.js)
  ...CLANS, ...CLANOORLOG, ...CLANCHAT,          // clans, hun dorp, oorlogen en chat (api/clan*.js)
};

// ------------------------------------------------------------------ hoe een verzoek bij zijn route komt

export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function api(req, env, pad, ctx) {
  // schrijven mag alleen vanaf de site zelf
  if (req.method !== "GET" && !eigenSite(req)) throw new Fout(403, "Alleen vanaf de site zelf.");
  // "/api/raid/*": het laatste stuk van het pad is het tweede argument van de route
  const los = `${req.method} ${pad}`, i = los.lastIndexOf("/");
  const [f, deel] = Object.hasOwn(ROUTES, los) ? [ROUTES[los]] : [ROUTES[`${los.slice(0, i)}/*`], los.slice(i + 1)];
  if (!f) throw new Fout(404, "Niet gevonden.");
  const code = () => { const c = leesCode(req.headers.get("X-Code")); if (!c) throw new Fout(401, "Geen geldige code."); return c; };
  const data = async (max = MAX) => {
    const tekst = await req.text();
    if (tekst.length > max) throw new Fout(413, "Te veel data.");
    try { return JSON.parse(tekst); } catch { throw new Fout(400, "Ongeldige JSON."); }
  };
  const speler = (methode, ...args) => { const c = code(); return roep(env, c.id, methode, c.token, ...args); };
  const r = await f({ req, env, ctx, url: new URL(req.url), code, data, speler, pid: () => pidVan(code().id) }, deel);
  return r instanceof Response ? r : json(r);
}

// Het spel heette eerst "arena": codes van toen staan in die worker (binding ARENA). Kennen we
// een code hier niet, dan halen we hem daar één keer op en bewaren hem hier, met dezelfde token.
async function haalOud(env, c) {
  if (!env.ARENA) return false;
  const r = await env.ARENA.fetch("https://arena.grienberger.net/api/spel", { headers: { "X-Code": `${c.id}.${c.token}` } }).catch(() => null);
  if (!r?.ok) return false;
  const { data } = await r.json().catch(() => ({}));
  try { await roep(env, c.id, "maak", c.token); }
  catch (e) { if (e instanceof Fout && e.status === 409) return false; throw e; }
  if (data) await roep(env, c.id, "schrijf", c.token, JSON.stringify(data));
  return true;
}
async function alsSpeler(env, c, f) {
  try { return await f(); }
  catch (e) { if (e instanceof Fout && e.status === 401 && (await haalOud(env, c))) return f(); throw e; }
}

// Schrijven mag alleen vanaf de site zelf (een browser stuurt bij POST/PUT altijd Origin mee).
function eigenSite(req) {
  const o = req.headers.get("Origin");
  try { return !!o && new URL(o).host === new URL(req.url).host; } catch { return false; }
}
