// De adressen voor berichten tussen vrienden, en het toezicht daarop. Overal de header X-Code (je exportcode).
//   GET  /api/gesprek/<pid>?na=ID              -> { nu, berichten: [{ id, mijn, tekst, t }] }   (en ze zijn gelezen)
//   POST /api/bericht          { naar, tekst } -> { bericht }      zoals het bewaard is, na de zeef (filter.js)
//   POST /api/blokkeer         { pid, aan }    -> { ok }
//   POST /api/meld             { pid }         -> { ok }           de beheerder krijgt de laatste berichten te lezen
//   GET  /api/meldingen                        -> { nu, meldingen }   alleen de beheerder (BEHEER in wrangler.jsonc)
//   POST /api/melding/klaar    { id, stil }    -> { ok }              idem; stil: de ander een week stilzetten
import { Fout, sociaal } from "../gemeen.js";
import { PID, eis, wie } from "./sociaal.js";

async function beheerder(R) {
  if (!(await sociaal(R.env, "toezicht", "isBeheer", await wie(R), R.env.BEHEER))) throw new Fout(403, "Dit is alleen voor de beheerder.");
}

// ?na=ID: alleen wat nieuwer is
export const naVan = (R) => Math.max(0, Math.floor(Number(R.url.searchParams.get("na")) || 0));

export const BERICHTEN = {
  async "GET /api/gesprek/*"(R, deel) {
    const met = eis(PID, deel, "Welk gesprek?");
    return { nu: Date.now(), berichten: await sociaal(R.env, "inbox", "lees", await wie(R), met, naVan(R)) };
  },
  async "POST /api/bericht"(R) {
    const b = await R.data(4000), naar = eis(PID, b?.naar, "Aan wie?");
    return { bericht: await sociaal(R.env, "inbox", "stuur", await wie(R), naar, b.tekst) };
  },
  async "POST /api/blokkeer"(R) {
    const b = await R.data(4000), wieDan = eis(PID, b?.pid, "Wie?");
    await sociaal(R.env, "toezicht", "blokkeer", await wie(R), wieDan, b.aan === true);
    return { ok: true };
  },
  async "POST /api/meld"(R) {
    const over = eis(PID, (await R.data(4000))?.pid, "Welk gesprek?");
    await sociaal(R.env, "toezicht", "meld", await wie(R), over);
    return { ok: true };
  },
  async "GET /api/meldingen"(R) { await beheerder(R); return { nu: Date.now(), meldingen: await sociaal(R.env, "toezicht", "meldingen") }; },
  async "POST /api/melding/klaar"(R) {
    const b = await R.data(4000);
    await beheerder(R);
    await sociaal(R.env, "toezicht", "klaar", Math.floor(Number(b?.id) || 0), b?.stil === true);
    return { ok: true };
  },
};
