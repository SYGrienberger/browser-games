// De adressen voor de clanoorlog. Overal de header X-Code. De regels: worker/sociaal/clanoorlog.js; hoe het ervoor staat,
// zit in GET /api/clan (clan.oorlog).
//   POST /api/clan/oorlog/zoek                        -> { ok }      (leider, oudste)
//   POST /api/clan/oorlog/stop                        -> { ok }      niet meer zoeken (leider, oudste)
//   POST /api/clan/oorlog/meedoen { ja }              -> { ok }      wil ik de volgende keer meedoen?
//   POST /api/clan/oorlog/gevecht { tegen, gebied, data } -> { id, opzet, bron, clan }   mijn aanval begint (zoals POST /api/gevecht)
//   POST /api/clan/oorlog/buit                        -> { boek, kist, n }
// De uitslag van een aanval gaat via POST /api/gevecht/klaar (api.js): de server speelt hem na en meldt hem hier (meldAanval).
import { Fout, sociaal, clanVan } from "../gemeen.js";
import { wie } from "./sociaal.js";

const S = (R, methode, ...args) => sociaal(R.env, "clanoorlog", methode, ...args);
const klaar = async (belofte) => { await belofte; return { ok: true }; };

export const CLANOORLOG = {
  async "POST /api/clan/oorlog/zoek"(R) { return klaar(S(R, "zoek", await wie(R))); },
  async "POST /api/clan/oorlog/stop"(R) { return klaar(S(R, "stopZoek", await wie(R))); },
  async "POST /api/clan/oorlog/meedoen"(R) { const b = await R.data(4000); return klaar(S(R, "meedoen", await wie(R), b?.ja === true)); },
  async "POST /api/clan/oorlog/gevecht"(R) {
    const b = (await R.data()) ?? {}, ik = await wie(R);
    if (!Number.isInteger(b.tegen)) throw new Fout(400, "Wie wil je aanvallen?");
    const clan = await clanVan(R.env, ik), { aanval, vechter } = await S(R, "valAan", ik, b.tegen);
    try { return await R.speler("begin", b.data, b.gebied, { modus: "oorlog", aanval, vechter }, clan); }
    catch (e) { await S(R, "aanvalTerug", aanval); throw e; }
  },
  async "POST /api/clan/oorlog/buit"(R) {
    const ik = await wie(R), ids = await S(R, "buit", ik);
    try { return { n: ids.length, ...await R.speler("wijzig", { kisten: ids.length }) }; }
    catch (e) { await S(R, "buitTerug", ik, ids); throw e; }
  },
};

// Na een nagespeeld gevecht. Het grootboek is dan al bij, dus een storing hier mag het antwoord niet tegenhouden: nog één keer proberen.
export async function meldAanval(env, aanval, uitkomst) {
  if (!aanval) return;
  for (let i = 0; i < 2; i++) try { return await sociaal(env, "clanoorlog", "uitslag", aanval, uitkomst); } catch (e) { if (i) console.error("oorlog: uitslag niet gemeld", aanval, e); }
}
