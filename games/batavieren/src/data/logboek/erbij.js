// Wat er buiten het grote verhaal gezegd is: missies, avonden bij het vuur, het verhaal van je makkers, en onderweg.
import { MISSIES, lees } from "../missies.js";
import { missieGedaan } from "../modi/missie.regels.js";
import { KAMPVUUR } from "../kampvuur.js";
import { vraagVan, terugOp, ONDERLING, leesRegel } from "../gesprekken.js";
import { LIJNEN, makkerVlag } from "../verhaallijnen.js";
import { MAKKERS } from "../makkers.js";
import { KENNISMAKING } from "../kennismaking.js";
import { ONDERWEG } from "../onderweg.js";
import { heeftVlag } from "../../spel/vlaggen.js";
import { v, jij, lijst } from "./regels.js";

// wie er in een missie praat, vertelt de tekst zelf al
export const missies = (save, gebied) => Object.entries(MISSIES).filter(([id, M]) => M.gebied === gebied && missieGedaan(save, id)).map(([id, M]) => ({
  id: `missie:${id}`, soort: "missie", titel: M.naam, regels: [M.tekst, M.intro, M.klaarTekst].flatMap((t) => lees(t, save) ?? []).map(v),
}));

export function vuur(save, gebied) {
  const uit = [];
  for (const [sleutel, optie] of Object.entries(save.band?.praat ?? {})) {
    const [g, id] = sleutel.split(":"), V = g === gebied && vraagVan(id, g), T = KAMPVUUR[g]?.[id]; if (!V || !V.opties[optie] || !T) continue;
    uit.push({ id: `vuur:${sleutel}`, soort: "vuur", titel: `Bij het vuur met ${MAKKERS[id].naam}`, met: id,
      regels: [...lijst(id, [terugOp(save, id, g), ...(typeof T === "function" ? T(save) : T), V.vraag].flat().filter(Boolean)), jij(V.opties[optie].tekst, id), ...lijst(id, [V.opties[optie].na].flat())] });
  }
  const S = save.band?.samen?.[gebied], O = S && ONDERLING[S.id];
  if (O?.opties[S.optie]) {
    const rij = (r) => { const { wie, tekst } = leesRegel(r); return { wie, tekst }; };
    uit.push({ id: `samen:${gebied}`, soort: "vuur", titel: O.titel, regels: [...O.regels.map(rij), jij(O.opties[S.optie].tekst, ...O.wie), ...[O.opties[S.optie].na].flat().map(rij)] });
  }
  return uit;
}

export const makkermissies = (save) => Object.entries(LIJNEN).flatMap(([id, L]) => L.delen.flatMap((D, i) => (heeftVlag(save, makkerVlag(id, i))
  ? [{ id: `makker:${id}:${i}`, soort: "missie", titel: D.naam, met: id, regels: [...lijst(id, [D.tekst]), ...[...D.intro, ...D.klaar].map(v)] }] : [])));

// Hoe ze zich aan je voorstelden, de eerste keer bij het vuur.
export const kennismakingen = (save) => Object.entries(KENNISMAKING).filter(([id]) => save.gezien?.makkers?.[id]).map(([id, K]) => ({
  id: `kennis:${id}`, soort: "vuur", titel: `${MAKKERS[id].naam} stelt zich voor`, met: id, regels: lijst(id, K.regels) }));

// Alleen wie je één keer tegenkomt: van de rest weet de save niet wat je koos. Was het een gok, dan ook niet hoe het afliep.
export const onderweg = (save) => Object.entries(save.tocht?.ontmoet ?? {}).flatMap(([id, optie]) => {
  const W = Object.hasOwn(ONDERWEG, id) && !ONDERWEG[id].vaker ? ONDERWEG[id] : null, O = W?.opties[optie];
  return O ? [{ id: `weg:${id}`, soort: "weg", titel: W.titel, gezicht: W.wie ?? null, regels: [...W.tekst.map(v), jij(O.tekst), ...(O.mis ? [] : O.na.map(v))] }] : [];
});
