// De adressen voor clans. Overal de header X-Code (je exportcode). De regels: worker/sociaal/{clans,clandorp,clanvragen}.js.
//   GET  /api/clan                                  -> { nu, clan, uitgenodigd, gevraagd }   clan: null als je er geen hebt
//   GET  /api/clans?zoek=NAAM                       -> { clans: [{ id, naam, wapen, open, hal, leden, max }] }
//   POST /api/clan             { naam, wapen, open } -> { boek }          kost OPRICHTEN sestertii
//   POST /api/clan/bij         { code | id }        -> { naam, lid }     lid: false = het is een verzoek
//   POST /api/clan/weg                              -> { ok }
//   POST /api/clan/verzoek     { pid, ja }          -> { ok }            (leider, oudste)
//   POST /api/clan/nodig       { pid }              -> { naam }          een vriend (leider, oudste)
//   POST /api/clan/uitnodiging { id, ja }           -> { ok }
//   POST /api/clan/lid         { pid, doe }         -> { ok }            doe: oudste, lid, leider of uit
//   POST /api/clan/instellen   { wapen, open }      -> { ok }            (leider)
//   POST /api/clan/geef        { n }                -> { boek }          sestertii in de kas
//   POST /api/clan/bouw        { wat }              -> { ok }            (leider, oudste)
//   POST /api/clan/kist                             -> { boek, kist, n } de weekkist
// Geld en kisten staan bij de speler, de clan bij het sociale deel: twee stappen. Lukt de tweede niet, dan draait
// hij de eerste terug.
import { Fout, sociaal } from "../gemeen.js";
import { OPRICHTEN, MAX_GIFT } from "../../src/data/clandorp.js";
import { PID, eis, wie, strijder } from "./sociaal.js";

const CODE = /^[A-Z0-9]{6}$/, ID = /^[A-Z0-9]{10}$/;
const S = (R, deel, methode, ...args) => sociaal(R.env, deel, methode, ...args);
const klaar = async (belofte) => { await belofte; return { ok: true }; };

// Haal n sestertii bij de speler weg, en doe dan f. Gaat f mis, dan krijgt hij ze terug.
async function betaal(R, n, f) {
  const { boek } = await R.speler("wijzig", { goud: -n });
  try { await f(); } catch (e) { await R.speler("wijzig", { goud: n }); throw e; }
  return { boek };
}

export const CLANS = {
  async "GET /api/clan"(R) { return S(R, "clans", "overzicht", await wie(R)); },
  async "GET /api/clans"(R) { await wie(R); return { clans: await S(R, "clans", "lijst", (R.url.searchParams.get("zoek") ?? "").slice(0, 20)) }; },

  async "POST /api/clan"(R) {
    const b = (await R.data(4000)) ?? {}, ik = await strijder(R), wens = await S(R, "clans", "keurNieuw", ik.pid, b);
    return betaal(R, OPRICHTEN, () => S(R, "clans", "maak", ik.pid, wens));
  },
  async "POST /api/clan/bij"(R) {
    const b = await R.data(4000), doel = b?.code != null ? { code: eis(CODE, String(b.code).trim().toUpperCase(), "Een clancode heeft 6 letters en cijfers.") } : { id: eis(ID, b?.id, "Welke clan?") };
    return S(R, "clanvragen", "erbij", (await strijder(R)).pid, doel);
  },
  async "POST /api/clan/weg"(R) { return klaar(S(R, "clans", "weg", await wie(R))); },
  async "POST /api/clan/verzoek"(R) { const b = await R.data(4000), pid = eis(PID, b?.pid, "Welk verzoek?"); return klaar(S(R, "clanvragen", "antwoord", await wie(R), pid, b.ja === true)); },
  async "POST /api/clan/nodig"(R) { const pid = eis(PID, (await R.data(4000))?.pid, "Wie wil je uitnodigen?"); return S(R, "clanvragen", "nodig", await wie(R), pid); },
  async "POST /api/clan/uitnodiging"(R) { const b = await R.data(4000), id = eis(ID, b?.id, "Welke clan?"); return klaar(S(R, "clanvragen", "neemAan", (await strijder(R)).pid, id, b.ja === true)); },
  async "POST /api/clan/lid"(R) { const b = await R.data(4000), pid = eis(PID, b?.pid, "Wie?"); return klaar(S(R, "clans", "beheer", await wie(R), pid, String(b.doe))); },
  async "POST /api/clan/instellen"(R) { const b = (await R.data(4000)) ?? {}; return klaar(S(R, "clans", "stelIn", await wie(R), b)); },

  async "POST /api/clan/geef"(R) {
    const n = (await R.data(4000))?.n, ik = await wie(R);
    if (!Number.isInteger(n) || n < 1 || n > MAX_GIFT) throw new Fout(400, "Hoeveel wil je geven?");
    await S(R, "clans", "mijn", ik);
    return betaal(R, n, () => S(R, "clandorp", "geef", ik, n));
  },
  async "POST /api/clan/bouw"(R) { const b = await R.data(4000); return klaar(S(R, "clandorp", "bouw", await wie(R), String(b?.wat))); },
  async "POST /api/clan/kist"(R) {
    const ik = await wie(R), n = await S(R, "clandorp", "kist", ik);
    try { return { n, ...await R.speler("wijzig", { kisten: n }) }; }
    catch (e) { await S(R, "clandorp", "kistTerug", ik); throw e; }
  },
};
