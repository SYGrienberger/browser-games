// De adressen voor spelers onder elkaar. Overal de header X-Code (je exportcode); anderen ken je alleen als pid.
//   GET  /api/hier                              -> { bekend, oproepen: [{ soort, van, naam, lobby, wat, t }], verzoeken: [{ van, naam, lv, t }], berichten: [{ van, naam, id, n }],
//                                                  clan: { uitnodigingen: [{ van, naam, clan, id }], verzoeken, chat: { n, naam, id } | null, oorlog } }
//                                               (ook: "ik ben online"; kern/oproepen.js vraagt dit om de paar seconden)
//   POST /api/uitdaging         { naar }        -> { lobby }        een tweegevecht
//   POST /api/meevragen         { naar, lobby } -> { ok }           een vriend in je raidlobby vragen
//   POST /api/oproep/nee        { lobby }       -> { ok }
//   GET  /api/vrienden                          -> { nu, code, max, verzoeken, vrienden, gevraagd, geblokkeerd, beheer }
//   POST /api/vriend            { code | pid }  -> { naam, vriend }
//   POST /api/vriend/antwoord   { van, ja }     -> { ok }
//   POST /api/vriend/weg        { pid }         -> { ok }
// Berichten, blokkeren en melden: api/berichten.js.
import { metGrootboek } from "../scheidsrechter.js";
import { kaartVan, naarSociaal } from "../kaart.js";
import { Fout, sociaal, vanSociaal, raidVan, nieuweLobby } from "../gemeen.js";
import { tafelRegels } from "../../src/data/modi/raid.regels.js";

export const PID = /^[0-9a-f]{12}$/;
const LOBBY = /^[A-Z0-9]{5}$/, VRIENDCODE = /^[A-Z0-9]{6}$/;
export const eis = (re, v, tekst) => { const s = String(v ?? ""); if (!re.test(s)) throw new Fout(400, tekst); return s; };

// Wie vraagt dit? Eerst de code controleren: een pid alleen bewijst niets.
export const wie = async ({ speler, pid }) => { await speler("controleer"); return pid(); };
// Hetzelfde, met zijn strijder erbij; anderen gaan hem zien, dus zijn kaart moet er zijn.
export async function strijder({ env, speler, pid }) {
  const van = await speler("raidSpeler"), { data, boek } = van, kaart = kaartVan(data, boek);
  if (!kaart) throw new Fout(400, "Bij deze code hoort nog geen strijder.");
  const p = await pid();
  await naarSociaal(env, p, kaart, van);
  return { pid: p, naam: kaart.naam, save: metGrootboek(data, boek ?? {}) };
}

export const SOCIAAL = {
  async "GET /api/hier"(R) { return vanSociaal(R.env).hier(await wie(R)); },

  async "POST /api/uitdaging"(R) {
    const naar = eis(PID, (await R.data(4000))?.naar, "Wie wil je uitdagen?"), ik = await strijder(R);
    if (!tafelRegels("duel").magMee(ik.save)) throw new Fout(403, "Tweegevechten zijn er pas als je Noviomagus hebt uitgespeeld.");
    await sociaal(R.env, "oproepen", "magDuel", ik.pid, naar);
    const lobby = await nieuweLobby(R.env, "duel", { alleen: [ik.pid, naar] });
    await sociaal(R.env, "oproepen", "roep", "duel", ik.pid, ik.naam, naar, lobby, "duel");
    return { lobby };
  },
  async "POST /api/meevragen"(R) {
    const b = await R.data(4000), naar = eis(PID, b?.naar, "Wie wil je meevragen?"), lobby = eis(LOBBY, b?.lobby, "Welke raid?");
    const ik = await strijder(R), T = await raidVan(R.env, lobby).lobbyVan(ik.pid);
    if (!T) throw new Fout(409, "Je zit niet (meer) in deze lobby.");
    if (T.spelers.includes(naar)) throw new Fout(409, "Die doet al mee.");
    await sociaal(R.env, "oproepen", "vraagMee", ik.pid, ik.naam, naar, lobby, T.raid);
    return { ok: true };
  },
  async "POST /api/oproep/nee"(R) {
    const lobby = eis(LOBBY, (await R.data(4000))?.lobby, "Welke oproep?");
    const r = await sociaal(R.env, "oproepen", "nee", lobby, await wie(R));
    if (r?.soort === "duel") await raidVan(R.env, lobby).afgewezen("Je tegenstander wil nu niet vechten.");
    return { ok: !!r };
  },

  async "GET /api/vrienden"(R) {
    const ik = await wie(R);
    return { ...await sociaal(R.env, "vrienden", "overzicht", ik), beheer: await sociaal(R.env, "toezicht", "isBeheer", ik, R.env.BEHEER) };
  },
  async "POST /api/vriend"(R) {
    const b = await R.data(4000);
    const doel = b?.code != null ? { code: eis(VRIENDCODE, String(b.code).trim().toUpperCase(), "Een vriendcode heeft 6 letters en cijfers.") } : { pid: eis(PID, b?.pid, "Wie wil je als vriend?") };
    return sociaal(R.env, "vrienden", "vraag", (await strijder(R)).pid, doel);
  },
  async "POST /api/vriend/antwoord"(R) {
    const b = await R.data(4000), van = eis(PID, b?.van, "Welk verzoek?");
    await sociaal(R.env, "vrienden", "antwoord", (await strijder(R)).pid, van, b.ja === true);
    return { ok: true };
  },
  async "POST /api/vriend/weg"(R) {
    const met = eis(PID, (await R.data(4000))?.pid, "Welke vriend?");
    await sociaal(R.env, "vrienden", "weg", await wie(R), met);
    return { ok: true };
  },
};
