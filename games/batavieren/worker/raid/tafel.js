// De basis onder een raid (../raid.js): de tafel in opslag, de verbindingen, en de klok. Hier staat wat er
// zonder bericht van een speler gebeurt: een raid maken, zetten doorgeven, de beloning, tijd om, opruimen.
import { DurableObject } from "cloudflare:workers";
import { nieuweTafel, gevechtVan, tijdOm, openbaar, uitkomstVoor, stijlVan, isDuel } from "../../src/spel/raidtafel.js";
import { roep, sociaal } from "../gemeen.js";

const OPRUIMEN = 3 * 3600_000;      // een raid zonder activiteit verdwijnt na een paar uur

export class RaidTafel extends DurableObject {
  // het gevecht houden we in het geheugen zolang hij wakker is (anders opnieuw uit de log)
  async tafel() { return (this.T ??= await this.ctx.storage.get("tafel")); }

  async bewaar() { await this.ctx.storage.put("tafel", this.T); }

  gevecht() { return (this.g ??= this.T.fase === "lobby" ? null : gevechtVan(this.T)); }

  // RPC van worker/api.js: een nieuwe raid maken
  // (opties.alleen: wie erin mogen, bij een tweegevecht)
  async maak(raid, lobby, opties = {}) {
    if (await this.tafel()) return false;
    this.T = nieuweTafel(raid, lobby, opties);
    await this.bewaar();
    await this.ctx.storage.setAlarm(Date.now() + OPRUIMEN);
    return true;
  }

  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Alleen WebSocket.", { status: 426 });
    if (!(await this.tafel())) return new Response("Deze raid bestaat niet.", { status: 404 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({});
    return new Response(null, { status: 101, webSocket: client });
  }

  stuur(ws, m) { try { ws.send(JSON.stringify(m)); } catch { /* verbinding al weg */ } }

  iedereen(m) { for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.pid) this.stuur(ws, m); }

  // RPC van worker/api.js: de uitgedaagde wil niet. Iedereen hoort het, en de tafel verdwijnt.
  async afgewezen(tekst) {
    const T = await this.tafel(); if (!T || T.fase !== "lobby") return false;
    this.iedereen({ type: "fout", tekst, einde: true });
    for (const ws of this.ctx.getWebSockets()) try { ws.close(1000, "afgewezen"); } catch { /* */ }
    await this.ctx.storage.deleteAll();
    this.T = null; this.g = null;
    return true;
  }

  // RPC van worker/api/sociaal.js: pid zit in deze lobby en mag er nog iemand bij vragen? Geeft { raid, spelers }, of null.
  async lobbyVan(pid) {
    const T = await this.tafel();
    return T?.fase === "lobby" && !isDuel(T) && T.spelers.some((s) => s.pid === pid) ? { raid: T.raid, spelers: T.spelers.map((s) => s.pid) } : null;
  }

  // het begint, of gaat niet door: niemand hoeft meer te antwoorden op een uitdaging of een uitnodiging
  async afgelopen() { await sociaal(this.env, "oproepen", "weg", this.T.lobby).catch(() => {}); }

  // nieuwe acties naar iedereen, de klok opnieuw, en aan het eind de beloning
  async verder(vanaf) {
    const T = this.T;
    this.iedereen({ type: "acties", vanaf, acties: T.log.slice(vanaf), tafel: openbaar(T, this.gevecht()) });
    if (T.fase === "klaar") return this.einde();
    await this.ctx.storage.setAlarm(T.tot);
  }

  async einde() {
    const T = this.T;
    this.iedereen({ type: "klaar", winnaar: T.uitkomst.winnaar, opgegeven: T.uitkomst.opgegeven });
    // elke speler: het grootboek bij (en de ranglijst), met ervaring zoals het spel die ook
    // rekent (data/ervaring.js). Wie opgaf, krijgt die niet (zijn spel deed dat ook niet).
    const g = this.gevecht();
    for (const s of T.spelers) {
      const sp = await this.ctx.storage.get(`speler:${s.pid}`); if (!sp) continue;
      await roep(this.env, sp.id, "raidKlaar", sp.id, T.raid, uitkomstVoor(T, g, s.pid), stijlVan(T, s.pid)).catch(() => {});
    }
    await this.ctx.storage.setAlarm(Date.now() + OPRUIMEN);
  }

  async alarm() {
    const T = await this.tafel(); if (!T) return;
    if (T.fase === "gevecht") {
      if (Date.now() >= (T.tot ?? 0)) {
        const g = this.gevecht(), vanaf = g.log.length;
        tijdOm(T, g);
        await this.bewaar();
        return this.verder(vanaf);
      }
      return this.ctx.storage.setAlarm(T.tot);
    }
    // lobby of klaar en lang niets gebeurd: opruimen
    for (const ws of this.ctx.getWebSockets()) try { ws.close(1000, "opgeruimd"); } catch { /* */ }
    await this.ctx.storage.deleteAll();
    this.T = null; this.g = null;
  }
}
