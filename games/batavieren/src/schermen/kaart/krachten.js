// Overleven: na een gewonnen golf kies je één van drie krachten (data/modi/krachten.js), voordat je de volgende ziet.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { KRACHTEN, krachtNamen } from "../../data/modi/krachten.js";
import { menukaart, menuknoppen, knop, uitlegregel, chip, chips } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export const krachtKeuze = () => save.overleven?.run?.keuze ?? null;
export const krachtChips = () => krachtNamen(save.overleven?.run?.krachten).map((t) => chip(t, "goud", "Een kracht van deze run"));

export function kiesKracht(scherm, klaar) {
  const drie = krachtKeuze(); if (!drie) return klaar();
  const heb = krachtChips();
  const kies = (id) => { try { handel("kracht", { id }); S.speel("winst", { vol: 0.5 }); } catch (e) { if (!(e instanceof Nee)) throw e; } L.sluit(); };
  const L = menukaart(scherm, "KIES EEN KRACHT", uitlegregel("Hij blijft tot deze run voorbij is."), heb.length ? chips(...heb) : null,
    menuknoppen(...drie.map((id, i) => knop(KRACHTEN[id].naam, () => kies(id), { icoon: KRACHTEN[id].icoon, klas: "vol", sub: KRACHTEN[id].tekst, toets: String(i + 1) }))));
  L.bijSluiten(klaar);
}
