// Je vrienden: wie er online is, en samen vechten (uitdagen; meevragen voor een raid kan in de lobby). Links de
// lijst of het toevoegen, rechts op het podium de gekozen vriend. ga("vrienden", terug, deel) — deel: zie DELEN.
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { daagUit } from "../kern/oproepen.js";
import { haalVrienden, antwoord, vriendWeg } from "../kern/vrienden.js";
import { ranglijstOpen } from "../data/gebieden.js";
import { podium } from "../kern/podium.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, rail, kaartje, kaartjes, kopje, uitlegregel, detailtekst, lijstrij } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { spelerRij } from "./spelers/rij.js";
import { spelerBord } from "./spelers/bord.js";
import { blokkeer } from "../kern/berichten.js";
import { berichten } from "./vrienden/berichten.js";
import { meldingen } from "./vrienden/meldingen.js";
import { toevoegen } from "./vrienden/toevoegen.js";

const VERS = 10_000;                              // zo vaak kijken we wie er online is
// De delen op de rail. Een nieuw deel (clan) = hier een regel en een functie in TEKEN.
const DELEN = [
  { id: "lijst", kort: "Vrienden", naam: "Je vrienden", icoon: "vrienden" },
  { id: "berichten", kort: "Berichten", naam: "Berichten", icoon: "brief" },
  { id: "toevoegen", kort: "Erbij", naam: "Een vriend toevoegen", icoon: "gezicht" },
  { id: "meldingen", kort: "Meldingen", naam: "Meldingen", icoon: "roep", beheer: true },
];

registreer("vrienden", (terug = "kamp", begin = "lijst") => {
  const { wrap, stage, scherm, ui } = podium("/bg/arena1.webp");
  S.sfeer("arena");
  const nogHier = hier(), bord = spelerBord(stage, ui.onder), kop = titelbord("VRIENDEN", "even kijken wie er is…");
  let deel = DELEN.some((d) => d.id === begin) ? begin : "lijst", D = null, gekozen = null, zeker = null;
  zet(ui.links, terugKnop(() => ga(terug)), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "JE VRIENDEN" });
  vulMet(app(), wrap);

  const TEKEN = { lijst, berichten: () => berichten(P, D), meldingen: () => meldingen(P, () => deel === "meldingen"), toevoegen: () => toevoegen(P, D, { nieuw: laad }) };
  const naar = (id) => { deel = id; toonGekozen(D?.vrienden.find((s) => s.pid === gekozen) ?? null); teken(); };
  function teken() {
    zet(ui.rail, rail(DELEN.filter((d) => !d.beheer || D?.beheer), deel, naar));
    P.kop(DELEN.find((d) => d.id === deel).naam.toUpperCase());
    if (D) TEKEN[deel]();
  }

  function lijst() {
    P.vul(
      D.verzoeken.length ? kaartjes(...D.verzoeken.map((v) => kaartje({ naam: v.naam, tekst: `Level ${v.lv}. Wil vrienden met je worden.`, voet: [
        knop("Ja", () => reageer(v, true), { hoofd: true, titel: `${v.naam} als vriend` }), knop("Nee", () => reageer(v, false), { titel: `Niet met ${v.naam}` })] }))) : null,
      ...D.vrienden.map((s) => spelerRij(s, { nu: D.nu, aan: s.pid === gekozen, sub: `level ${s.lv} · ${s.winst} verslagen`, onclick: () => kies(s) })),
      D.vrienden.length ? null : kaartjes(kaartje({ naam: "Nog geen vrienden", tekst: "Geef je vriendcode aan iemand die je kent, of vraag iemand van de ranglijst.",
        voet: [knop("Vriend toevoegen", () => naar("toevoegen"), { hoofd: !D.verzoeken.length, icoon: "vrienden", toets: "enter" })] })),
      D.gevraagd.length ? [kopje("Wacht op antwoord"), uitlegregel(D.gevraagd.map((s) => s.naam).join(", "))] : null,
      D.geblokkeerd.length ? [kopje("Geblokkeerd"), ...D.geblokkeerd.map((s) => lijstrij({ tekst: s.naam, na: knop("Weer toelaten", () => weerToe(s), { titel: `${s.naam} mag je weer iets vragen` }) }))] : null);
  }
  async function weerToe(s) {
    try { await blokkeer(s.pid, false); await laad(); } catch (e) { if (nogHier()) kop.bij("VRIENDEN", e.message); }
  }
  async function reageer(v, ja) {
    try { await antwoord(v.van, ja); if (ja) gekozen = v.van; await laad(); }
    catch (e) { if (nogHier()) kop.bij("VRIENDEN", e.message); }
  }

  function kies(s) {
    if (s?.pid !== zeker) zeker = null;
    gekozen = s?.pid ?? null;
    toonGekozen(s); teken();
  }
  function toonGekozen(s) {
    const duel = s?.duel && s.duel.w + s.duel.v ? ` · ⚔ ${s.duel.w}–${s.duel.v}` : "";
    bord.toon(s, { regels: s ? [`level ${s.lv} · ${s.winst} verslagen`, `${s.online ? "is nu online" : "is er nu niet"}${duel}`] : [], knoppen: s && deel === "lijst" ? [
      s.online && s.klaar && ranglijstOpen(save) && ["Uitdagen", () => daagUit(s.pid), { hoofd: true, icoon: "zwaard", titel: `Daag ${s.naam} uit voor een tweegevecht`, toets: "u" }],
      ["Bericht", () => ga("gesprek", s.pid), { icoon: "brief", titel: `Stuur ${s.naam} een bericht`, toets: "b" }],
      zeker === s.pid
        ? ["Zeker weten?", async () => { await vriendWeg(s.pid); gekozen = zeker = null; await laad(); }, { hoofd: true, icoon: "sluit", titel: `${s.naam} is dan geen vriend meer` }]
        : ["Weghalen", () => { zeker = s.pid; toonGekozen(s); }, { icoon: "sluit", titel: `${s.naam} weghalen als vriend` }],
    ].filter(Boolean) : [] });
  }

  // stil: alleen bijwerken wat er veranderd is (en niets onder je vingers vandaan halen)
  async function laad(stil = false) {
    try {
      const d = await haalVrienden(), { nu: _, ...nieuw } = d, { nu: __, ...oud } = D ?? {};
      if (!nogHier() || (stil && JSON.stringify(nieuw) === JSON.stringify(oud))) return;
      D = d;
      const s = D.vrienden.find((x) => x.pid === gekozen) ?? D.vrienden[0] ?? null;
      gekozen = s?.pid ?? null; if (gekozen !== zeker) zeker = null;
      const online = D.vrienden.filter((x) => x.online).length;
      kop.bij("VRIENDEN", D.vrienden.length ? `${D.vrienden.length} van ${D.max} · ${online} online` : "nog niemand");
      toonGekozen(s);
      if (!stil || deel === "lijst" || deel === "berichten") teken();
    } catch {
      if (!nogHier() || stil) return;
      kop.bij("VRIENDEN", "geen verbinding");
      P.vul(detailtekst("Geen verbinding met de server."), knop("Opnieuw", () => laad(), { hoofd: true, toets: "r enter" }));
    }
  }
  teken();
  P.vul(detailtekst("Laden…"));
  laad();
  const klok = setInterval(() => { if (!document.hidden) laad(true); }, VERS);
  bijVertrek(() => clearInterval(klok));
});
