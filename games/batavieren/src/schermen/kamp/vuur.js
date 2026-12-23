// Gesprekken bij het vuur: eerst vertelt hij (data/kampvuur.js), dan vraagt hij iets en antwoord jij (data/gesprekken.js). Alles
// staat meteen in beeld en wordt voorgelezen; antwoorden mag ook terwijl hij nog praat.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { bijVuur } from "../../data/kampvuur.js";
import { vraagVan, antwoordOp, samenAan, leesRegel } from "../../data/gesprekken.js";
import { MAKKERS } from "../../data/makkers.js";
import { makkerOp } from "../../data/mening.js";
import { menukaart, menuknoppen, knop, uitlegregel, naamregel } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export const probeer = (soort, args) => { try { return handel(soort, args); } catch (e) { if (e instanceof Nee) return null; throw e; } };
// een kaart waarin regels één voor één worden voorgelezen; toon() zet er iets nieuws in
export function leeskaart(scherm, titel, dicht) {
  let beurt = 0;
  const L = menukaart(scherm, titel);
  L.bijSluiten(() => { beurt = -1; S.stil(); dicht?.(); });
  return { sluit: () => L.sluit(), async toon(regels, lees, ...onder) {
    const mijn = ++beurt; L.vul(...regels.map((r) => (typeof r === "string" ? uitlegregel(r) : r)), ...onder);
    for (const r of lees) { if (beurt !== mijn) return; await S.zeg(r); }
  } };
}
const klaarKnop = (K, tekst = "Welterusten") => menuknoppen(knop(tekst, () => K.sluit(), { hoofd: true, toets: "enter" }));
// wie hoort dit antwoord: hijzelf, of een ander die meeluistert
const hoort = (id, wie) => (wie === "hij" ? "" : `${MAKKERS[makkerOp(save, wie)].naam} luistert mee`);

export function praatMet(scherm, gebied, id, klaar) {
  const M = bijVuur(save, gebied).find((m) => m.id === id), V = M.zwijgt ? null : vraagVan(id, gebied), al = antwoordOp(save, id, gebied);
  const K = leeskaart(scherm, M.naam.toUpperCase(), klaar), vraag = V?.vraag;
  if (!V) return K.toon(M.regels, M.regels, klaarKnop(K));
  const na = (optie) => [`Jij: ${V.opties[optie].tekst}`, V.opties[optie].na];
  if (al) return K.toon([...M.regels, vraag, ...na(al)], [...M.regels, vraag, V.opties[al].na], klaarKnop(K));
  K.toon([...M.regels, vraag], [...M.regels, vraag], menuknoppen(...["a", "b"].map((o, i) => knop(V.opties[o].tekst, () => {
    if (!probeer("praat", { wie: id, optie: o })) return K.sluit();
    K.toon([vraag, ...na(o)], [V.opties[o].na], klaarKnop(K));
  }, { sub: hoort(id, V.opties[o].wie), toets: String(i + 1) }))));
}
export function luisterSamen(scherm, gebied, klaar) {
  const T = samenAan(save, gebied), al = save.band.samen[gebied]?.optie, K = leeskaart(scherm, T.titel.toUpperCase(), klaar);
  const rij = (r) => { const { wie, tekst } = leesRegel(r); return { lees: tekst, el: wie ? [naamregel(MAKKERS[wie].naam), uitlegregel(tekst)] : uitlegregel(tekst) }; };
  const R = T.regels.map(rij), na = (o) => rij(T.opties[o].na);
  if (al) return K.toon([...R.map((r) => r.el), uitlegregel(`Jij: ${T.opties[al].tekst}`), na(al).el], [...R.map((r) => r.lees), na(al).lees], klaarKnop(K));
  K.toon(R.map((r) => r.el), R.map((r) => r.lees), menuknoppen(...["a", "b"].map((o, i) => knop(T.opties[o].tekst, () => {
    if (!probeer("samen", { optie: o })) return K.sluit();
    K.toon([uitlegregel(`Jij: ${T.opties[o].tekst}`), na(o).el], [na(o).lees], klaarKnop(K));
  }, { sub: `${MAKKERS[T.wie[i]].naam} mag je meer`, toets: String(i + 1) }))));
}
