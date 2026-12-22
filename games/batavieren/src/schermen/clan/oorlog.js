// De clanoorlog: een tegenstander zoeken, zien hoe het ervoor staat, een ghost kiezen en aanvallen, en de buit halen.
// De regels: data/clanoorlog.js en worker/sociaal/clanoorlog.js.
import { AANVALLEN_PER, GOUD_PER_STER, KAS, MAX_STERREN } from "../../data/clanoorlog.js";
import { duurTekst } from "../../data/clandorp.js";
import { KISTEN } from "../../data/kisten.js";
import { kampVan } from "../../data/gebieden.js";
import { wanneer } from "../../kern/berichten.js";
import { doeClan, haalBuit, kleurenVan } from "../../kern/clan.js";
import { save } from "../../kern/opslag.js";
import { lookTegen } from "../../kern/podium.js";
import { ga } from "../../kern/schermen.js";
import { knop, kaartje, kaartjes, kopje, uitlegregel, statusregel, lijstrij, schakelaar, instelrij, keuzes, wapenschild, kistbeeld, krachtmeting, sterren } from "../../ui/onderdelen.js";
import { strijderRij } from "../spelers/rij.js";

const WAT = [{ id: "vijanden", tekst: "Zij" }, { id: "ploeg", tekst: "Wij" }, { id: "log", tekst: "Gevechten" }];
const UITSLAG = { winst: "Gewonnen", verlies: "Verloren", gelijk: "Gelijk" };
const procent = (v) => `${Math.round(v * 100)}%`, schild = (w, maat) => wapenschild(kleurenVan(w), { maat });
let wat = "vijanden", gekozen = null;             // blijven staan zolang het spel open is

export function oorlog(P, D, hulp) {
  const O = D.clan.oorlog, opnieuw = () => oorlog(P, D, hulp);
  // een knop die iets op de server doet; lukt het niet, dan staat onder de knop waarom
  const actie = (tekst, f, o) => { const s = statusregel(), k = knop(tekst, async () => { k.disabled = true; try { await hulp.opnieuw(f); } catch (e) { s.meld(e.message, true); k.disabled = false; } }, o); return [k, s.el]; };
  P.vul(
    O.buit || hulp.oorlogsbuit ? kaartjes(kaartje({ naam: "Buit van de oorlog", inhoud: kistbeeld(), tekst: hulp.oorlogsbuit ?? "Jullie wonnen, en jij vocht mee. Hier is je deel.",
      voet: O.buit ? actie("Haal je kist", async () => { const r = await haalBuit(); hulp.oorlogsbuit = `Je kreeg ${r.n > 1 ? `${r.n} keer` : ""} een ${KISTEN[r.kist].naam.toLowerCase()}. Hij staat bij je kisten.`; }, { hoofd: true, icoon: "kist", toets: "k" }) : [knop("Naar je kisten", () => ga("kisten"), { icoon: "kist", toets: "k" })] })) : null,
    O.nu ? strijd(O.nu, D, opnieuw) : vrede(O, D, actie),
    instelrij("Ik doe mee", schakelaar(() => O.doetMee, (ja) => hulp.opnieuw(() => doeClan("oorlog/meedoen", { ja })).catch(() => {}), "Uit: jouw ghost vecht de volgende oorlog niet mee, en jij ook niet.")),
    O.vorige.length ? [kopje("Eerdere oorlogen"), ...O.vorige.map((V) => lijstrij({ voor: schild(V.tegen.wapen, "klein"), tekst: V.tegen.naam, sub: `${UITSLAG[V.uitslag]} · ${V.wij} tegen ${V.zij} sterren · ${wanneer(V.t)}` }))] : null);
}

function vrede(O, D, actie) {
  const baas = D.clan.rol !== "lid", mag = O.strijders > 0;
  if (O.zoekt) return kaartjes(kaartje({ naam: "We zoeken een tegenstander…", tekst: `Is er over ${duurTekst(O.zoekt.klaar - D.nu)} geen clan die bij jullie past, dan vechten jullie tegen een clan van het spel zelf. Je hoeft hier niet te wachten.`, voet: baas ? actie("Stop met zoeken", () => doeClan("oorlog/stop"), { icoon: "sluit" }) : null }));
  return kaartjes(kaartje({ naam: "Een dag oorlog", inhoud: [
    uitlegregel(`Jullie vechten een dag lang tegen de ghosts van een andere clan. Een ghost is een speler zoals hij nu is: zijn uitrusting, zijn level, en hij vecht zoals die speler zelf. Iedereen mag ${AANVALLEN_PER} keer aanvallen, wanneer je wilt.`),
    uitlegregel(`Winnen geeft twee sterren, en drie als je nog de helft van je leven hebt. De clan met de meeste sterren wint: ${KAS.winst} sestertii per strijder in de kas, en een kist voor wie meevocht.`),
    uitlegregel(!mag ? "Nog niemand kan meedoen. Speel eerst een gevecht." : `${O.strijders} ${O.strijders === 1 ? "strijder kan" : "strijders kunnen"} meedoen.${baas ? "" : " De leider of een oudste begint."}`)],
    voet: baas ? actie("Zoek een oorlog", () => doeClan("oorlog/zoek"), { hoofd: true, icoon: "zwaard", uit: !mag, toets: "enter" }) : null }));
}

function strijd(N, D, opnieuw) {
  const kant = (naam, wapen, s) => ({ beeld: schild(wapen), naam, stand: `${s.sterren}`, sub: `van ${N.n * MAX_STERREN} sterren · ${procent(s.deel)}` });
  const jij = !N.ik ? "Jij vecht deze keer niet mee." : N.over ? `Jij mag nog ${N.over} keer aanvallen.` : "Jouw aanvallen zijn op.";
  const kies = (nr) => { gekozen = gekozen === nr ? null : nr; opnieuw(); };
  const lijst = {
    vijanden: () => N.vijanden.flatMap((v) => [rij(v, { aan: gekozen === v.nr, na: sterren(v.beste?.sterren ?? 0), onclick: () => kies(v.nr) }), gekozen === v.nr ? kaartjes(ghost(v, N, D.nu)) : null]),
    ploeg: () => [uitlegregel("Jullie ghosts. De sterren zijn van hen: zoveel haalden ze er al tegen."), ...N.ploeg.map((v) => rij(v, { mijn: v.nr === N.ik, sub: `level ${v.lv} · ${v.over ? `nog ${v.over} keer aanvallen` : "klaar met aanvallen"}`, na: sterren(v.beste?.sterren ?? 0, { titel: "Zoveel sterren haalden zij tegen deze ghost" }) }))],
    log: () => (N.log.length ? N.log.map((x) => lijstrij({ tekst: `${x.wie} tegen ${x.doel}`, sub: `${x.wij ? "onze aanval" : "hun aanval"} · ${procent(x.deel)} schade · ${wanneer(x.t)}`, na: sterren(x.sterren) })) : [uitlegregel("Er is nog niet gevochten.")]),
  };
  return [krachtmeting(kant(D.clan.naam, D.clan.wapen, N.wij), kant(N.tegen.naam, N.tegen.wapen, N.zij), `${N.tot > D.nu ? `Nog ${duurTekst(N.tot - D.nu)}` : "De tijd is om, het laatste gevecht loopt nog"}. ${jij}`),
    keuzes(WAT, wat, (id) => { wat = id; gekozen = null; opnieuw(); }), ...lijst[wat]()];
}
const rij = (v, o) => strijderRij(() => lookTegen(v), { tekst: `${v.nr}. ${v.naam}`, sub: `level ${v.lv}${v.stijl ? ` · ${v.stijl}` : ""}`, ...o });

// De ghost die je aantikte: hoe hij vecht, wat er al tegen hem gehaald is, en de aanval.
function ghost(v, N, nu) {
  const hoe = v.speler ? (v.stijl ? `Deze ghost vecht zoals ${v.naam} zelf: ${v.stijl}.` : `We hebben ${v.naam} nog weinig zien vechten. De ghost kiest vooral zelf.`) : `${v.naam} hoort bij het spel en is geen echte speler. ${v.naam} ${v.stijl}.`;
  const al = v.beste ? ` ${v.beste.door} haalde al ${v.beste.sterren} ${v.beste.sterren === 1 ? "ster" : "sterren"}: alleen een beter gevecht telt.` : "";
  const mag = N.over > 0 && N.tot > nu;
  return kaartje({ naam: v.naam, tekst: `${hoe}${al} Elke ster geeft jou ${GOUD_PER_STER} sestertii. Begin je, dan is je aanval gebruikt, ook als je stopt.`,
    voet: [knop("Val aan", () => ga("gevecht", kampVan(save), { modus: "oorlog", tegen: v.nr }), { hoofd: true, icoon: "zwaard", uit: !mag, titel: `Vecht tegen de ghost van ${v.naam}`, toets: "enter" })] });
}
