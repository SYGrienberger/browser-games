// Het sociale deel: één Durable Object voor iedereen, met SQLite. Hier staat alleen wat de delen bindt; elk
// onderwerp is een eigen module in sociaal/ met zijn eigen tabellen. Een nieuw onderwerp = een
// module erbij en een regel in DELEN. Ze krijgen de SQL en elkaar mee, en gooien een Fout als iets niet mag.
//   mensen     wie is wie (de kaart die anderen zien) en wie is er online
//   vrienden   vriendcodes, verzoeken, vrienden
//   inbox      berichten tussen vrienden (blijven staan tot je ze leest)
//   toezicht   blokkeren, melden, en iemand stilzetten
//   clans      wie zit in welke clan, en wie is de baas
//   clandorp   de kas, de gebouwen, de weekkist en het logboek van een clan
//   clanvragen bij een clan komen: verzoeken en uitnodigingen
//   clanchat   berichten voor iedereen in je clan
//   vechters   de ghost van elke speler: zijn uitrusting, level en speelstijl
//   clanoorlog een dag vechten tegen de ghosts van een andere clan
//   oproepen   wat maar even geldt: een uitdaging, of "doe je mee met deze raid?"
import { DurableObject } from "cloudflare:workers";
import { maakDelen, hier } from "./sociaal/delen.js";
import { Fout } from "./gemeen.js";

export class Sociaal extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.delen = maakDelen(ctx.storage.sql); }
  // Aanroepen via sociaal(env, deel, methode, …) in gemeen.js. Een fout gaat als waarde terug (RPC verliest zijn status).
  call(deel, methode, ...args) {
    try { return { ok: this.delen[deel][methode](...args) ?? null }; }
    catch (e) { if (e instanceof Fout) return { err: { status: e.status, bericht: e.message } }; throw e; }
  }
  hier(pid) { return hier(this.delen, pid); }
}
