// Het schild van de clan, of iedereen er zomaar bij mag, en weggaan.
import { doeClan, kleurenVan } from "../../kern/clan.js";
import { knop, kaartje, kaartjes, schakelaar, instelrij, statusregel, wapenschild } from "../../ui/onderdelen.js";
import { schildkeuze } from "./schildkeuze.js";

export function instellen(P, D, { opnieuw, proef }) {
  const C = D.clan, wapen = { ...C.wapen }, status = statusregel(), weg = statusregel();
  let open = C.open, zeker = false;
  const bewaar = knop("Bewaar", async () => { try { await opnieuw(() => doeClan("instellen", { wapen, open })); status.meld("Bewaard."); } catch (e) { status.meld(e.message, true); } }, { hoofd: true, toets: "enter" });
  const laatste = C.leden.length === 1;
  const ga = knop("Uit de clan", async () => {
    if (!zeker) { zeker = true; ga.querySelector("span").textContent = "Zeker weten?"; ga.classList.add("hoofd"); return; }
    try { await opnieuw(() => doeClan("weg")); } catch (e) { weg.meld(e.message, true); }
  }, { icoon: "sluit" });
  P.vul(kaartjes(
    C.rol === "leider"
      ? kaartje({ naam: C.naam, inhoud: [schildkeuze(wapen, proef), instelrij("Iedereen mag erbij", schakelaar(() => open, (v) => { open = v; }, "Aan: iedereen kan zo lid worden. Uit: ze moeten het eerst vragen.")), status.el], voet: [bewaar] })
      : kaartje({ naam: C.naam, inhoud: wapenschild(kleurenVan(C.wapen), { maat: "groot" }), tekst: C.open ? "Iedereen mag erbij." : "Wie erbij wil, moet het eerst vragen. De leider kan dit veranderen." }),
    kaartje({ naam: "Weggaan", tekst: laatste ? "Je bent het enige lid. Ga je weg, dan is de clan er niet meer, met het dorp en de kas." : `Wat je gaf, blijft in het dorp.${C.rol === "leider" ? " Een oudste wordt dan de leider." : ""}`, inhoud: weg.el, voet: [ga] })));
}
