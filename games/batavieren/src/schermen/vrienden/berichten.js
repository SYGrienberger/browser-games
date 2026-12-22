// De gesprekken met je vrienden: het laatste bericht eerst, en een teken bij wat je nog niet las.
import { ga } from "../../kern/schermen.js";
import { wanneer } from "../../kern/berichten.js";
import { chip, detailtekst } from "../../ui/onderdelen.js";
import { spelerRij } from "../spelers/rij.js";

export function berichten(P, D) {
  const t = (s) => s.gesprek?.t ?? 0;
  P.vul(D.vrienden.length ? null : detailtekst("Je kunt berichten sturen aan je vrienden. Voeg eerst iemand toe bij Erbij."),
    ...[...D.vrienden].sort((a, b) => t(b) - t(a)).map((s) => {
      const g = s.gesprek;
      return spelerRij(s, { nu: D.nu, sub: g ? `${g.mijn ? "Jij: " : ""}${g.tekst.length > 60 ? `${g.tekst.slice(0, 58)}…` : g.tekst}` : "Nog geen berichten",
        na: g?.nieuw ? chip(`${g.nieuw} nieuw`, "goud") : g ? wanneer(g.t) : undefined, onclick: () => ga("gesprek", s.pid) });
    }));
}
