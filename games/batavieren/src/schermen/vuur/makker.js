// De kaart van één makker bij het vuur: hoe jullie ervoor staan, praten, een spelletje, of hij met je meeloopt, en zijn eigen
// verhaal (data/verhaallijnen.js).
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { MAKKERS } from "../../data/makkers.js";
import { PLEKKEN, STAPPEN, ARM_TELT, armTelt, makkerOp, banden, bandNaam, plekVan } from "../../data/mening.js";
import { vuurOpen, samenOpen } from "../../data/kampvuur.js";
import { antwoordOp, samenAan } from "../../data/gesprekken.js";
import { LIJNEN, gedaan } from "../../data/verhaallijnen.js";
import { volgendeVan } from "../../data/modi/makker.regels.js";
import { HULP } from "../../spel/strijd/hulp.js";
import { magArm } from "../../spel/kampspel.js";
import { menukaart, menuknoppen, knop, spraak, zwijg, chip, chips, balk, sterren, icoon, lijstrij } from "../../ui/onderdelen.js";
import { probeer } from "./probeer.js";
import { armpje } from "./armpje.js";

const DAK = STAPPEN.at(-1)[0];
const bandbalk = (n) => balk("Band", (n + 3) / (DAK + 3), `${n}`, "Groeit door je antwoorden bij het vuur, een gewonnen potje armpje drukken, zijn missies, en je keuzes in het verhaal.");
const nr = (G) => G.nr;
// iets nieuws te doen bij deze makker?
const kanPraten = (id, g, band) => vuurOpen(save, g) && band > -3 && !antwoordOp(save, id, g);
const missieKlaar = (id, G) => volgendeVan(save, id, nr(G))?.open ?? false;
// heeft hij iets te zeggen of te vragen? En is er in dit kamp iemand met zoiets?
export const wilIets = (id, G) => kanPraten(id, G.id, banden(save)[plekVan(save, id)]) || missieKlaar(id, G);
export const makkerTip = (G) => PLEKKEN.some((p) => wilIets(makkerOp(save, p), G)) || (samenOpen(save, G.id) && !!samenAan(save, G.id) && !save.band.samen[G.id]);

// waarom een potje armpje drukken (nu) wel of niet zin heeft
function armTekst(id, g) {
  if (!magArm(save, id)) return "jullie armen zijn moe: ga eerst weer op pad";
  return save.band.arm[`${g}:${id}`]?.won || armTelt(save, id) >= ARM_TELT ? "voor de lol" : "winnen is goed voor jullie band";
}
// bij: er is iets veranderd; praat: ga met hem praten
export function toonMakker(scherm, G, plek, { bij, praat }) {
  const id = makkerOp(save, plek), M = MAKKERS[id], g = G.id, H = HULP[id], L = LIJNEN[id], A = L.aandenken;
  const K = menukaart(scherm, M.naam.toUpperCase());
  const dan = (f) => () => { K.sluit(); f(); };
  const teken = () => {
    const B = banden(save)[plek], V = volgendeVan(save, id, nr(G)), mee = save.band.mee === plek, heeft = save.band.aandenken.includes(id), draagt = save.band.draagt === id;
    const zet = (soort, wie) => () => { probeer(soort, { wie }); bij(); teken(); };
    K.vul(chips(chip(bandNaam(B), B >= 3 ? "groen" : B < 0 ? "rood" : ""), sterren(gedaan(save, id), { titel: "Zijn verhaal: drie missies" })), bandbalk(B),
      lijstrij({ voor: icoon("vrienden", 2), tekst: H.naam, sub: `Als hij meeloopt, één keer per gevecht. ${H.uitleg}` }),
      V ? lijstrij({ voor: icoon("rol", 2), tekst: V.D.naam, sub: V.open ? "Hij wil je iets vragen." : nr(G) < 4 ? "Dat vraagt hij pas verderop." : `Dat vraagt hij als jullie band ${V.nodig} is.` }) : null,
      heeft ? lijstrij({ voor: icoon(A.icoon, 2), tekst: A.naam, sub: `${A.doet}. ${A.tekst}` }) : null,
      menuknoppen(
        V?.open ? knop(V.D.naam, dan(() => vraag(scherm, G, id, V)), { hoofd: true, icoon: "rol", toets: "enter" }) : null,
        vuurOpen(save, g) ? knop(antwoordOp(save, id, g) ? "Hoor het gesprek nog eens" : "Praat bij het vuur", dan(praat), { icoon: "vuur", toets: "1" }) : null,
        knop("Armpje drukken", dan(() => armpje(scherm, id, bij)), { icoon: "vuist", toets: "2", uit: !magArm(save, id), sub: armTekst(id, g) }),
        knop(mee ? "Blijf maar hier" : "Loop met me mee", zet("mee", mee ? null : id), { icoon: "voet", uit: B < 0 && !mee, sub: B < 0 ? "hij heeft geen zin" : "", toets: "3" }),
        heeft ? knop(draagt ? "Leg het aandenken weg" : "Draag het aandenken", zet("aandenken", draagt ? null : id), { icoon: A.icoon, sub: draagt ? "" : "je draagt er één tegelijk", toets: "4" }) : null));
  };
  teken();
}
// hij vraagt het zelf, en dan ga je (of niet)
function vraag(scherm, G, id, V) {
  const K = menukaart(scherm, V.D.naam.toUpperCase());
  K.vul(spraak(V.D.tekst), menuknoppen(
    knop("Ik ga mee", () => { K.sluit(); ga("ontmoeting", G.id, { modus: "makker", id: V.id }); }, { hoofd: true, icoon: "zwaard", toets: "enter" }),
    knop("Nu even niet", () => K.sluit(), { toets: "2" })));
  K.bijSluiten(zwijg);
}
