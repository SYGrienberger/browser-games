// Een gesprek met een vriend. Links de berichten en het tikvak, rechts je vriend op het podium. Zolang het open staat,
// kijken we om de paar seconden of er iets nieuws is. ga("gesprek", pid) — terug gaat naar Vrienden, Berichten.
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { DEMO } from "../kern/opslag.js";
import { praatMet } from "../kern/oproepen.js";
import { haalVrienden } from "../kern/vrienden.js";
import { haalGesprek, stuurBericht, blokkeer, meld, wanneer } from "../kern/berichten.js";
import { podium } from "../kern/podium.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, kaartje, kaartjes, plakvoet, invoer, wolken, tekstwolk, detailtekst, statusregel } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { spelerBord } from "./spelers/bord.js";

const VERS = 4000, MAX = 300;                     // ms tussen twee keer kijken; tekens per bericht (worker/filter.js)

registreer("gesprek", (pid) => {
  const { wrap, stage, scherm, ui } = podium("/bg/arena1.webp");
  S.sfeer("arena");
  const nogHier = hier(), bord = spelerBord(stage, ui.onder), kop = titelbord("BERICHTEN", "");
  const terug = () => ga("vrienden", "kamp", "berichten");
  zet(ui.links, terugKnop(terug), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "GESPREK" });
  vulMet(app(), wrap);

  let vriend = null, berichten = [], bezig = false;
  const lijst = wolken(), status = statusregel(), opties = kaartjes();
  const veld = invoer("Typ een bericht…", "berichtinvoer", { maxLength: MAX, enterKeyHint: "send" });
  const stuurKnop = knop("Stuur", stuur, { hoofd: true, icoon: "brief" });
  veld.onkeydown = (e) => { if (e.key === "Enter") stuur(); };

  const zeg = (tekst, fout = false) => { status.meld(tekst, fout); status.el.hidden = !tekst; };   // geen lege regel boven het tikvak
  const onderaan = () => { P.inhoud.scrollTop = P.inhoud.scrollHeight; };
  function teken() {
    vulMet(lijst, ...(berichten.length ? berichten.map((b) => tekstwolk({ tekst: b.tekst, tijd: wanneer(b.t), mijn: b.mijn }))
      : [detailtekst(`Nog geen berichten. Stuur ${vriend.naam} iets! Is hij er niet, dan leest hij het later.`)]));
  }
  // nieuwe berichten erbij; wie omhoog gescrold is om iets terug te lezen, blijft daar
  function erbij(nieuw) {
    const extra = nieuw.filter((b) => !berichten.some((x) => x.id === b.id)); if (!extra.length) return;
    const beneden = P.inhoud.scrollHeight - P.inhoud.scrollTop - P.inhoud.clientHeight < 60;
    berichten = [...berichten, ...extra].sort((a, b) => a.id - b.id);
    teken();
    if (beneden || extra.some((b) => b.mijn)) onderaan();
  }
  async function stuur() {
    const tekst = veld.value.trim(); if (!tekst || bezig) return veld.focus();
    bezig = stuurKnop.disabled = true;
    try { const b = await stuurBericht(pid, tekst); if (!nogHier()) return; veld.value = ""; zeg(""); erbij([b]); }
    catch (e) { zeg(e.message, true); }
    bezig = stuurKnop.disabled = false; veld.focus();
  }

  // vervelend bericht: melden en blokkeren, met wat er dan gebeurt
  function toonOpties(open) {
    vulMet(opties, open ? kaartje({ naam: "Vervelende berichten?", tekst: `Melden: de beheerder leest dan jullie laatste 20 berichten. Blokkeren: ${vriend.naam} is dan geen vriend meer en kan je niets meer sturen of vragen.`, voet: [
      knop("Melden", async (e) => { e.currentTarget.disabled = true; try { await meld(pid); zeg("Gemeld. De beheerder kijkt ernaar."); } catch (err) { zeg(err.message, true); } onderaan(); }, { hoofd: true }),
      knop("Blokkeren", async () => { try { await blokkeer(pid, true); terug(); } catch (err) { zeg(err.message, true); } })] }) : null);
    if (open) onderaan();
  }

  async function begin() {
    P.vul(detailtekst("Laden…"));
    try {
      const d = await haalVrienden(); if (!nogHier()) return;
      vriend = d.vrienden.find((s) => s.pid === pid);
      if (!vriend) return terug();                // geen vrienden meer
      berichten = await haalGesprek(pid); if (!nogHier()) return;
      kop.bij("BERICHTEN", vriend.online ? "is nu online" : "is er nu niet");
      bord.toon(vriend, { regels: [`level ${vriend.lv} · ${vriend.winst} verslagen`] });
      P.kop(vriend.naam.toUpperCase(), knop("Melden", () => toonOpties(!opties.firstChild), { titel: "Melden of blokkeren" }));
      P.vul(lijst, opties, plakvoet(status.el, veld, stuurKnop)); zeg("");
      teken(); onderaan();
      if (!document.documentElement.classList.contains("app")) veld.focus();
    } catch {
      if (nogHier()) P.vul(detailtekst("Geen verbinding met de server."), knop("Opnieuw", begin, { hoofd: true, toets: "r enter" }));
    }
  }
  begin();
  praatMet(pid);
  const klok = setInterval(() => {
    if (!vriend || DEMO || document.hidden) return;
    haalGesprek(pid, berichten.at(-1)?.id ?? 0).then((b) => { if (nogHier()) erbij(b); }).catch((e) => { if (e.status === 403 && nogHier()) terug(); });
  }, VERS);
  bijVertrek(() => { clearInterval(klok); praatMet(null); });
});
