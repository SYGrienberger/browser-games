// Je clan (worker/api/clans.js): opvragen en alles wat je er doet.
//   await haalClan()          { nu, clan, uitgenodigd, gevraagd }   clan: null als je er geen hebt
//   await zoekClans(naam)     [{ id, naam, wapen, open, hal, leden, max }]
//   await doeClan(pad, data)  een van de POST-adressen ("bouw", "lid" …)
//   await begin({ naam, wapen, open }) · await geef(n) · await haalKist() · await haalBuit()   deze veranderen ook je geld of kisten
//   kleurenVan(wapen)         voor wapenschild() en het dorp: { kleuren: [kleur, kleur2], patroon }
import { api, wolk, save } from "./opslag.js";
import { bijgewerkt, openHandelingen, neemOver, Nee } from "./handel.js";
import { scheidsrechter } from "./scheidsrechter.js";
import { WAPENKLEUREN } from "../spel/wapenschild.js";

const post = (pad, data = {}) => api(pad, { methode: "POST", code: wolk.code(), data });
export const kleurenVan = (w) => ({ kleuren: [WAPENKLEUREN[w.kleur], WAPENKLEUREN[w.kleur2]], patroon: w.patroon });

export async function haalClan() {
  if (!wolk.code()) await wolk.upload().catch(() => {});    // nog geen code: nu krijgt hij er een
  await scheidsrechter.gemeld();                            // je laatste aanval in een oorlog telt al mee
  return api("clan", { code: wolk.code() });
}
export const zoekClans = async (naam) => (await api(`clans?zoek=${encodeURIComponent(naam)}`, { code: wolk.code() })).clans;
export const doeClan = (pad, data) => post(`clan/${pad}`, data);
export async function komErbij(doel) {
  await wolk.upload().catch(() => {});                      // de clan ziet je zoals je nu bent
  return doeClan("bij", doel);
}

// Iets met geld of kisten: eerst moet de server weten wat je hebt, daarna nemen we zijn stand over.
async function metGeld(pad, data) {
  await bijgewerkt();
  if (openHandelingen()) throw new Nee("Geen verbinding met de server. Probeer het zo nog eens.");
  const r = await post(pad, data);
  neemOver(r.boek);
  return r;
}
export async function begin(wens) { await wolk.upload().catch(() => {}); return metGeld("clan", wens); }
export const geef = (n) => metGeld("clan/geef", { n: Math.min(n, save.goud) });
export const haalKist = () => metGeld("clan/kist");
export const haalBuit = () => metGeld("clan/oorlog/buit");
