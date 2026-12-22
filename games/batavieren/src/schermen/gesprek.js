// Een gesprek met een vriend. Links de berichten en het tikvak (spelers/praatvak.js), rechts je vriend op het podium. ga("gesprek", pid) — terug gaat naar Vrienden, Berichten.
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { praatMet } from "../kern/oproepen.js";
import { haalVrienden } from "../kern/vrienden.js";
import { haalGesprek, stuurBericht, blokkeer, meld, wanneer } from "../kern/berichten.js";
import { podium } from "../kern/podium.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, kaartje, tekstwolk, detailtekst } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { spelerBord } from "./spelers/bord.js";
import { praatvak } from "./spelers/praatvak.js";

registreer("gesprek", (pid) => {
  const { wrap, stage, scherm, ui } = podium("/bg/arena1.webp");
  S.sfeer("arena");
  const nogHier = hier(), bord = spelerBord(stage, ui.onder), kop = titelbord("BERICHTEN", "");
  const terug = () => ga("vrienden", "kamp", "berichten");
  zet(ui.links, terugKnop(terug), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "GESPREK" });
  vulMet(app(), wrap);

  let vriend = null, V = null;

  // vervelend bericht: melden en blokkeren, met wat er dan gebeurt
  let open = false;
  function toonOpties() {
    open = !open;
    V.opties(open ? kaartje({ naam: "Vervelende berichten?", tekst: `Melden: de beheerder leest dan jullie laatste 20 berichten. Blokkeren: ${vriend.naam} is dan geen vriend meer en kan je niets meer sturen of vragen.`, voet: [
      knop("Melden", async (e) => { e.currentTarget.disabled = true; try { await meld(pid); V.zeg("Gemeld. De beheerder kijkt ernaar."); } catch (err) { V.zeg(err.message, true); } }, { hoofd: true }),
      knop("Blokkeren", async () => { try { await blokkeer(pid, true); terug(); } catch (err) { V.zeg(err.message, true); } })] }) : null);
  }

  async function begin() {
    P.vul(detailtekst("Laden…"));
    try {
      const d = await haalVrienden(); if (!nogHier()) return;
      vriend = d.vrienden.find((s) => s.pid === pid);
      if (!vriend) return terug();                // geen vrienden meer
      V = praatvak(P, { haal: (na) => haalGesprek(pid, na), stuur: (tekst) => stuurBericht(pid, tekst), wolk: (b) => tekstwolk({ tekst: b.tekst, tijd: wanneer(b.t), mijn: b.mijn }),
        leeg: `Nog geen berichten. Stuur ${vriend.naam} iets! Is hij er niet, dan leest hij het later.`, bijFout: (e) => { if (e.status === 403) terug(); } });
      kop.bij("BERICHTEN", vriend.online ? "is nu online" : "is er nu niet");
      bord.toon(vriend, { regels: [`level ${vriend.lv} · ${vriend.winst} verslagen`] });
      P.kop(vriend.naam.toUpperCase(), knop("Melden", toonOpties, { titel: "Melden of blokkeren" }));
      await V.begin();
    } catch {
      if (nogHier()) P.vul(detailtekst("Geen verbinding met de server."), knop("Opnieuw", begin, { hoofd: true, toets: "r enter" }));
    }
  }
  begin();
  praatMet(pid);
  bijVertrek(() => praatMet(null));
});
