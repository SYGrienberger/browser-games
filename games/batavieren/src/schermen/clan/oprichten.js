// Zelf een clan beginnen: naam, schild, en of iedereen erbij mag. Het dorp op het podium krijgt meteen je kleuren.
import { OPRICHTEN } from "../../data/clandorp.js";
import { BEGIN_WAPEN } from "../../spel/wapenschild.js";
import { save } from "../../kern/opslag.js";
import { begin } from "../../kern/clan.js";
import { knop, kaartje, kaartjes, invoer, instelrij, schakelaar, statusregel, uitlegregel } from "../../ui/onderdelen.js";
import { schildkeuze } from "./schildkeuze.js";

const wens = { naam: "", wapen: { ...BEGIN_WAPEN }, open: true };       // blijft staan als je even weggaat

export function oprichten(P, D, { opnieuw, proef }) {
  const status = statusregel(), arm = save.goud < OPRICHTEN;
  const naam = invoer("Naam van je clan", "berichtinvoer", { maxLength: 16, value: wens.naam, oninput: (e) => { wens.naam = e.target.value; } });
  const k = knop(`Begin voor ${OPRICHTEN}`, async () => {
    if (wens.naam.trim().length < 3) { status.meld("Een clannaam heeft minstens 3 letters.", true); return naam.focus(); }
    k.disabled = true;
    try { await opnieuw(() => begin(wens)); } catch (e) { status.meld(e.message, true); k.disabled = false; }
  }, { hoofd: true, icoon: "vaandel", uit: arm, titel: `Begin je clan voor ${OPRICHTEN} sestertii`, toets: "enter" });
  proef(wens.wapen);
  P.vul(kaartjes(kaartje({ naam: "Jouw clan", inhoud: [naam, schildkeuze(wens.wapen, proef), instelrij("Iedereen mag erbij", schakelaar(() => wens.open, (v) => { wens.open = v; }, "Aan: iedereen kan zo lid worden. Uit: ze moeten het eerst vragen.")),
    uitlegregel(arm ? `Een clan beginnen kost ${OPRICHTEN} sestertii. Je hebt er ${save.goud}.` : `Het kost ${OPRICHTEN} sestertii. Daarvoor staat er meteen een grote hal.`), status.el], voet: [k] })));
}
