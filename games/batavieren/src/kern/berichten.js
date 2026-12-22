// Berichten tussen vrienden (worker/api/berichten.js), en blokkeren en melden.
//   await haalGesprek(pid, na)   [{ id, mijn, tekst, t }], oudste eerst; na: alleen wat nieuwer is dan dit id
//   await stuurBericht(pid, tekst)   geeft het bericht zoals de server het bewaart (scheldwoorden zijn dan ***)
//   await blokkeer(pid, aan) · await meld(pid)
//   de clanchat: await haalClanberichten(na) (met pid en naam erbij) · await stuurClanbericht(tekst) · await meldInClan(pid)
//   de beheerder: await haalMeldingen() · await meldingKlaar(id, stil)
//   wanneer(t)                   "12:04", of met de datum als het niet vandaag was
import { api, wolk } from "./opslag.js";

const post = (pad, data) => api(pad, { methode: "POST", code: wolk.code(), data });

export async function haalGesprek(pid, na = 0) {
  return (await api(`gesprek/${pid}${na ? `?na=${na}` : ""}`, { code: wolk.code() })).berichten;
}
export const stuurBericht = async (pid, tekst) => (await post("bericht", { naar: pid, tekst })).bericht;
export const blokkeer = (pid, aan) => post("blokkeer", { pid, aan });
export const meld = (pid) => post("meld", { pid });
export const haalClanberichten = async (na = 0) => (await api(`clan/berichten${na ? `?na=${na}` : ""}`, { code: wolk.code() })).berichten;
export const stuurClanbericht = async (tekst) => (await post("clan/bericht", { tekst })).bericht;
export const meldInClan = (pid) => post("clan/meld", { pid });
export const haalMeldingen = async () => (await api("meldingen", { code: wolk.code() })).meldingen;
export const meldingKlaar = (id, stil) => post("melding/klaar", { id, stil });

export function wanneer(t) {
  const d = new Date(t), uur = d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? uur : `${d.toLocaleDateString("nl-NL", { day: "numeric", month: "short" })} ${uur}`;
}
