// De lobby van een raid: wie er meedoen, de code om door te geven, en (voor wie hem maakte) de
// knop om te beginnen. Vrienden vraag je mee met raid/meevragen.js. ga("raid", lobby, gebiedId). Bij samen overleven kom je
// hier tussen twee golven terug, met de verbinding die je al had (raid/tussen.js). Zodra de host begint, gaat iedereen tegelijk
// het gevecht in (schermen/gevecht.js, met de verbinding als bron van alle zetten).
import { deelcode } from "../ui/onderdelen.js";
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { mijnPid } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler } from "../kern/podium.js";
import { verbind, nieuwGevecht } from "../kern/raid.js";
import { toonTussen } from "./raid/tussen.js";
import { meevragen } from "./raid/meevragen.js";
import { TAFELS as RAIDS } from "../data/raids.js";
import { samenOp, metLevel } from "./raid/niveau.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, chip, lijstrij, kaartje, kaartjes, kaartvoet, uitlegregel } from "../ui/onderdelen.js";

registreer("raid", async (lobby, gebiedId, verbinding = null) => {
  const actief = hier();
  const { wrap, scherm, stage, ui } = podium("/bg/arena1.webp");
  let v = verbinding;
  const kop = titelbord("RAID", `code ${lobby}`);
  let gestart = false;
  const terug = () => { v.weg(); ga("kamp", gebiedId); };
  zet(ui.links, terugKnop(terug, "Raid verlaten"), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "WACHTEN OP BATAVIEREN…" });
  P.vul(uitlegregel("Verbinden…"));
  const f = figuur(stage, lookSpeler(), 470, -20);
  startLoop(() => [f]);
  vulMet(app(), wrap);
  const ik = await mijnPid();

  // een tweegevecht: wachten tot de ander de uitdaging aanneemt (dan begint het vanzelf)
  const wachtTot = Date.now() + 120_000;
  let klok = null;
  bijVertrek(() => clearInterval(klok));
  function toonDuel(T) {
    kop.bij("TWEEGEVECHT", "wachten op je tegenstander");
    P.kop("TWEEGEVECHT");
    const wacht = uitlegregel("");
    const bij = () => {
      const s = Math.max(0, Math.round((wachtTot - Date.now()) / 1000));
      wacht.textContent = s ? `Wachten tot je tegenstander de uitdaging aanneemt… (${s} s)` : "Geen antwoord. Misschien een andere keer!";
    };
    bij(); clearInterval(klok); klok = setInterval(bij, 1000);
    P.vul(kaartjes(
      kaartje({ naam: "Uitdaging verstuurd", inhoud: wacht }),
      ...T.spelers.map((s) => lijstrij({ tekst: s.naam, sub: metLevel(s, s.pid === T.host ? "daagde uit" : "neemt aan"), na: s.pid === ik ? chip("jij", "goud") : null })),
      kaartvoet( knop("Annuleren", terug, { icoon: "terug", toets: "backspace" }))));
  }

  let mee = null;                       // vrienden meevragen (alleen bij een raid)
  bijVertrek(() => mee?.stop());
  function toon(T) {
    if (T.duel) return toonDuel(T);
    kop.bij(T.golf == null && !RAIDS[T.raid].golven ? "RAID" : "SAMEN OVERLEVEN", T.fase === "tussen" ? `golf ${T.golf} gehaald` : `code ${lobby}`);
    if (T.fase === "tussen") return toonTussen({ P, T, v, ik, terug, klokje: (k) => { clearInterval(klok); klok = k; } });
    mee ??= meevragen(lobby);
    const R = RAIDS[T.raid];
    const host = T.host === ik, genoeg = T.spelers.length >= R.min;
    P.kop(`${R.naam.toUpperCase()} · ${T.spelers.length}/${R.max}`);
    P.vul(kaartjes(
      kaartje({ naam: "Geef deze code door", inhoud: deelcode(lobby),
        tekst: `Je vrienden kiezen Raids in het kamp${R.golven ? "" : ", of deze plek op de kaart,"} en typen de code bij Meedoen.`,
        voet: [knop("Kopieer", () => navigator.clipboard?.writeText(lobby), { icoon: "rol", toets: "c" })] }),
      ...T.spelers.map((s) => lijstrij({ tekst: s.naam, sub: metLevel(s, s.pid === T.host ? R.golven ? "verzamelde de groep" : "maakte de raid" : "doet mee"), na: s.pid === ik ? chip("jij", "goud") : null })),
      samenOp(T.spelers),
      T.spelers.length < R.max ? mee.kaart(T) : null,
      kaartvoet(
        host ? knop(genoeg ? RAIDS[T.raid].golven ? "Begin met golf 1" : "Begin de raid" : `Nog ${R.min - T.spelers.length} nodig`, () => v.start(), { hoofd: true, icoon: "zwaard", uit: !genoeg, toets: "enter" })
          : uitlegregel("Wachten tot de maker begint…"))));
  }

  const bij = (m) => {
    if (!actief()) return;
    if (m.type === "lobby") toon(m.tafel);
    if (m.type === "start") {
      if (m.tafel.golf && m.tafel.golf <= v.golf) return;       // na even geen verbinding: die golf heb je al gespeeld
      gestart = true; clearInterval(klok); nieuwGevecht(v);
    }
    if (m.type === "fout") {
      clearInterval(klok);
      P.vul(kaartjes( uitlegregel(m.tekst),
        kaartvoet( knop("Terug naar het kamp", terug, { hoofd: true, toets: "enter h" }))));
    }
  };
  if (v) { v.bij = bij; if (nieuwGevecht(v)) gestart = true; else if (v.tafel) toon(v.tafel); }
  else v = verbind(lobby, { bij });
  bijVertrek(() => { if (!gestart) v.weg(); });
});
