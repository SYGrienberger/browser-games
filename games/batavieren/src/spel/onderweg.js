// Ontmoetingen onderweg (data/onderweg.js): wanneer je er een krijgt, en wat je keuze doet. Puur, ook voor de server.
//   save.tocht.weg       de ontmoeting die nog op je antwoord wacht: { id }. Reis je door, dan is hij voorbij.
//   save.tocht.ontmoet   { id: optie }: wat je koos (bij vaker: de reis waarop je hem het laatst zag)
import { ONDERWEG } from "../data/onderweg.js";
import { REGELS } from "../data/gevechten.js";
import { verdienKist, kistVan } from "./buit.js";
import { worp, MAX_DRANK } from "./tocht.js";
import { vechtwaarden } from "./winkel.js";
import { Nee } from "./nee.js";

export const WEG = { kans: 0.22, nieuw: 0.65, rust: 5 };   // hoe vaak per veilige reis; hoe vaak dat een nieuwe is; zoveel reizen niet dezelfde
const nee = (tekst) => { throw new Nee(tekst); };
const heeft = (T, k) => Object.hasOwn(T, k);
export const wegVan = (save) => (heeft(ONDERWEG, save.tocht?.weg?.id ?? "") ? { id: save.tocht.weg.id, ...ONDERWEG[save.tocht.weg.id] } : null);

// wie je in dit gebied nu tegen kunt komen
export function wieKan(save, gebied) {
  const o = save.tocht.ontmoet ?? {}, koos = (id) => o[id];
  return Object.entries(ONDERWEG).filter(([id, W]) => (!W.in || W.in.includes(gebied)) && (W.vaker ? save.tocht.nr - (o[id] ?? -99) > WEG.rust : !heeft(o, id)) && (!W.als || W.als(save, koos))).map(([id]) => id);
}
// Je kwam veilig aan (spel/reizen.js: reis): was er onderweg iemand?
export function kijkOnderweg(save) {
  const t = save.tocht; t.weg = null;
  if (t.nr <= 1 || worp(save, "weg") >= WEG.kans) return null;
  const kan = wieKan(save, t.gebied), nieuw = kan.filter((id) => !ONDERWEG[id].vaker), oud = kan.filter((id) => ONDERWEG[id].vaker);
  const uit = nieuw.length && (!oud.length || worp(save, "nieuw") < WEG.nieuw) ? nieuw : oud;
  if (!uit.length) return null;
  t.weg = { id: uit[Math.floor(worp(save, "wie") * uit.length)] };
  return t.weg.id;
}
// Geld in de maat van dit gebied (prijzen.maat): een vrij gevecht levert er ongeveer vijf op, een geneesdrank kost er vier.
export const inGoud = (save, n) => Math.round(n * REGELS[save.tocht.gebied].prijzen.maat);
// Wat het je hoe dan ook kan kosten (min in een gevolg, of verliezen met een gok), en waarom een optie nu niet kan.
export const kost = (save, O) => inGoud(save, Math.max(0, -(O.goud ?? 0), O.inzet ?? 0));
export const waaromNiet = (save, O) => (kost(save, O) > save.goud ? "Te weinig geld" : (O.drank ?? 0) < 0 && save.tocht.drank < -O.drank ? "Geen drankje" : O.drank > 0 && O.goud < 0 && save.tocht.drank >= MAX_DRANK ? "Je hebt er al genoeg" : null);

export function kiesWeg(save, { optie }) {
  const W = wegVan(save), t = save.tocht; if (!W) nee("Er is hier niemand meer.");
  if (typeof optie !== "string" || !heeft(W.opties, optie)) nee("Dat kan hier niet.");
  const O = W.opties[optie], dicht = waaromNiet(save, O); if (dicht) nee(`${dicht}.`);
  const gelukt = O.kans == null || worp(save, "gok") < O.kans, u = gelukt ? O : O.mis, max = vechtwaarden(save).hp, r = { gelukt, na: u.na, schuif: O.schuif ?? 0 };
  const goud = Math.max(-save.goud, inGoud(save, u.goud ?? 0)), drank = Math.max(0, Math.min(MAX_DRANK, t.drank + (u.drank ?? 0))) - t.drank;
  const wond = Math.max(0, Math.min(max - 1, t.wond + Math.round(max * (u.wond ?? 0)))), hp = Math.min(max - 1, t.wond) - wond;
  save.goud += goud; t.drank += drank; t.wond = wond;
  Object.assign(r, goud ? { goud } : {}, drank ? { drank } : {}, hp ? { hp } : {}, u.kist ? { kist: verdienKist(save, kistVan(t.gebied)) } : {});
  (t.ontmoet ??= {})[W.id] = W.vaker ? t.nr : optie;
  t.weg = null;
  // hij wil vechten: dan zit je in een hinderlaag op de plek waar je net aankwam
  if (u.val) { t.val = { gebied: t.gebied, doel: t.plek, nr: t.nr, vast: false }; r.val = true; }
  return r;
}
