// Een vriend toevoegen: jouw vriendcode om door te geven, en een vak voor die van een ander.
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { ranglijstOpen } from "../../data/gebieden.js";
import { wordVriend } from "../../kern/vrienden.js";
import { knop, kaartje, kaartjes, deelcode, invoer, statusregel, uitlegregel } from "../../ui/onderdelen.js";

// P: het paneel; D: haalVrienden(); nieuw(stil): na een verzoek de lijst bijwerken
export function toevoegen(P, D, { nieuw }) {
  const code = invoer("CODE", "codeinvoer", { maxLength: 6 }), status = statusregel(), kopie = statusregel();
  const vraag = async () => {
    const c = code.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(c)) { status.meld("Een vriendcode heeft 6 letters en cijfers.", true); return code.focus(); }
    k.disabled = true;
    try { status.meld(await wordVriend({ code: c })); code.value = ""; nieuw(true); }
    catch (e) { status.meld(e.message, true); }
    k.disabled = false;
  };
  const k = knop("Vraag", vraag, { hoofd: true, icoon: "vrienden", titel: "Vraag of hij vrienden wil worden" });
  code.onkeydown = (e) => { if (e.key === "Enter") vraag(); };
  P.vul(kaartjes(
    kaartje({ naam: "Code van je vriend", inhoud: [uitlegregel("Typ hier zijn vriendcode. Hij moet daarna nog ja zeggen."), status.el], voet: [code, k] }),
    kaartje({ naam: "Jouw vriendcode", inhoud: [deelcode(D.code), uitlegregel("Geef deze code aan iemand die je kent. Geef nooit je exportcode: daarmee speelt een ander als jou."), kopie.el],
      voet: [knop("Kopieer", async () => { try { await navigator.clipboard.writeText(D.code); kopie.meld("Gekopieerd!"); } catch { kopie.meld("Kopiëren lukt hier niet. Typ de code over.", true); } }, { icoon: "kopie", toets: "c" })] }),
    ranglijstOpen(save) ? kaartje({ naam: "Of van de ranglijst", tekst: "Kies iemand en druk op Word vrienden.", voet: [knop("Ranglijst", () => ga("ranglijst", "vrienden"), { icoon: "lauwer", toets: "l" })] }) : null));
}
