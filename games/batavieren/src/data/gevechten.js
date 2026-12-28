// Elk soort gevecht, zonder beeld: wie er vechten, op welke baan, mag je het al, en wat het
// oplevert. Het spel (schermen/gevecht.js) en de server (worker/scheidsrechter.js) gebruiken
// allebei deze functies, zodat de server een gevecht precies kan naspelen en zelf de beloning
// uitrekent. Hier dus nooit iets met het scherm, geluid of de opslag in de browser.
//
// Een gevecht heet met een sleutel: (gebiedId, n), met n een verhaalgevecht (getal), "vrij", of
// een spelmodus { modus: "missie", id } / { modus: "overleven" } (data/modi/).
//
//   soortVan(gebiedId, n)       -> { tegen, ploeg, baan, mag, verwerk, opgeven } (alles met save)
//                                  mag: ook of je er nu bent (je tocht: spel/tocht.js, data/plaatsen.js)
//   bouwOpzet(save, gebiedId, n, seed) -> de opzet voor maakGevecht (spel/strijd.js)
//   uitkomstVan(g, id = "a")    -> { klaar, gewonnen, publiek, hp, maxHp, deel, deed, zag } van een afgelopen gevecht
import woud from "./gebied/woud.regels.js";
import noviomagus from "./gebied/noviomagus.regels.js";
import castellum from "./gebied/castellum.regels.js";
import venen from "./gebied/venen.regels.js";
import dorp from "./gebied/dorp.regels.js";
import kust from "./gebied/kust.regels.js";
import hoogland from "./gebied/hoogland.regels.js";
import rijn from "./gebied/rijn.regels.js";
import colonia from "./gebied/colonia.regels.js";
import vetera from "./gebied/vetera.regels.js";
import { MODUS_REGELS } from "./modi/regels.js";
import { leesLijn } from "./modi/makker.regels.js";
import { vrijStand } from "./vrijspel.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { maakStrijder, tegenStrijder, BAAN } from "../spel/regels.js";
import { vechtwaarden, heelAan } from "../spel/winkel.js";
import { blijvend, hpVan, sterf } from "../spel/tocht.js";
import { plaatsBij } from "./plaatsen.js";
import { terreinBij } from "./terrein.js";
import { voorRonde, voorRondePloeg } from "./ronde.js";
import { hulpVan } from "./mening.js";
import { proviandMee } from "../spel/proviand.js";

export const REGELS = { woud, noviomagus, castellum, venen, dorp, kust, hoogland, rijn, colonia, vetera };

// Het verste gebied waar je bent.
export const versteGebied = (save) => Object.values(REGELS).filter((G) => G.open(save)).at(-1);

// Een sleutel die van buiten komt (de server krijgt hem van de speler): klopt hij?
export function geldigeSleutel(gebiedId, n) {
  if (!Object.hasOwn(REGELS, gebiedId)) return false;
  if (n === "vrij") return true;
  if (Number.isInteger(n)) return n >= 0 && n < REGELS[gebiedId].verhaal.length;
  return !!n && typeof n === "object" && Object.hasOwn(MODUS_REGELS, n.modus) && (n.modus !== "missie" || typeof n.id === "string") && (n.modus !== "makker" || !!leesLijn(n.id)) && (n.modus !== "oorlog" || !!n.vechter);
}

// Ben je waar dit gevecht is? De proloog, raids, hinderlagen en de missies van je makkers hebben geen plek op de kaart.
export function opPlek(save, gebiedId, n) {
  const p = plaatsBij(gebiedId, n), t = save.tocht;
  return !p || (!!t && !t.val && t.gebied === gebiedId && t.plek === p);
}

// Hetzelfde voor elk soort gevecht, met save als enige invoer.
export function soortVan(gebiedId, n) {
  const G = REGELS[gebiedId];
  if (!G) throw new Error(`onbekend gebied ${gebiedId}`);
  if (n && typeof n === "object") {
    const M = MODUS_REGELS[n.modus](G, n);
    return { opgeven: () => {}, ...M, mag: (save) => opPlek(save, gebiedId, n) && M.mag(save), verwerk: (save, uit) => M.verwerk(save, uit) };
  }
  return {
    tegen: (save) => G.tegen(save, n),
    ploeg: (save) => G.ploeg?.(save, n) ?? { vijanden: [G.tegen(save, n)] },
    baan: (save) => G.baan?.(save, n) ?? BAAN,
    // verhaal: tot en met het volgende gevecht (vanaf herhaal opnieuw); vrij spel: als het open is
    mag: (save) => opPlek(save, gebiedId, n) && G.open(save) && (n === "vrij" ? G.vrijOpen(save) : n === G.stand(save) || (n === 0 && !!G.proloog?.(save)) || (n < G.stand(save) && n >= (G.herhaal ?? 0))),
    verwerk: (save, uit) => G.verwerk(save, n, uit),
    opgeven: (save) => { if (n === "vrij") vrijStand(save, gebiedId).p++; },
  };
}

// Opgeven telt als verlies, en op je tocht als doodgaan (en de spelmodus kan er iets mee: overleven stopt de run).
export function geefOp(save, gebiedId, n, nu = Date.now()) {
  const dood = blijvend(gebiedId, n) ? sterf(save, nu) : null;
  const S = soortVan(gebiedId, n);
  if (S.telt !== false) save.verlies++;
  S.opgeven(save);
  return dood;
}

// De opzet van een gevecht: jij ("a") met je bondgenoten ("a2", "a3" …, elk een vak achter je)
// tegen de vijanden ("b", "b2" …). bron[id]: de tegenstander-data van een strijder (voor zijn
// uiterlijk in beeld). Grote monsters houden een vak extra van de muur (hun staart).
export function bouwOpzet(save, gebiedId, n, seed) {
  const S = soortVan(gebiedId, n), T = voorRonde(save, gebiedId, n, S.tegen(save)), ploeg = voorRondePloeg(save, gebiedId, n, S.ploeg(save));
  const baan = S.baan(save), vak = T.vakken ?? { a: 1, b: baan - 2 };
  const aan = T.naakt ? {} : heelAan(save);
  const nB = ploeg.bondgenoten?.length ?? 0, ikX = Math.min(vak.a + nB, vak.b - 2);
  const ik = maakStrijder({ id: "a", team: "a", naam: save.ch.naam, besturing: "speler", ...vechtwaarden(save, aan, blijvend(gebiedId, n) ? REGELS[gebiedId].nr : null), x: ikX });
  // T.speler: een gevecht dat jou minder geeft dan je hebt (de proloog: kort en naakt)
  if (T.speler?.hp) ik.hp = ik.maxHp = Math.min(ik.maxHp, T.speler.hp);
  if (T.speler?.sta) ik.sta = ik.maxSta = Math.min(ik.maxSta, T.speler.sta);
  // op je tocht: je wonden en je drankjes gaan mee, en de makker die met je meeloopt
  if (blijvend(gebiedId, n)) { ik.hp = hpVan(ik.maxHp, save.tocht?.wond); ik.drank = save.tocht?.drank ?? 0; proviandMee(save, ik); const H = hulpVan(save, ploeg); if (H) ik.hulp = H; }
  S.versterk?.(save, ik);                                 // overleven: de krachten van deze run
  const strijders = [ik], bron = {};
  (ploeg.bondgenoten ?? []).forEach((B, i) => { const id = `a${i + 2}`; bron[id] = B; strijders.push(tegenStrijder(B, { id, team: "a", x: Math.max(0, ikX - 1 - i) })); });
  ploeg.vijanden.forEach((V, i) => {
    const id = i ? `b${i + 1}` : "b", grootte = V.grootte ?? 1; bron[id] = V;
    strijders.push(tegenStrijder(V, { id, x: Math.min(vak.b + i, baan - grootte - (grootte > 1 ? 1 : 0)) }));
  });
  if (nB) for (const x of strijders) if (x.team === "a") x.ploeg = true;      // samen vechten (SAMEN in spel/strijd.js)
  const terrein = terreinBij(gebiedId, n);
  return { opzet: { baan, strijders, ...(terrein ? { terrein } : {}), ...(seed != null ? { seed } : {}) }, bron, T, ploeg, aan };
}

export function deelVan(g, team) {
  const tegen = Object.values(g.s).filter((x) => x.team !== team), som = (f) => tegen.reduce((t, x) => t + f(x), 0);
  return 1 - som((x) => Math.max(0, x.hp)) / Math.max(1, som((x) => x.maxHp));
}
// deed: hoe vaak jij elke vaardigheid gebruikte; zag: welke je tegen je kreeg (voor je moves: spel/moves.js)
export function daden(g, ik) {
  const deed = {}, zag = new Set();
  for (const { wie, type } of g.log) if (VAARDIGHEDEN[type]?.set) { if (wie === ik.id) deed[type] = (deed[type] ?? 0) + 1; else if (g.s[wie].team !== ik.team) zag.add(type); }
  return { deed, zag: [...zag] };
}
// Hoe het gevecht afliep, voor verwerk() en xpUit(): gewonnen = jouw team ("a") staat als laatste;
// deel (0..1) = hoeveel van het leven van de vijanden eraf is.
export function uitkomstVan(g, id = "a") {
  const ik = g.s[id], max = ik.maxHp - (ik.extra ?? 0);   // g.klaar: het team dat won (of nog niets); id: wie jij bent (in een tweegevecht ook "b"); max: zonder geleend leven
  return { klaar: !!g.klaar, gewonnen: g.klaar === ik.team, publiek: g.publiek, ronde: g.ronde, hp: Math.min(ik.hp, max), maxHp: max, ...(ik.drank != null ? { drank: ik.drank } : {}), ...(ik.gepakt ? { gepakt: ik.gepakt } : {}), deel: deelVan(g, ik.team), ...daden(g, ik) };
}
