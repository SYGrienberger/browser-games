// Een raidbaas op de kaart: je staat voor hem, maar alleen begin je er niet aan. Je ziet wie hij is, wat hij laat
// vallen, en verzamelt je vrienden (dan ga je naar de lobby: schermen/raid.js). Ook het kamp gebruikt de buitkaart.
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { maakRaid } from "../../kern/raid.js";
import { RAIDS, TAFELS } from "../../data/raids.js";
import { ITEM } from "../../data/items.js";
import { ZELDZAAM } from "../../spel/inventaris.js";
import { MODS } from "../../spel/mods.js";
import { legendeVan, raidZeges, ZEKER } from "../../data/modi/raid.regels.js";
import { weekbaas, weekbaasGehad } from "../../spel/prikbord.js";
import { GELIJK } from "./niveau.js";
import { beloningVan } from "../../data/beloningen.js";
import { knop, chip, chips, kaartje, kaartjes, uitlegregel, invoer, itemplaatje, detail, detailtekst, balk } from "../../ui/onderdelen.js";

const modTekst = (m) => MODS[m.id].tekst(m);
// Wat de baas laat vallen, en hoe ver je bent: de ZEKER-ste overwinning geeft hem altijd.
export function legendeRij(id) {
  const L = legendeVan(id), it = ITEM[L.basis], n = raidZeges(save, id), heb = save.inventaris.some((x) => x.basis === L.basis);
  return [
    detail({ naam: it.naam, kleur: ZELDZAAM.legendarisch.kleur, sub: heb ? "Legendarisch · die heb je al" : `Legendarisch · 1 op ${Math.round(1 / L.kans)} uit de kist`, beeld: itemplaatje(it.slot, it.look, { maat: "groot", snel: 1.6 }) }, detailtekst(`${L.mods.map(modTekst).join(" · ")}.`)),
    n < ZEKER ? balk("Zeker", n / ZEKER, `${n}/${ZEKER}`, `Versla hem ${ZEKER} keer en je krijgt hem altijd`) : null,
  ];
}
// meedoen aan een raid van iemand anders: de code van 5 tekens
export function meedoen(gebied) {
  const code = invoer("CODE", "codeinvoer", { maxLength: 5 });
  const ga_ = () => { const c = code.value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(c)) ga("raid", c, gebied); else code.focus(); };
  code.onkeydown = (e) => { if (e.key === "Enter") ga_(); };
  return kaartje({ naam: "Meedoen aan een raid", tekst: "Heeft iemand je een code gegeven? Typ hem hier.", voet: [code, knop("Doe mee", ga_, { icoon: "vrienden" })] });
}
// fout(tekst): zeg het in beeld
export async function verzamel(id, fout, gebied = null) {
  try { ga("raid", await maakRaid(id), gebied ?? TAFELS[id].gebied); } catch (e) { fout(`Dat lukte niet: ${e.message}`); }
}
// Vult het paneel van de ontmoeting; extra: wat eronder komt (de getallen van de baas).
export function vulOproep(P, id, extra, bericht = null) {
  const R = RAIDS[id];
  P.vul(bericht ? uitlegregel(bericht) : null, chips(chip(`${R.min} tot ${R.max} spelers`, "rood"), ...beloningVan(save, R.gebied, { modus: "raid", id }).map((b) => chip(b, "goud")), weekbaas(Date.now()) === id && !weekbaasGehad(save, Date.now()) ? chip("Baas van de week: twee kisten", "groen") : null),
    uitlegregel(R.tekst), kaartjes(kaartje({ naam: "Dit laat hij vallen", inhoud: legendeRij(id) })),
    uitlegregel(`${GELIJK} Je begint met al je leven, en verliezen kost je niets.`), extra, kaartjes(meedoen(R.gebied)));
}
