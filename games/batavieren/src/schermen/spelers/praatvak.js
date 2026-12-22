// Praten in een paneel: de berichten, met eronder het tikvak. Voor een gesprek met een vriend (schermen/gesprek.js) en
// de clanchat (schermen/clan/chat.js). Zolang het paneel er staat, kijkt het om de paar seconden of er iets nieuws is.
//   const V = praatvak(P, { haal, stuur, wolk, leeg, bijFout })
//     haal(na)          de berichten na dit id: [{ id, mijn, … }]
//     stuur(tekst)      geeft het bericht zoals de server het bewaart
//     wolk(b, vorige)   één bericht in beeld (tekstwolk)
//     leeg              wat er staat als er nog niets gezegd is
//     bijFout(e)        kijken lukt niet (bv. je hoort er niet meer bij)
//   await V.begin()     ophalen en laten zien; gooit een fout als dat niet lukt
//   V.berichten() · V.zeg(tekst, fout?)
//   V.opties(kaart)     een kaartje boven het tikvak (null: weg)
import { vulMet } from "../../kern/dom.js";
import { DEMO } from "../../kern/opslag.js";
import { knop, kaartjes, plakvoet, invoer, wolken, detailtekst, statusregel } from "../../ui/onderdelen.js";

const VERS = 4000, MAX = 300;                     // ms tussen twee keer kijken; tekens per bericht (worker/filter.js)

export function praatvak(P, { haal, stuur, wolk, leeg, bijFout = () => {} }) {
  let berichten = [], bezig = false;
  const lijst = wolken(), status = statusregel(), opties = kaartjes(), erIsNog = () => lijst.isConnected;
  const veld = invoer("Typ een bericht…", "berichtinvoer", { maxLength: MAX, enterKeyHint: "send" });
  const stuurKnop = knop("Stuur", verstuur, { hoofd: true, icoon: "brief" });
  veld.onkeydown = (e) => { if (e.key === "Enter") verstuur(); };

  const zeg = (tekst, fout = false) => { status.meld(tekst, fout); status.el.hidden = !tekst; };   // geen lege regel boven het tikvak
  const onderaan = () => { P.inhoud.scrollTop = P.inhoud.scrollHeight; };
  const teken = () => vulMet(lijst, ...(berichten.length ? berichten.map((b, i) => wolk(b, berichten[i - 1])) : [detailtekst(leeg)]));
  // nieuwe berichten erbij; wie omhoog gescrold is om iets terug te lezen, blijft daar
  function erbij(nieuw) {
    const extra = nieuw.filter((b) => !berichten.some((x) => x.id === b.id)); if (!extra.length) return;
    const beneden = P.inhoud.scrollHeight - P.inhoud.scrollTop - P.inhoud.clientHeight < 60;
    berichten = [...berichten, ...extra].sort((a, b) => a.id - b.id);
    teken();
    if (beneden || extra.some((b) => b.mijn)) onderaan();
  }
  async function verstuur() {
    const tekst = veld.value.trim(); if (!tekst || bezig) return veld.focus();
    bezig = stuurKnop.disabled = true;
    try { const b = await stuur(tekst); if (!erIsNog()) return; veld.value = ""; zeg(""); erbij([b]); }
    catch (e) { zeg(e.message, true); }
    bezig = stuurKnop.disabled = false; veld.focus();
  }
  function kijkSteeds() {
    const klok = setInterval(() => {
      if (!erIsNog()) return clearInterval(klok);
      if (DEMO || document.hidden) return;
      // vanaf het laatste van een ander: wat er vlak voor jouw bericht kwam, mis je zo niet
      haal(berichten.findLast((b) => !b.mijn)?.id ?? 0).then((b) => { if (erIsNog()) erbij(b); }).catch((e) => { if (erIsNog()) bijFout(e); });
    }, VERS);
  }
  return {
    async begin() {
      berichten = await haal(0); if (!P.el.isConnected) return;
      P.vul(lijst, opties, plakvoet(status.el, veld, stuurKnop)); zeg("");
      teken(); onderaan(); kijkSteeds();
      if (!document.documentElement.classList.contains("app")) veld.focus();
    },
    berichten: () => berichten, zeg,
    opties(kaart) { vulMet(opties, kaart); onderaan(); },
  };
}
