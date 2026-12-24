// De bladen van het logboek (schermen/logboek.js). D: { P (het paneel), H (hoofdstukken), M (bekenden), blad, id, open(stap), blader(n), toon(mens) }
import { save } from "../../kern/opslag.js";
import { lookTegen } from "../../kern/podium.js";
import { metHem } from "../../data/logboek.js";
import { PERSONEN } from "../../data/logboek/mensen.js";
import { MAKKERS } from "../../data/makkers.js";
import { plekVan, bandMet, bandNaam } from "../../data/mening.js";
import { bladzijden, chip, chips, hint, icoon, kopje, linkknop, lijstrij, tekstwolk, uitlegregel, wolken } from "../../ui/onderdelen.js";
import { strijderRij } from "../spelers/rij.js";
import { leesVoor } from "./voorlezen.js";

const PER = 8, SOORT = { aankomst: ["voet", "Hoe je er kwam"], gevecht: ["zwaard", "Een gevecht"], missie: ["rol", "Een missie"], vuur: ["vuur", "Een gesprek bij het vuur"], weg: ["kaart", "Iemand onderweg"] };
const naamVan = (id) => (MAKKERS[id] ?? PERSONEN[id]).naam;
const kaal = (tekst) => tekst.replace(/^"(.*)"$/, "$1");
const sprekerVan = (r) => (r.jij ? "Jij" : r.naam ?? (r.wie ? naamVan(r.wie) : null));
// een gesprek; praat dezelfde door, dan staat zijn naam er maar één keer. De verteller is een gewone regel.
const gesprek = (regels) => regels.map((r, i) => { const van = sprekerVan(r); return van ? tekstwolk({ tekst: kaal(r.tekst), van: i && sprekerVan(regels[i - 1]) === van ? null : van, mijn: !!r.jij }) : hint(r.tekst); });
const leeg = (P) => P.vul(uitlegregel("Nog niets. Ga op pad: wie je tegenkomt en wat er gezegd wordt, komt vanzelf hier te staan."));

export function mensenlijst({ P, M, blad, open, blader, toon }) {
  toon(null); P.kop("WIE JE TEGENKWAM");
  if (!M.length) return leeg(P);
  const { deel, balk } = bladzijden(M, PER, blad, blader);
  P.vul(balk, deel.map((m) => strijderRij(() => lookTegen(m.mens), { tekst: m.naam, sub: m.titel, na: "›", onclick: () => open({ soort: "mens", id: m.id }) })));
}

export function mensblad({ P, M, id, open, toon }) {
  const m = M.find((x) => x.id === id), makker = MAKKERS[id] && plekVan(save, id) && m.stukken.some((s) => s.waar === "Castellum" || s.met === id);
  toon(m.mens); P.kop(m.naam.toUpperCase());
  P.vul(m.titel ? uitlegregel(m.titel) : null, chips(chip(`Ontmoet: ${m.eerst}`), makker ? chip(bandNaam(bandMet(save, id)), "goud") : null),
    m.stukken.flatMap((s) => {
      const zei = metHem(s, id);
      return [kopje(`${s.waar} · ${s.titel}`), zei.length ? wolken(...gesprek(zei)) : uitlegregel(s.regels.find((r) => r.tekst.includes(m.naam))?.tekst ?? "Er werd niets gezegd."),
        linkknop("Lees het hele stuk", () => open({ soort: "stuk", id: s.id }))];
    }));
}

// tegen wie, met wie, of wat voor stuk het is
export function verhaallijst({ P, H, blad, open, blader, toon }) {
  toon(null);
  if (!H.length) { P.kop("HET VERHAAL"); return leeg(P); }
  const { deel: [h], balk } = bladzijden(H, 1, blad, blader);
  P.kop(h.naam.toUpperCase());
  P.vul(balk, h.stukken.map((s) => {
    const o = { tekst: s.titel, sub: s.gewonnen ? "Een gevecht, gewonnen" : SOORT[s.soort][1], na: "›", onclick: () => open({ soort: "stuk", id: s.id }) }, wie = s.tegen?.T ?? PERSONEN[s.met ?? s.gezicht];
    return wie ? strijderRij(() => lookTegen(s.met ? MAKKERS[s.met] : wie), o) : lijstrij({ voor: icoon(SOORT[s.soort][0], 2), ...o });
  }));
}

export function stukblad({ P, H, id, toon }) {
  const h = H.find((x) => x.stukken.some((s) => s.id === id)), s = h.stukken.find((x) => x.id === id);
  const spreker = s.regels.find((r) => r.wie)?.wie;
  toon(s.tegen?.T ?? MAKKERS[s.met] ?? PERSONEN[s.gezicht ?? spreker] ?? null);
  P.kop(s.titel.toUpperCase());
  const regels = gesprek(s.regels), lees = leesVoor(s.regels, regels);
  P.vul(uitlegregel(`${h.naam} · ${s.gewonnen ? "een gevecht, gewonnen" : SOORT[s.soort][1].toLowerCase()}`), lees, wolken(...regels));
}
