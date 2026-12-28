// "Meer": je strijder, je exportcode (verder spelen op een ander apparaat), instellingen,
// uitleg en opnieuw beginnen. Romeinse stijl: rode vaandels met gouden randen.
import { el, app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { registreerPaneel, paneel } from "../kern/panelen.js";
import { save, wolk, wis, leesCode } from "../kern/opslag.js";
import { instelling, zet, tril } from "../kern/instellingen.js";
import { portret, lookSpeler } from "../kern/podium.js";
import { GEBIEDEN, ranglijstOpen } from "../data/gebieden.js";
import { PLEKKEN } from "../data/kaart.js";
import { UITLEG } from "../data/uitleg.js";
import { NIEUWS } from "../data/nieuws.js";
import { kopbalk } from "../ui/kopbalk.js";
import { knop, linkknop, lijstrij, schakelaar, invoer, statusregel, icoon } from "../ui/onderdelen.js";
import { SNELTOETSEN } from "../kern/toetsen.js";
import { opnieuw } from "../kern/les.js";
import { isApp } from "../kern/app.js";

// Als los scherm (vanaf titel en kamp) of als venster over het spel heen (vanuit het menu ☰).
// naar: "toetsen" = meteen bij de sneltoetsen (de toets ?)
registreer("meer", (terug = "titel", naar = null) => { vulMet(app(), maakMeer({ terug: () => ga(save?.ch || terug === "titel" ? terug : "titel"), naar })); });
registreerPaneel("meer", ({ sluit }, naar = null) => maakMeer({ terug: sluit, venster: true, naar }));

// Het overzicht van de sneltoetsen (kern/toetsen.js). Op een computer staat het open; op een
// telefoon of tablet klapt het open (met een toetsenbord werken ze daar ook).
function toetsenBlok(open) {
  const lijst = el("div", { className: `toetsenlijst${open ? "" : " verborgen"}` }, ...SNELTOETSEN.map(([groep, rijen]) =>
    el("div", { className: "toetsgroep" }, el("b", { textContent: groep }),
      ...rijen.map(([t, wat]) => el("div", { className: "toetsrij" }, el("span", { className: "toetsen" }, ...t.split(" ").map((k) => el("kbd", { textContent: k }))), el("span", { textContent: wat }))))));
  return el("section", { className: "romeins sneltoetsen" }, el("h2", { textContent: "SNELTOETSEN" }),
    el("p", { className: "toetsuitleg", textContent: isApp
      ? "Met een toetsenbord kan alles in het spel ook met toetsen."
      : "Alles in het spel kan met het toetsenbord. Het kleine teken in de hoek van een knop is zijn toets. Druk overal op ? om dit overzicht te openen." }),
    open ? null : lijstrij({ voor: icoon("rol", 2), tekst: "Alle sneltoetsen", sub: "Lopen, vechten, winkelen, kaart …", na: "›", klas: "meerrij", onclick: () => lijst.classList.toggle("verborgen") }),
    lijst);
}

function maakMeer({ terug, venster = false, naar = null }) {
  const pagina = el("div", { className: "meer" });
  const kop = el("div", { className: "meerkop" },
    knop("Terug", terug, { icoon: "terug", klas: "terugknop", toets: "backspace" }),
    el("div", { className: "vaandelkop", textContent: "MEER" }));
  pagina.append(...[venster ? null : kopbalk({ terug, titel: "MEER" }), kop].filter(Boolean));
  const blok = (titel, ...k) => el("section", { className: "romeins" }, titel ? el("h2", { textContent: titel }) : null, ...k);
  const rij = (ic, tekst, sub, actie) => lijstrij({ voor: icoon(ic, 2), tekst, sub, na: "›", onclick: actie, klas: "meerrij" });

  // ---- je strijder
  if (save?.ch) {
    const gezicht = el("canvas", { className: "portret" });
    portret(gezicht, lookSpeler(), 20);
    const gebieden = GEBIEDEN.filter((g) => !g.later && g.open(save)).map((g) => PLEKKEN[g.id].naam).join(", ");
    pagina.append(blok(null, el("div", { className: "strijder" },
      el("div", { className: "medaillon" }, gezicht),
      el("div", {}, el("b", { textContent: save.ch.naam }),
        el("div", {}, el("span", { className: "goud" }, save.goud), ` sestertii · ${save.winst} gewonnen · ${save.verlies} verloren`),
        el("small", { textContent: `Gebieden: ${gebieden}` }))),
      venster ? null : rij("gezicht", "Uiterlijk aanpassen", "Naam, lichaam, gezicht, haar en baard", () => ga("maker"))));
  }

  // ---- sneltoetsen: op een computer meteen in beeld
  const toetsen = toetsenBlok(!isApp || naar === "toetsen");
  pagina.append(toetsen);
  if (naar === "toetsen") requestAnimationFrame(() => toetsen.scrollIntoView({ block: "start" }));

  // ---- exportcode
  const codeVak = el("div", { className: "code" }), status = statusregel(), meld = status.meld;
  const toonCode = () => {
    const c = wolk.code();
    if (c) vulMet(codeVak, el("code", { textContent: c }), knop("Kopiëren", async () => { try { await navigator.clipboard.writeText(c); meld("Gekopieerd! Bewaar hem goed."); } catch { meld("Selecteer de code en kopieer hem zelf."); } }, { hoofd: true, icoon: "kopie", toets: "c" }));
    else if (save?.ch) vulMet(codeVak, knop("Maak mijn code", async (e) => { const b = e.currentTarget; b.disabled = true; try { await wolk.maakCode(); toonCode(); meld("Je voortgang wordt nu ook online bewaard."); } catch { b.disabled = false; meld("Geen verbinding. Probeer het later nog eens.", true); } }, { hoofd: true }));
    else vulMet(codeVak, el("p", { textContent: "Begin eerst een verhaal; daarna krijg je hier je code." }));
  };
  toonCode();
  const veld = invoer("Plak hier je code");
  const invoeren = el("div", { className: "invoeren verborgen" }, veld, knop("Laden", async (e) => {
    const b = e.currentTarget;
    if (!leesCode(veld.value)) return meld("Dat is geen geldige code.", true);
    if (save?.ch && !confirm(`Je huidige strijder (${save.ch.naam}) wordt vervangen. Doorgaan?`)) return;
    b.disabled = true;
    try { const s = await wolk.importeer(veld.value); meld(`Welkom terug, ${s.ch.naam}!`); setTimeout(() => ga("kamp"), 700); }
    catch (err) { b.disabled = false; meld(err.message, true); }
  }, { hoofd: true }));
  pagina.append(blok("EXPORTCODE",
    el("p", { textContent: "Je voortgang staat op dit apparaat en online. Met deze code speel je verder op een ander apparaat." }),
    codeVak,
    linkknop("Code van een ander apparaat invoeren", () => { invoeren.classList.toggle("verborgen"); veld.focus(); }),
    invoeren, status.el));

  // ---- instellingen
  const schakel = (k, ic, tekst, sub) => lijstrij({ voor: icoon(ic, 2), tekst, sub, klas: "meerrij",
    na: schakelaar(() => instelling(k), (v) => { zet(k, v); if (k === "trillen") tril(40); if (k === "ranglijst") wolk.later(); if (k === "tips" && v) opnieuw(); }) });
  pagina.append(blok("INSTELLINGEN",
    schakel("geluid", "geluid", "Geluid", "Klappen, publiek en sfeer"),
    schakel("stemmen", "roep", "Stemmen", "De verteller en de personages"),
    schakel("ondertitels", "boek", "Tekst bij stemmen", "Lees mee met wat er gezegd wordt"),
    schakel("trillen", "tril", "Trillen", "Als je geraakt wordt (telefoon)"),
    schakel("mooi", "vuur", "Filmeffecten", "Gloed, kleur per gebied, spiegelend water en wapperende mantels. Uit is rustiger en zuiniger"),
    schakel("tips", "rol", "Tips", "Uitleg als je iets voor het eerst doet. Weer aan: alles komt nog eens langs"),
    ranglijstOpen(save) ? schakel("ranglijst", "lauwer", "Op de ranglijst", "Anderen zien je naam, je strijder en je overwinningen") : null));

  // ---- uitleg en opnieuw beginnen
  const uitleg = el("div", { className: "uitleg verborgen" }, UITLEG.map(([t, u]) => el("p", {}, el("b", {}, t), u)));
  pagina.append(blok("SPEL",
    rij("ster", "Wat is er nieuw", `${NIEUWS[0].titel} · ${NIEUWS[0].datum}`, () => paneel("nieuws")),
    rij("rol", "Uitleg", "Hoe werkt een gevecht?", () => uitleg.classList.toggle("verborgen")), uitleg,
    save?.ch ? rij("vuur", "Opnieuw beginnen", "Nieuwe strijder op dit apparaat", () => {
      if (!confirm("Weet je het zeker? Je strijder op dit apparaat verdwijnt. Heb je je exportcode bewaard, dan kun je hem later nog terughalen.")) return;
      wis(); ga("titel");
    }) : null));

  return pagina;
}
