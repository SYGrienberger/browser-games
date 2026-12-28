// Een raid op de server: één Durable Object per lobbycode, met een WebSocket per speler
// (hibernation: tussen de zetten door kost hij niets). Het verloop zelf staat in de raidtafel
// (src/spel/raidtafel.js); de opslag en de klok in raid/tafel.js. Hier: wat er gebeurt als een speler iets stuurt.
//
// Berichten van een speler:   { type: "hallo", code }       eerste bericht: wie je bent (je exportcode)
//                             { type: "start" }              de host begint
//                             { type: "zet", actie }         je zet als je aan de beurt bent
//                             { type: "kracht", id }         je kiest een kracht (samen overleven, tussen twee golven)
//                             { type: "roep", i, doel? }     een kreet (KRETEN in data/raids.js)
//                             { type: "weg" }                je verlaat de lobby (of het gevecht: de computer neemt je over)
// Berichten naar de spelers:  { type: "lobby", tafel }       wie er zijn (bij elke wijziging)
//                             { type: "start", tafel, opzet, bron, ik }   het gevecht begint (ook bij terugkomen)
//                             { type: "acties", vanaf, acties, tafel }    nieuwe zetten, in volgorde
//                             { type: "roep", wie, i, doel? }             iemand roept iets
//                             { type: "klaar", winnaar, opgegeven? }  het gevecht is voorbij
//                                                            (opgegeven: de naam van wie wegliep, in een tweegevecht)
//
// Een tweegevecht (raid "duel") komt van een uitdaging op de ranglijst (worker/api/sociaal.js): alleen
// die twee mogen erin, het begint vanzelf zodra ze er allebei zijn, en weglopen is opgeven.
//                             { type: "fout", tekst }
import { erbij, eraf, begin, zet, openbaar, isDuel, klaarVoorStart, los, terug, loopWeg, Nee } from "../src/spel/raidtafel.js";
import { kiesKracht, iedereenKoos } from "../src/spel/golftafel.js";
import { tafelRegels } from "../src/data/modi/raid.regels.js";
import { levelNu } from "../src/spel/level.js";
import { KRETEN } from "../src/data/raids.js";
import { metGrootboek } from "./scheidsrechter.js";
import { leesCode, pidVan, roep, Fout } from "./gemeen.js";
import { RaidTafel } from "./raid/tafel.js";

const ROEP_MS = 1500;               // zo vaak mag je iets roepen

export class Raid extends RaidTafel {
  async webSocketMessage(ws, tekst) {
    let m; try { m = JSON.parse(tekst); } catch { return; }
    const T = await this.tafel(); if (!T) return this.stuur(ws, { type: "fout", tekst: "Deze raid bestaat niet meer." });
    const wie = ws.deserializeAttachment() ?? {};
    try {
      if (m.type === "hallo") return await this.hallo(ws, m.code);
      if (!wie.pid) return this.stuur(ws, { type: "fout", tekst: "Zeg eerst hallo." });
      if (m.type === "start") return await this.start(wie.pid);
      if (m.type === "zet") return await this.zet(wie.pid, m.actie);
      if (m.type === "kracht") return await this.kracht(wie.pid, m.id);
      if (m.type === "roep") return this.roep(ws, wie, m);
      if (m.type === "weg") return await this.weg(ws, wie.pid);
    } catch (e) {
      if (e instanceof Nee) return this.stuur(ws, { type: "fout", tekst: e.message });
      throw e;
    }
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch { /* al dicht */ }
    // weg tijdens het gevecht: je beurten worden sneller overgeslagen
    // (niet als hij al terug is met een nieuwe verbinding)
    const T = await this.tafel(), pid = ws.deserializeAttachment()?.pid;
    if (T?.fase !== "gevecht" || !pid || this.ctx.getWebSockets().some((x) => x !== ws && x.readyState === 1 && x.deserializeAttachment()?.pid === pid)) return;
    los(T, this.gevecht(), pid);
    await this.bewaar();
    if (T.tot) await this.ctx.storage.setAlarm(T.tot);
  }

  // een kreet naar iedereen; alleen vaste teksten, en niet te vaak
  roep(ws, wie, m) {
    const T = this.T, id = T.ids?.[wie.pid], nu = Date.now();
    if (T.fase !== "gevecht" || !id || !Object.hasOwn(KRETEN, m.i) || nu - (wie.roep ?? 0) < ROEP_MS) return;
    ws.serializeAttachment({ ...wie, roep: nu });
    this.iedereen({ type: "roep", wie: id, i: Number(m.i), ...(T.opzet.strijders.some((x) => x.id === m.doel) ? { doel: m.doel } : {}) });
  }

  async weg(ws, pid) {
    const T = this.T;
    ws.close(1000, "weg");
    // weglopen uit een tweegevecht is opgeven: de ander wint
    if (isDuel(T) && T.fase === "gevecht" && T.ids?.[pid]) {
      const mijn = T.opzet.strijders.find((x) => x.id === T.ids[pid]).team;
      Object.assign(T, { fase: "klaar", tot: null, uitkomst: { winnaar: mijn === "a" ? "b" : "a", opgegeven: T.spelers.find((s) => s.pid === pid)?.naam ?? "?", opgever: pid } });
      await this.bewaar();
      return this.einde();
    }
    // de uitdager gaat weg voor het begon: de uitdaging vervalt (en de tafel ook)
    if (isDuel(T) && T.fase === "lobby") { await this.afgelopen(); return this.afgewezen("Je tegenstander is weggegaan."); }
    // weglopen uit een raid: de computer vecht voor hem verder
    if (T.fase === "gevecht") {
      const g = this.gevecht(), vanaf = g.log.length;
      loopWeg(T, g, pid);
      await this.bewaar();
      return this.verder(vanaf);
    }
    if (T.fase !== "lobby" && T.fase !== "tussen") return;
    eraf(T, pid);
    await this.bewaar();
    if (iedereenKoos(T)) return this.golf();
    if (!T.spelers.length) await this.afgelopen();
    this.iedereen({ type: "lobby", tafel: openbaar(T) });
  }

  // wie ben je: de exportcode (zoals bij /api/spel); de save komt van de server zelf
  async hallo(ws, code) {
    const T = this.T, c = leesCode(code);
    if (!c) throw new Nee("Geen geldige code.");
    let data, boek;
    try { ({ data, boek } = await roep(this.env, c.id, "raidSpeler", c.token)); }
    catch (e) { if (e instanceof Fout) throw new Nee(e.message); throw e; }
    if (!data?.ch) throw new Nee("Bij deze code hoort nog geen strijder.");
    const pid = await pidVan(c.id);
    const save = metGrootboek(data, boek ?? {});
    if (T.fase === "lobby" && !tafelRegels(T.raid).magMee(save)) throw new Nee("Zover ben je nog niet: deze raid is nog dicht voor jou.");
    erbij(T, pid, data.ch.naam, levelNu(save));
    terug(T, pid);
    ws.serializeAttachment({ pid });
    await this.ctx.storage.put(`speler:${pid}`, { id: c.id, data: save });
    await this.bewaar();
    if (T.fase === "lobby") {
      this.iedereen({ type: "lobby", tafel: openbaar(T) });
      // een tweegevecht: zodra ze er allebei zijn, begint het (de uitdager is de "host")
      if (klaarVoorStart(T)) await this.start(T.host);
      return;
    }
    // tussen twee golven: de laatste klappen, en waar je uit kiest
    if (T.fase === "tussen") {
      this.stuur(ws, { type: "acties", vanaf: 0, acties: T.log, tafel: openbaar(T) });
      return this.stuur(ws, { type: "lobby", tafel: openbaar(T) });
    }
    // terug in een lopend gevecht: alles vanaf het begin
    this.stuur(ws, { type: "start", tafel: openbaar(T), opzet: T.opzet, bron: T.bron, ik: T.ids[pid] ?? null });
    this.stuur(ws, { type: "acties", vanaf: 0, acties: T.log, tafel: openbaar(T, this.gevecht()) });
    if (T.fase === "klaar") this.stuur(ws, { type: "klaar", winnaar: T.uitkomst?.winnaar ?? null, opgegeven: T.uitkomst?.opgegeven });
  }

  async start(pid) {
    this.g = begin(this.T, pid, await this.saves(), this.seed());
    await this.bewaar();
    await this.afgelopen();
    await this.begonnen();
  }

  // samen overleven: een kracht kiezen; koos iedereen, dan komt de volgende golf (raid/tafel.js)
  async kracht(pid, id) {
    kiesKracht(this.T, pid, id);
    await this.bewaar();
    if (iedereenKoos(this.T)) return this.golf();
    this.iedereen({ type: "lobby", tafel: openbaar(this.T) });
  }

  async zet(pid, actie) {
    const g = this.gevecht(), vanaf = g.log.length;
    zet(this.T, g, pid, actie);
    await this.bewaar();
    await this.verder(vanaf);
  }
}
