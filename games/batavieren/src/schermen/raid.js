// De lobby van een raid: wie er meedoen, de code om door te geven, en (voor wie hem maakte) de
// knop om te beginnen. ga("raid", lobby, gebiedId). Zodra de host begint, gaat iedereen tegelijk
// het gevecht in (schermen/gevecht.js, met de verbinding als bron van alle zetten).
import { el, app } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { mijnPid } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler } from "../kern/podium.js";
import { verbind } from "../kern/raid.js";
import { TAFELS as RAIDS } from "../data/raids.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, chip, lijstrij } from "../ui/onderdelen.js";

registreer("raid", async (lobby, gebiedId) => {
  const actief = hier();
  const { wrap, scherm, stage, ui } = podium("/bg/arena1.webp");
  const kop = titelbord("RAID", `code ${lobby}`);
  let gestart = false;
  const terug = () => { v.weg(); ga("kamp", gebiedId); };
  zet(ui.links, terugKnop(terug, "Raid verlaten"), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "WACHTEN OP BATAVIEREN…" });
  P.vul(el("p", { className: "itekst", textContent: "Verbinden…" }));
  const f = figuur(stage, lookSpeler(), 470, -20);
  startLoop(() => [f]);
  app().replaceChildren(wrap);
  const ik = await mijnPid();

  // een tweegevecht: wachten tot de ander de uitdaging aanneemt (dan begint het vanzelf)
  const wachtTot = Date.now() + 120_000;
  let klok = null;
  bijVertrek(() => clearInterval(klok));
  function toonDuel(T) {
    kop.replaceChildren(el("b", { textContent: "TWEEGEVECHT" }), el("small", { textContent: "wachten op je tegenstander" }));
    P.kop("TWEEGEVECHT");
    const wacht = el("p", { className: "itekst" });
    const bij = () => {
      const s = Math.max(0, Math.round((wachtTot - Date.now()) / 1000));
      wacht.textContent = s ? `Wachten tot je tegenstander de uitdaging aanneemt… (${s} s)` : "Geen antwoord. Misschien een andere keer!";
    };
    bij(); clearInterval(klok); klok = setInterval(bij, 1000);
    P.vul(el("div", { className: "missies" },
      el("div", { className: "missie" }, el("div", { className: "inaam", textContent: "Uitdaging verstuurd" }), wacht),
      ...T.spelers.map((s) => lijstrij({ tekst: s.naam, sub: s.pid === T.host ? "daagde uit" : "neemt aan", na: s.pid === ik ? chip("jij", "goud") : null })),
      el("div", { className: "mvoet" }, knop("Annuleren", terug, { icoon: "terug", toets: "backspace" }))));
  }

  function toon(T) {
    if (T.duel) return toonDuel(T);
    const R = RAIDS[T.raid];
    const host = T.host === ik, genoeg = T.spelers.length >= R.min;
    P.kop(`${R.naam.toUpperCase()} · ${T.spelers.length}/${R.max}`);
    P.vul(el("div", { className: "missies" },
      el("div", { className: "missie" },
        el("div", { className: "inaam", textContent: "Geef deze code door" }),
        el("div", { className: "lobbycode", textContent: lobby }),
        el("p", { className: "itekst", textContent: "Andere spelers kiezen op het missiebord \"Meedoen\" en typen deze code." }),
        el("div", { className: "mvoet" }, knop("Kopieer", () => navigator.clipboard?.writeText(lobby), { icoon: "rol", toets: "c" }))),
      ...T.spelers.map((s) => lijstrij({ tekst: s.naam, sub: s.pid === T.host ? "maakte de raid" : "doet mee", na: s.pid === ik ? chip("jij", "goud") : null })),
      el("div", { className: "mvoet" },
        host ? knop(genoeg ? "Begin de raid" : `Nog ${R.min - T.spelers.length} nodig`, () => v.start(), { hoofd: true, icoon: "zwaard", uit: !genoeg, toets: "enter" })
          : el("p", { className: "itekst", textContent: "Wachten tot de maker begint…" }))));
  }

  const v = verbind(lobby, {
    bij(m) {
      if (!actief()) return;
      if (m.type === "lobby") toon(m.tafel);
      if (m.type === "start") {
        gestart = true; clearInterval(klok);
        // het gevecht neemt de verbinding over (en de berichten)
        ga("gevecht", RAIDS[m.tafel.raid].gebied, { modus: "raid", id: m.tafel.raid }, { opzet: m.opzet, bron: m.bron, ik: m.ik, verbinding: v });
      }
      if (m.type === "fout") {
        clearInterval(klok);
        P.vul(el("div", { className: "missies" }, el("p", { className: "itekst", textContent: m.tekst }),
          el("div", { className: "mvoet" }, knop("Terug naar het kamp", terug, { hoofd: true, toets: "enter h" }))));
      }
    },
  });
  bijVertrek(() => { if (!gestart) v.weg(); });
});
