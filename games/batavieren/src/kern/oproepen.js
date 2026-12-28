// Wat andere spelers je nu vragen (worker/api/sociaal.js). Om de paar seconden zeggen we "ik ben er" en horen
// we of iemand je uitdaagt, je meevraagt voor een raid of een clan, vrienden wil worden of je iets stuurde. Dan komt er een balkje over elk
// scherm (behalve midden in een gevecht: dan wacht het tot je klaar bent).
//   start()                      vanuit main.js, één keer
//   await daagUit(pid)           iemand uitdagen: naar de lobby (schermen/raid.js)
//   await vraagMee(pid, lobby)   een vriend in je raidlobby vragen
//   wachtend()                   hoeveel er bij Vrienden op je wacht (verzoeken en nieuwe berichten); bijWachtend(f) hoort elke
//                                wijziging en geeft de stopfunctie
//   clanWacht()                  hetzelfde bij Clan (uitnodigingen, en verzoeken als je mensen mag aannemen)
//   clanGelezen()                de clanchat staat open: niets meer te melden
//   zetVerzoeken(lijst)          een scherm weet het al nieuwer
//   praatMet(pid)                dit gesprek staat open (null: geen): zijn berichten hoef je dan niet te melden
import { ga, scherm } from "./schermen.js";
import { api, wolk, save, DEMO } from "./opslag.js";
import { ranglijstOpen, kampVan } from "../data/gebieden.js";
import { TAFELS } from "../data/raids.js";
import * as S from "./geluid.js";
import { melding } from "../ui/onderdelen.js";

const ELKE = { klaar: 8000, begin: 20_000 };        // ms tussen twee keer vragen; wie nog geen tweegevechten doet, hoeft niet zo vaak (de server: online = laatste 30 s)
const NIET_NU = new Set(["gevecht", "raid", "proloog", "maker", "titel"]);   // daar geen balkje
const gehad = new Set();                            // wat je al zag
let open = [], vragen = [], brieven = [], clan = { uitnodigingen: [], verzoeken: 0 }, gesprek = null, pop = null;

const post = (pad, data) => api(pad, { methode: "POST", code: wolk.code(), data });

// Per soort: de tekst op het balkje en de twee antwoorden. Een nieuwe soort oproep = hier een regel.
const naarLobby = (u) => ga("raid", u.lobby, kampVan(save));
const nee = (u) => post("oproep/nee", { lobby: u.lobby }).catch(() => {});
const SOORTEN = {
  duel: { tekst: () => "daagt je uit voor een tweegevecht!", ja: ["Vecht!", naarLobby], nee: ["Nee", nee] },
  raid: { tekst: (u) => (TAFELS[u.wat]?.golven ? "vraagt je mee om samen te overleven" : `vraagt je mee voor de raid: ${TAFELS[u.wat]?.naam ?? "een raid"}`), ja: ["Doe mee", naarLobby], nee: ["Nee", nee] },
  // later: het verzoek blijft staan in het scherm Vrienden (daar kun je ook nee zeggen)
  vriend: { tekst: () => "wil vrienden met je worden", ja: ["Bekijk", () => ga("vrienden", "kamp")], nee: ["Later", () => {}] },
  clan: { tekst: (u) => `nodigt je uit voor de clan ${u.clan}`, ja: ["Bekijk", () => ga("clan", "kamp", "zoeken")], nee: ["Later", () => {}] },
  // je clan is in oorlog en jij kunt nog aanvallen
  oorlog: { tekst: (u) => `is met jullie in oorlog. Je mag nog ${u.over} keer aanvallen`, ja: ["Naar de oorlog", () => ga("clan", "kamp", "oorlog")], nee: ["Later", () => {}] },
  // één keer, tot je de chat opent: niet bij elk bericht een balkje
  clanchat: { tekst: (u) => (u.n > 1 ? `en je clan schreven ${u.n} berichten` : "schreef iets in de clanchat"), ja: ["Lees", () => ga("clan", "kamp", "chat")], nee: ["Later", () => {}] },
  bericht: { tekst: (u) => (u.n > 1 ? `stuurde je ${u.n} berichten` : "stuurde je een bericht"), ja: ["Lees", (u) => ga("gesprek", u.van)], nee: ["Later", () => {}] },
};

const luisteraars = new Set();
export const wachtend = () => vragen.length + brieven.length;
export const clanWacht = () => clan.uitnodigingen.length + clan.verzoeken + (clan.oorlog ? 1 : 0) + (clan.chat?.n ?? 0);
export function clanGelezen() { clan = { ...clan, chat: null }; vertel(); }
export function bijWachtend(f) { luisteraars.add(f); return () => luisteraars.delete(f); }
const vertel = () => { for (const f of luisteraars) f(wachtend()); };
export function zetVerzoeken(lijst) { vragen = lijst ?? []; vertel(); }
export function praatMet(pid) { gesprek = pid; brieven = brieven.filter((b) => b.van !== pid); vertel(); }

async function vraag() {
  if (DEMO || document.hidden || !wolk.code() || !save?.ch) return;
  let d; try { d = await api("hier", { code: wolk.code() }); } catch { return; }
  // de server kent je nog niet (of niet meer): één keer opslaan, dan kunnen anderen je vinden
  if (!d.bekend) wolk.later();
  open = d.oproepen;
  brieven = (d.berichten ?? []).filter((b) => b.van !== gesprek);
  clan = d.clan ?? { uitnodigingen: [], verzoeken: 0 };
  zetVerzoeken(d.verzoeken);
  toon();
}

const sleutel = (u) => u.lobby ?? `${u.soort}:${u.van}:${u.id ?? ""}`;
function toon() {
  const stil = [...vragen.map((v) => ({ soort: "vriend", ...v })), ...clan.uitnodigingen.map((c) => ({ soort: "clan", ...c })), ...(clan.oorlog?.over ? [{ soort: "oorlog", naam: clan.oorlog.tegen, ...clan.oorlog }] : []), ...(clan.chat ? [{ soort: "clanchat", ...clan.chat }] : []), ...brieven.map((b) => ({ soort: "bericht", ...b }))];
  const alles = [...open, ...stil].filter((x) => SOORTEN[x.soort]);
  if (NIET_NU.has(scherm())) return;
  // op het scherm waar ze staan, hoef je ze niet te melden
  for (const u of stil) if (scherm() === (["clan", "oorlog", "clanchat"].includes(u.soort) ? "clan" : "vrienden")) gehad.add(sleutel(u));
  const u = alles.find((x) => !gehad.has(sleutel(x)));
  if (!u) return weg();
  if (pop?.sleutel === sleutel(u)) return;
  weg();
  S.speel("ooh", { vol: 0.5 }).catch(() => {});
  const D = SOORTEN[u.soort], na = (f) => () => { gehad.add(sleutel(u)); pop = null; f(u); toon(); };
  pop = { sleutel: sleutel(u), ...melding({ naam: u.naam, tekst: D.tekst(u), knoppen: [
    [D.ja[0], na(D.ja[1]), { hoofd: true, toets: "enter" }], [D.nee[0], na(D.nee[1]), { toets: "n" }]] }) };
}
function weg() { pop?.weg(); pop = null; }

export async function daagUit(pid) {
  await wolk.upload().catch(() => {});              // de server bouwt je strijder uit je save daar
  const { lobby } = await post("uitdaging", { naar: pid });
  ga("raid", lobby, kampVan(save));
}
export const vraagMee = (pid, lobby) => post("meevragen", { naar: pid, lobby });

let gestart = false;
export function start() {
  if (gestart || DEMO) return;
  gestart = true;
  const steeds = async () => { await vraag(); setTimeout(steeds, ranglijstOpen(save) ? ELKE.klaar : ELKE.begin); };
  setTimeout(steeds, 2000);
  // terug in het spel (tabblad weer zichtbaar): meteen vragen
  document.addEventListener("visibilitychange", () => { if (!document.hidden) vraag(); });
  // na een gevecht: wat al binnen was, alsnog laten zien
  setInterval(() => { if (open.length || wachtend() || clanWacht()) toon(); }, 1500);
}
