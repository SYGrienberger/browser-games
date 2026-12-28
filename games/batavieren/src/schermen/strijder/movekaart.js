// Een tik op een van je moves: wat hij doet, hoe ver je bent, en wat het volgende level geeft.
import { el } from "../../kern/dom.js";
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { moveStand, levelTekst, eisTekst, PER_GEVECHT } from "../../spel/moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { menukaart, menuknoppen, knop, levelschild, voortgangsbalk, uitlegregel, detailtekst, icoon } from "../../ui/onderdelen.js";

export function movekaart(scherm, m, goed) {
  const V = VAARDIGHEDEN[m], T = moveStand(save, m), L = menukaart(scherm, V.naam.toUpperCase());
  L.vul(el("div", { className: "movebeeld" }, icoon(V.icoon, 6), levelschild(T.level)), voortgangsbalk(T.van ? T.nu / T.van : 1),
    uitlegregel(T.van ? `Nog ${T.van - T.nu} keer gebruiken tot level ${T.level + 1}. Per gevecht telt hij hoogstens ${PER_GEVECHT} keer.` : "Dit is het hoogste level."),
    detailtekst(V.uitleg), uitlegregel(`Nu: ${levelTekst(T.level)}`), T.van ? uitlegregel(`Level ${T.level + 1}: ${levelTekst(T.level + 1)}`) : null,
    goed ? null : uitlegregel(`Doet nu niet mee. Hij vraagt: ${eisTekst(m)}.`),
    menuknoppen(knop("Sluiten", () => L.sluit(), { hoofd: true, toets: "enter" }), knop("Pak andere moves", () => ga("moves", null, m), { icoon: "vuur", toets: "m" })));
}
