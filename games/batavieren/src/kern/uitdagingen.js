// Uitdagingen voor een tweegevecht (worker/index.js: /api/uitdaging…). Om de paar seconden
// vragen we de server of iemand je uitdaagt; zo weet de ranglijst meteen dat je online bent.
// Daagt iemand je uit, dan verschijnt er een balkje over elk scherm (behalve midden in een
// gevecht: dan wacht het tot je klaar bent).
//
//   start()            vanuit main.js, één keer
//   await daagUit(pid) iemand van de ranglijst uitdagen: naar de lobby (schermen/raid.js)
import { el } from "./dom.js";
import { ga, scherm } from "./schermen.js";
import { api, wolk, save, DEMO } from "./opslag.js";
import { ranglijstOpen, kampVan } from "../data/gebieden.js";
import * as S from "./geluid.js";
import { metToets } from "./toetsen.js";

const ELKE = 8000;                                  // ms tussen twee keer vragen (de server: online = laatste 30 s)
const NIET_NU = new Set(["gevecht", "raid", "proloog", "maker", "titel"]);   // daar geen balkje
const gehad = new Set();                            // uitdagingen die je al zag (lobbycodes)
let open = [], pop = null;

const magVragen = () => !DEMO && !document.hidden && !!wolk.code() && ranglijstOpen(save);

async function vraag() {
  if (!magVragen()) return;
  try { ({ uitdagingen: open } = await api("uitdagingen", { code: wolk.code() })); } catch { return; }
  toon();
}

function toon() {
  const u = open.find((x) => !gehad.has(x.lobby));
  if (!u || NIET_NU.has(scherm())) { if (!u) weg(); return; }
  if (pop?.dataset.lobby === u.lobby) return;
  weg();
  S.speel("ooh", { vol: 0.5 }).catch(() => {});
  pop = el("div", { className: "uitdaagpop voorrang" },
    el("div", { className: "uitdaagtekst" }, el("b", { textContent: u.naam }), el("span", { textContent: " daagt je uit voor een tweegevecht!" })),
    el("div", { className: "uitdaagknoppen" },
      metToets(el("button", { className: "hoofd", textContent: "Vecht!", onclick: () => { gehad.add(u.lobby); weg(); ga("raid", u.lobby, kampVan(save)); } }), "enter"),
      metToets(el("button", { textContent: "Nee", onclick: () => { gehad.add(u.lobby); weg(); api("uitdaging/nee", { methode: "POST", code: wolk.code(), data: { lobby: u.lobby } }).catch(() => {}); toon(); } }), "n")));
  pop.dataset.lobby = u.lobby;
  document.body.append(pop);
}
function weg() { pop?.remove(); pop = null; }

export async function daagUit(pid) {
  await wolk.upload().catch(() => {});              // de server bouwt je strijder uit je save daar
  const { lobby } = await api("uitdaging", { methode: "POST", code: wolk.code(), data: { naar: pid } });
  ga("raid", lobby, kampVan(save));
}

let gestart = false;
export function start() {
  if (gestart || DEMO) return;
  gestart = true;
  setTimeout(vraag, 2000);
  setInterval(vraag, ELKE);
  // terug in het spel (tabblad weer zichtbaar): meteen vragen
  document.addEventListener("visibilitychange", () => { if (!document.hidden) vraag(); });
  // na een gevecht: een uitdaging die al binnen was, alsnog laten zien
  setInterval(() => { if (open.length) toon(); }, 1500);
}
