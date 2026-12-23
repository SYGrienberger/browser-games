// Je makkers in het kamp: hoe jullie ervoor staan, praten bij het vuur, een spelletje, wie er met je meeloopt, en zijn eigen
// verhaal (data/verhaallijnen.js). Het paneel laat de drie zien; per makker open je een kaart met wat je samen kunt doen.
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { MAKKERS } from "../../data/makkers.js";
import { PLEKKEN, STAPPEN, makkerOp, banden, bandNaam } from "../../data/mening.js";
import { vuurOpen, samenOpen, VANAF } from "../../data/kampvuur.js";
import { antwoordOp, samenAan } from "../../data/gesprekken.js";
import { LIJNEN, gedaan } from "../../data/verhaallijnen.js";
import { volgendeVan } from "../../data/modi/makker.regels.js";
import { HULP } from "../../spel/strijd/hulp.js";
import { magDobbelen } from "../../spel/kampspel.js";
import { menukaart, menuknoppen, knop, uitlegregel, kaartje, kaartjes, chip, chips, balk, sterren, icoon, lijstrij } from "../../ui/onderdelen.js";
import { praatMet, luisterSamen, probeer } from "./vuur.js";
import { armpje } from "./armpje.js";
import * as S from "../../kern/geluid.js";
import { dobbel } from "./dobbel.js";

const DAK = STAPPEN.at(-1)[0];
const bandbalk = (n) => balk("Band", (n + 3) / (DAK + 3), `${n}`, "Groeit door je antwoorden bij het vuur, een gewonnen potje armpje drukken, zijn missies, en je keuzes in het verhaal.");
const nr = (G) => G.nr;
// iets nieuws te doen bij deze makker?
const kanPraten = (id, g, band) => vuurOpen(save, g) && band > -3 && !antwoordOp(save, id, g);
const missieKlaar = (id, G) => volgendeVan(save, id, nr(G))?.open ?? false;
export const makkerTip = (G) => PLEKKEN.some((p) => { const id = makkerOp(save, p); return kanPraten(id, G.id, banden(save)[p]) || missieKlaar(id, G); }) || (samenOpen(save, G.id) && !!samenAan(save, G.id) && !save.band.samen[G.id]);

export function makkers(P, G, scherm, klaar) {
  const B = banden(save), g = G.id, T = samenOpen(save, g) ? samenAan(save, g) : null, al = save.band.samen[g];
  P.kop("JE MAKKERS");
  P.vul(kaartjes(
    ...PLEKKEN.map((plek, i) => {
      const id = makkerOp(save, plek), M = MAKKERS[id], mee = save.band.mee === plek, V = volgendeVan(save, id, nr(G));
      return kaartje({ naam: M.naam, inhoud: [chips(chip(bandNaam(B[plek]), B[plek] >= 3 ? "groen" : B[plek] < 0 ? "rood" : ""), mee ? chip("loopt mee", "goud") : null, sterren(gedaan(save, id), { titel: "Zijn verhaal: drie missies" })), bandbalk(B[plek])],
        voet: [kanPraten(id, g, B[plek]) ? chip("wil praten", "goud") : null, V?.open ? chip("vraagt iets", "goud") : null,
          knop("Naar hem toe", () => toonMakker(scherm, G, plek, klaar), { hoofd: kanPraten(id, g, B[plek]) || !!V?.open, toets: String(i + 1) })] });
    }),
    T ? kaartje({ naam: T.titel, tekst: al ? "Dat hebben jullie gehad." : `${MAKKERS[T.wie[0]].naam} en ${MAKKERS[T.wie[1]].naam} praten bij het vuur. Zo te horen zijn ze het niet eens.`, voet: [knop(al ? "Hoor het nog eens" : "Ga erbij zitten", () => luisterSamen(scherm, g, klaar), { icoon: "vuur", hoofd: !al, toets: "4" })] }) : null,
    kaartje({ naam: "Dobbelen", tekst: save.band.dobbel ? "Er ligt nog een potje op je te wachten." : magDobbelen(save) ? "Eén potje, om geld. Wie durft het langst door te gooien?" : "Voor vandaag is het mooi geweest. Ga eerst op pad.", voet: [
      knop(save.band.dobbel ? "Speel verder" : "Ga aan tafel", () => dobbel(scherm, klaar), { icoon: "dobbel", uit: !save.band.dobbel && !magDobbelen(save), toets: "5" })] })),
    vuurOpen(save, g) ? null : uitlegregel(`Na ${VANAF} gevechten in dit gebied is er een avond bij het vuur.`));
}

function toonMakker(scherm, G, plek, klaar) {
  const id = makkerOp(save, plek), M = MAKKERS[id], g = G.id, H = HULP[id], L = LIJNEN[id], A = L.aandenken;
  const K = menukaart(scherm, M.naam.toUpperCase());
  const dan = (f) => () => { K.sluit(); f(); };
  const teken = () => {
    const B = banden(save)[plek], V = volgendeVan(save, id, nr(G)), mee = save.band.mee === plek, heeft = save.band.aandenken.includes(id), draagt = save.band.draagt === id;
    const zet = (soort, wie) => () => { probeer(soort, { wie }); klaar(); teken(); };
    K.vul(chips(chip(bandNaam(B), B >= 3 ? "groen" : B < 0 ? "rood" : ""), sterren(gedaan(save, id), { titel: "Zijn verhaal: drie missies" })), bandbalk(B),
      lijstrij({ voor: icoon("vrienden", 2), tekst: H.naam, sub: `Als hij meeloopt, één keer per gevecht. ${H.uitleg}` }),
      V ? lijstrij({ voor: icoon("rol", 2), tekst: V.D.naam, sub: V.open ? "Hij wil je iets vragen." : nr(G) < 4 ? "Dat vraagt hij pas verderop." : `Dat vraagt hij als jullie band ${V.nodig} is.` }) : null,
      heeft ? lijstrij({ voor: icoon(A.icoon, 2), tekst: A.naam, sub: `${A.doet}. ${A.tekst}` }) : null,
      menuknoppen(
        V?.open ? knop(V.D.naam, dan(() => vraag(scherm, G, id, V)), { hoofd: true, icoon: "rol", toets: "enter" }) : null,
        vuurOpen(save, g) ? knop(antwoordOp(save, id, g) ? "Hoor het gesprek nog eens" : "Praat bij het vuur", dan(() => praatMet(scherm, g, id, klaar)), { icoon: "vuur", toets: "1" }) : null,
        knop("Armpje drukken", dan(() => armpje(scherm, id, klaar)), { icoon: "vuist", toets: "2", sub: save.band.arm[`${g}:${id}`]?.won ? "gewonnen in dit kamp" : "winnen is goed voor jullie band" }),
        knop(mee ? "Blijf maar hier" : "Loop met me mee", zet("mee", mee ? null : id), { icoon: "voet", uit: B < 0 && !mee, sub: B < 0 ? "hij heeft geen zin" : "", toets: "3" }),
        heeft ? knop(draagt ? "Leg het aandenken weg" : "Draag het aandenken", zet("aandenken", draagt ? null : id), { icoon: A.icoon, sub: draagt ? "" : "je draagt er één tegelijk", toets: "4" }) : null));
  };
  teken();
}
// hij vraagt het zelf, en dan ga je (of niet)
function vraag(scherm, G, id, V) {
  const K = menukaart(scherm, V.D.naam.toUpperCase());
  K.vul(uitlegregel(V.D.tekst), menuknoppen(
    knop("Ik ga mee", () => { K.sluit(); ga("ontmoeting", G.id, { modus: "makker", id: V.id }); }, { hoofd: true, icoon: "zwaard", toets: "enter" }),
    knop("Nu even niet", () => K.sluit(), { toets: "2" })));
  K.bijSluiten(() => S.stil()); S.zeg(V.D.tekst);
}
