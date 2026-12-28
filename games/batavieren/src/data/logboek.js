// Het logboek: wie je tegenkwam en wat er gezegd is (scherm: schermen/logboek.js). Er wordt niets voor bewaard: alles volgt
// uit je voortgang, je keuzes en je makkers in de save. Daardoor klopt het ook voor wie al lang speelt, en staat er nooit
// iets in wat je nog niet hebt meegemaakt. Begin je een nieuwe ronde, dan begint het logboek opnieuw. Puur.
//
//   hoofdstukken(save)   [{ id, naam, stukken: [{ id, soort, titel, regels, tegen?, met?, gezicht? }] }]
//     soort     "aankomst", "gevecht", "missie", "vuur" of "weg"
//     regels    zie logboek/regels.js
//     tegen     { id, T }: tegen wie je vocht; met: de makker met wie je was; gezicht: iemand onderweg
//   bekenden(H)          [{ id, naam, titel, mens, eerst, stukken }], in de volgorde waarin je ze tegenkwam
import { REGELS } from "./gevechten.js";
import { PLEKKEN } from "./kaart.js";
import { VERHALEN } from "./verhaal/alle.js";
import { MAKKERS } from "./makkers.js";
import { kiesTegen } from "./gebied/sjabloon.regels.js";
import { PERSONEN, NAAMLOOS, idVan } from "./logboek/mensen.js";
import { BEGIN } from "./logboek/begin.js";
import { uitScene } from "./logboek/scene.js";
import { toen, lijst } from "./logboek/regels.js";
import { missies, vuur, makkermissies, kennismakingen, onderweg } from "./logboek/erbij.js";

function verhaal(save, G) {
  const g = G.id, B = BEGIN[g], V = VERHALEN[g], won = save.voortgang?.[g] ?? 0, uit = [];
  const kwam = save.gezien?.[g] || won > 0, voor = toen(save, g, -1);
  if (kwam && (B?.aankomst || V?.aankomst)) uit.push({ id: `${g}:aankomst`, soort: "aankomst", titel: "Aankomst", regels: B ? B.aankomst(voor) : uitScene(voor, V.aankomst) });
  G.verhaal.forEach((X, n) => {
    if (won <= n && !save.gezien?.[`${g}:${n}`]) return;
    const T = X ? kiesTegen(X, toen(save, g, n - 1)) : PERSONEN.hrodulf, id = idVan(T), na = toen(save, g, n);
    const begin = X ? lijst(id, T.intro) : B.proloog();
    const slot = won <= n ? [] : B ? B.na(na, n, save) : [...lijst(id, T.na), ...uitScene(na, n === G.verhaal.length - 1 ? V.eind : V.na?.[n], id)];
    uit.push({ id: `${g}:${n}`, soort: "gevecht", titel: T.naam, tegen: { id, T }, gewonnen: won > n, regels: [...begin, ...slot] });
  });
  return uit;
}

export function hoofdstukken(save) {
  const uit = Object.values(REGELS).sort((a, b) => a.nr - b.nr).map((G) => ({ id: G.id, naam: PLEKKEN[G.id].naam, stukken: [...verhaal(save, G), ...missies(save, G.id), ...vuur(save, G.id)] }));
  uit.push({ id: "makkers", naam: "Je makkers", stukken: [...kennismakingen(save), ...makkermissies(save)] }, { id: "onderweg", naam: "Onderweg", stukken: onderweg(save) });
  return uit.filter((H) => H.stukken.length);
}

// komt deze persoon voor in een stuk: hij vocht, was erbij, of zei iets
const erin = (s, id) => s.tegen?.id === id || s.met === id || s.regels.some((r) => r.wie === id || r.bij?.includes(id));
export function bekenden(H) {
  const uit = new Map();
  for (const h of H) for (const s of h.stukken) for (const id of new Set([s.tegen?.id, s.met, ...s.regels.flatMap((r) => [r.wie, ...(r.bij ?? [])])])) {
    if (!id || NAAMLOOS.includes(id)) continue;
    if (!uit.has(id)) uit.set(id, { id, mens: PERSONEN[id], naam: PERSONEN[id].naam, titel: PERSONEN[id].titel, eerst: h.naam, stukken: [] });
    const P = uit.get(id); P.stukken.push({ ...s, waar: h.naam });
    // zoals je hem het laatst zag: als vechter, of als je makker
    if (s.tegen?.id === id) Object.assign(P, { mens: s.tegen.T, titel: s.tegen.T.titel });
    else if (MAKKERS[id] && (h.id === "castellum" || s.met === id)) Object.assign(P, { mens: MAKKERS[id], naam: MAKKERS[id].naam, titel: MAKKERS[id].titel });
  }
  return [...uit.values()];
}
// wat hij zelf zei, en wat jij tegen hem zei of over hem koos
export const metHem = (s, id) => (erin(s, id) ? s.regels.filter((r) => r.wie === id || r.bij?.includes(id)) : []);
