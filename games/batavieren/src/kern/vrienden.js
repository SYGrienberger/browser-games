// Vrienden (worker/api/sociaal.js): opvragen, vragen, antwoorden en weghalen.
//   await haalVrienden()             { nu, code, max, verzoeken: [{ van, naam, lv, t }], vrienden: [kaart], gevraagd: [{ pid, naam }] }
//   await wordVriend({ code | pid }) vraagt iemand; geeft terug wat er gebeurde, als tekst
//   await antwoord(van, ja) · await vriendWeg(pid)
//   band(pid)                        "vriend", "gevraagd" of null (zoals bij de laatste keer opvragen)
import { api, wolk } from "./opslag.js";
import { zetVerzoeken } from "./oproepen.js";

let banden = new Map();
export const band = (pid) => banden.get(pid) ?? null;
const post = (pad, data) => api(pad, { methode: "POST", code: wolk.code(), data });

export async function haalVrienden() {
  if (!wolk.code()) await wolk.upload().catch(() => {});    // nog geen code: nu krijgt hij er een
  const d = await api("vrienden", { code: wolk.code() });
  banden = new Map([...d.gevraagd.map((s) => [s.pid, "gevraagd"]), ...d.vrienden.map((s) => [s.pid, "vriend"])]);
  zetVerzoeken(d.verzoeken);
  return d;
}
export async function wordVriend(wie) {
  await wolk.upload().catch(() => {});                      // de ander ziet je zoals je nu bent
  const { naam, vriend } = await post("vriend", wie);
  if (wie.pid) banden.set(wie.pid, vriend ? "vriend" : "gevraagd");
  return vriend ? `Jij en ${naam} zijn nu vrienden!` : `Gevraagd! Nu moet ${naam} nog ja zeggen.`;
}
export const antwoord = (van, ja) => post("vriend/antwoord", { van, ja });
export const vriendWeg = (pid) => post("vriend/weg", { pid });
