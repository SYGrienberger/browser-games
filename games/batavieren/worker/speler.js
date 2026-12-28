// Eén speler: een Durable Object per code (op id). Bewaart de save, het grootboek en het gevecht dat loopt.
import { DurableObject } from "cloudflare:workers";
import { begin, beoordeel, sluitOud, begonnen, herstelProloog, grootboekVan, metGrootboek, uniekeIn, Ongeldig } from "./scheidsrechter.js";
import { aangevuld, eersteBoek } from "../src/spel/grootboek.js";
import { handel, Nee } from "../src/spel/handelingen.js";
import { neem } from "../src/spel/inventaris.js";
import { voegBij } from "../src/spel/speelstijl.js";
import { geefXp } from "../src/spel/level.js";
import { telGevecht } from "../src/spel/tellers.js";
import { RAIDS } from "../src/data/raids.js";
import { xpUit } from "../src/data/ervaring.js";
import { geefKist, kistVan, MAX_KISTEN } from "../src/spel/buit.js";
import { versteGebied } from "../src/data/gevechten.js";
import { tafelRegels } from "../src/data/modi/raid.regels.js";
import { randomHex, sha256, gelijk, pidVan, Fout, ranglijst, clanVan } from "./gemeen.js";
import { werkBij } from "./kaart.js";

// toeval dat niemand kan voorspellen (buit)
const echtToeval = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const SCHRIJF_PER_MIN = 30;
const HANDEL_PER_MIN = 120;

export class Speler extends DurableObject {
  // Fouten gaan als waarde terug: eigen eigenschappen van een Error overleven RPC niet.
  async call(methode, ...args) {
    if (!["maak", "lees", "schrijf", "begin", "klaar", "na", "handel", "controleer", "raidSpeler", "raidKlaar", "wijzig"].includes(methode)) return { err: { status: 400, bericht: "Onbekend" } };
    try { return { ok: await this[methode](...args) }; }
    catch (e) {
      if (e instanceof Fout) return { err: { status: e.status, bericht: e.message } };
      if (e instanceof Ongeldig || e instanceof Nee) return { err: { status: 422, bericht: e.message } };
      throw e;
    }
  }
  async maak(token) {
    if (await this.ctx.storage.get("meta")) throw new Fout(409, "Bestaat al.");
    await this.ctx.storage.put("meta", { hash: await sha256(token), sinds: Date.now() });
    return true;
  }
  async controleer(token) {
    const meta = await this.ctx.storage.get("meta");
    // (meta.sinds: wanneer de code gemaakt is; de ranglijst gebruikt het als maximum)
    if (!meta || !gelijk(await sha256(token), meta.hash)) throw new Fout(401, "Die code kennen we niet.");
  }
  async lees(token) {
    await this.controleer(token);
    const s = await this.ctx.storage.get("spel");
    if (!s) return { data: null, t: null, boek: null };
    const data = JSON.parse(s.json);
    return { data, t: s.t, boek: await this.boek(data) };
  }
  async schrijf(token, json) {
    await this.controleer(token);
    const t = Date.now();
    // niet eindeloos achter elkaar opslaan (het spel wacht zelf al even na elke wijziging)
    this.keer = (this.keer ?? []).filter((x) => t - x < 60_000);
    if (this.keer.length >= SCHRIJF_PER_MIN) throw new Fout(429, "Even rustig aan.");
    this.keer.push(t);
    await this.ctx.storage.put("spel", { json, t });
    const meta = await this.ctx.storage.get("meta");
    return { t, sinds: meta?.sinds ?? t, boek: await this.boek(JSON.parse(json)), stijl: await this.stijl() };
  }

  // Het grootboek: wat de server zelf heeft zien winnen. Bestaat het nog niet (een speler van
  // voor de scheidsrechter), dan telt de save één keer als beginstand (behalve moves, xp, punten en kisten: spel/grootboek.js).
  // Komt er een veld bij het grootboek (goud, inventaris …), dan telt de save daarvoor ook één keer.
  async boek(data) {
    let boek = await this.ctx.storage.get("boek");
    if (!boek && data) { boek = eersteBoek(data); await this.ctx.storage.put("boek", boek); }
    else if (boek && aangevuld(boek, data)) await this.ctx.storage.put("boek", boek);
    const heel = herstelProloog(boek, data);
    if (heel) { boek = heel; await this.ctx.storage.put("boek", boek); }
    return boek ?? null;
  }

  // Hoe hij speelt (spel/speelstijl.js), voor zijn ghost. nieuw: wat we in een gevecht zagen.
  async stijl(nieuw = null) {
    const oud = await this.ctx.storage.get("stijl"); if (!nieuw?.n) return oud ?? null;
    const stijl = voegBij(oud, nieuw);
    await this.ctx.storage.put("stijl", stijl);
    return stijl;
  }

  // Een handeling (kopen, verkopen, verven, aantrekken): dezelfde code als het spel,
  // op het grootboek. Mag het niet, dan 422 (en het spel neemt de stand van de server over).
  async handel(token, soort, args) {
    await this.controleer(token);
    const t = Date.now();
    this.handelingen = (this.handelingen ?? []).filter((x) => t - x < 60_000);
    if (this.handelingen.length >= HANDEL_PER_MIN) throw new Fout(429, "Even rustig aan.");
    this.handelingen.push(t);
    const spel = await this.ctx.storage.get("spel");
    if (!spel) throw new Fout(409, "Nog geen strijder op de server.");
    const data = JSON.parse(spel.json), save = metGrootboek(data, await this.boek(data));
    const r = handel(save, String(soort), args, t, echtToeval);
    const boek = grootboekVan(save);
    await this.ctx.storage.put("boek", boek);
    return { boek, r };
  }

  // Geld of kisten erbij of eraf, op verzoek van de server zelf (de clankas en de weekkist: api/clans.js). Nooit
  // rechtstreeks vanuit een verzoek van buiten. Kisten zijn van het verste gebied waar je bent.
  async wijzig(token, { goud = 0, kisten = 0 }) {
    await this.controleer(token);
    const spel = await this.ctx.storage.get("spel"); if (!spel) throw new Fout(409, "Nog geen strijder op de server.");
    const data = JSON.parse(spel.json), save = metGrootboek(data, await this.boek(data)), kist = kistVan(versteGebied(save).id);
    if (save.goud + goud < 0) throw new Fout(409, "Zoveel sestertii heb je niet.");
    if (save.kisten.length + kisten > MAX_KISTEN) throw new Fout(409, "Je hebt te veel dichte kisten. Maak er eerst een paar open.");
    save.goud += goud; for (let i = 0; i < kisten; i++) geefKist(save, kist);
    const boek = grootboekVan(save);
    await this.ctx.storage.put("boek", boek);
    return { boek, ...(kisten ? { kist } : {}) };
  }

  // Een nieuw gevecht. Staat er nog een open, dan telt dat als opgegeven (wie een verloren
  // gevecht afbreekt, verliest het toch). clan: wat zijn clan hem nu geeft (undefined: zoals het was).
  async begin(token, data, gebied, n, clan) {
    await this.controleer(token);
    if (!data?.ch) throw new Fout(400, "Geen strijder in de data.");
    let boek = await this.boek(data);
    const oud = await this.ctx.storage.get("lopend");
    // meteen bewaren: ook als het nieuwe gevecht niet mag, is het oude afgehandeld
    if (oud) { boek = sluitOud(oud, boek); await Promise.all([this.ctx.storage.put("boek", boek), this.ctx.storage.delete("lopend")]); }
    if (clan !== undefined) boek.clan = clan;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const { lopend, antwoord } = begin(data, boek, gebied, n, seed);
    const id = randomHex(8);
    await this.ctx.storage.put({ boek, lopend: { ...lopend, id } });
    return { id, ...antwoord, clan: boek.clan ?? null };
  }

  // Voor een raid (worker/raid.js): je save en grootboek, na controle van je code.
  async raidSpeler(token) {
    await this.controleer(token);
    const spel = await this.ctx.storage.get("spel"), data = spel ? JSON.parse(spel.json) : null;
    return { data, boek: data ? await this.boek(data) : null, stijl: await this.stijl() };
  }
  // Een raid is voorbij (de Raid-server heeft het gevecht zelf bijgehouden): het grootboek bij.
  async raidKlaar(id, raid, uit, stijl) {
    const spel = await this.ctx.storage.get("spel"); if (!spel) return null;
    const data = JSON.parse(spel.json), boek = await this.boek(data);
    const pid = await pidVan(id), clan = await clanVan(this.env, pid); if (clan !== undefined) boek.clan = clan;
    const save = metGrootboek(data, boek);
    geefXp(save, xpUit(save, null, { modus: "raid", id: raid }, uit));
    telGevecht(save, RAIDS[raid]?.gebied, { modus: "raid", id: raid }, uit, Date.now());
    tafelRegels(raid).verwerk(save, uit);
    const nieuw = grootboekVan(save), meta = await this.ctx.storage.get("meta");
    await this.ctx.storage.put("boek", nieuw);
    // de ranglijst en je kaart bij (met de naam en het uiterlijk uit de save)
    await werkBij(this.env, pid, { data, boek: nieuw, stijl: await this.stijl(stijl), sinds: meta?.sinds }).catch(() => {});
    return true;
  }

  // Het gevecht is klaar: naspelen en het grootboek bijwerken.
  async klaar(token, id, acties, opgegeven, spelerId) {
    this.spelerId = spelerId;
    await this.controleer(token);
    const lopend = await this.ctx.storage.get("lopend");
    if (!lopend || lopend.id !== id) throw new Fout(409, "Dat gevecht loopt niet (meer).");
    return this.sluit(lopend, acties, opgegeven);
  }
  // Een gevecht dat hij zonder ons speelde (scheidsrechter.js: begonnen). Staat datzelfde gevecht hier nog open, dan kwam
  // ons antwoord te laat: dat telt niet als opgegeven.
  async na(token, { gebied, n, seed, acties, opgegeven }, spelerId) {
    this.spelerId = spelerId;
    await this.controleer(token);
    const spel = await this.ctx.storage.get("spel"); if (!spel) throw new Fout(409, "Nog geen strijder op de server.");
    const data = JSON.parse(spel.json), oud = await this.ctx.storage.get("lopend");
    let boek = await this.boek(data);
    if (oud && (oud.gebied !== gebied || JSON.stringify(oud.n) !== JSON.stringify(n))) { boek = sluitOud(oud, boek); await this.ctx.storage.put("boek", boek); }
    if (oud) await this.ctx.storage.delete("lopend");
    return this.sluit(begonnen(data, boek, gebied, n, seed), acties, !!opgegeven);
  }
  async sluit(lopend, acties, opgegeven) {
    const r = beoordeel(lopend, await this.boek(lopend.save), acties, { opgegeven });
    // unieke items: wie het eerst komt; wie te laat is, raakt hem weer kwijt (ook in het grootboek)
    const weg = [];
    if (this.env.RANGLIJST) {
      const pid = await pidVan(this.spelerId), L = ranglijst(this.env);
      for (const basis of uniekeIn(r.nieuw)) if (!(await L.claim(basis, pid))) weg.push(basis);
    }
    if (weg.length) {
      const save = metGrootboek(lopend.save, r.boek);
      for (const basis of weg) { const x = save.inventaris.findLast((x) => x.basis === basis); if (x) neem(save, x.uid); }
      r.boek = grootboekVan(save);
    }
    await this.ctx.storage.put("boek", r.boek);
    await this.ctx.storage.delete("lopend");
    const spel = await this.ctx.storage.get("spel"), meta = await this.ctx.storage.get("meta");
    return { uitkomst: r.uitkomst, boek: r.boek, weg, stijl: await this.stijl(r.stijl), aanval: lopend.n?.aanval ?? null, data: spel ? JSON.parse(spel.json) : lopend.save, sinds: meta?.sinds ?? Date.now() };
  }
}
