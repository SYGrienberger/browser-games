// De adressen voor de clanchat (worker/sociaal/clanchat.js). Overal de header X-Code (je exportcode).
//   GET  /api/clan/berichten?na=ID     -> { nu, berichten: [{ id, mijn, pid, naam, tekst, t }] }   (en ze zijn gelezen)
//   POST /api/clan/bericht  { tekst }  -> { bericht }      zoals het bewaard is, na de zeef (filter.js)
//   POST /api/clan/meld     { pid }    -> { ok }           wat die in de clan schreef; de beheerder leest mee
import { sociaal } from "../gemeen.js";
import { PID, eis, wie } from "./sociaal.js";
import { naVan } from "./berichten.js";

export const CLANCHAT = {
  async "GET /api/clan/berichten"(R) { return { nu: Date.now(), berichten: await sociaal(R.env, "clanchat", "lees", await wie(R), naVan(R)) }; },
  async "POST /api/clan/bericht"(R) { const b = await R.data(4000); return { bericht: await sociaal(R.env, "clanchat", "stuur", await wie(R), b?.tekst) }; },
  async "POST /api/clan/meld"(R) {
    const over = eis(PID, (await R.data(4000))?.pid, "Wie wil je melden?");
    await sociaal(R.env, "toezicht", "meld", await wie(R), over, "clan");
    return { ok: true };
  },
};
