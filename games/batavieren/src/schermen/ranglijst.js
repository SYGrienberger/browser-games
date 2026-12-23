// De ranglijst: alle Batavieren die online spelen (worker/ranglijst.js). Links de lijst
// (hoogste level, meeste overwinningen, of wie het laatst speelde), rechts op het podium de gekozen strijder in
// het groot, rond te draaien. ga("ranglijst", terug) — terug: het scherm waar je vandaan kwam.
import { el, app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier } from "../kern/schermen.js";
import { save, wolk, haalRanglijst, DEMO } from "../kern/opslag.js";
import { daagUit } from "../kern/oproepen.js";
import { wordVriend, haalVrienden, band } from "../kern/vrienden.js";
import { PRESTATIES } from "../data/prestaties.js";
import { GEBIEDEN, ranglijstOpen } from "../data/gebieden.js";
import { PLEKKEN } from "../data/kaart.js";
import { podium } from "../kern/podium.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, rail, detailtekst } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { schermToetsen } from "../kern/toetsen.js";
import { spelerRij } from "./spelers/rij.js";
import { spelerBord } from "./spelers/bord.js";

// De lijsten op de rail. Een nieuwe lijst = hier een regel en een soort in Ranglijst.lijst (worker).
const SOORTEN = [
  { id: "level", kort: "Level", naam: "Hoogste level", icoon: "ster" },
  { id: "sterk", kort: "Winst", naam: "Meeste overwinningen", icoon: "lauwer" },
  { id: "actief", kort: "Actief", naam: "Wie speelde er net", icoon: "vuur" },
  { id: "online", kort: "Online", naam: "Nu online: daag iemand uit", icoon: "zwaard" },
];
const KOPPEN = { level: "HOOGSTE LEVEL", sterk: "MEESTE OVERWINNINGEN", actief: "WIE SPEELDE ER NET", online: "NU ONLINE" };
const gebiedVan = (s) => { const v = { voortgang: { woud: 1, noviomagus: 0, ...s.voortgang } }; const g = GEBIEDEN.filter((g) => !g.later && g.open(v)).at(-1); return PLEKKEN[g?.id]?.naam ?? ""; };

registreer("ranglijst", (terug = save?.ch ? "kamp" : "titel") => {
  // pas als je Noviomagus hebt uitgespeeld (de knop staat er dan ook pas); de demo mag altijd kijken
  if (!DEMO && !ranglijstOpen(save)) return ga(terug);
  const { wrap, stage, scherm, ui } = podium("/bg/arena1.webp");
  S.sfeer("arena");
  const nogHier = hier();
  let soort = "level", data = null, gekozen = null;
  const bord = spelerBord(stage, ui.onder);
  const kop = titelbord("RANGLIJST", "even kijken wie er vecht…");
  zet(ui.links, terugKnop(() => ga(terug)), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "HOOGSTE LEVEL" });
  vulMet(app(), wrap);

  // ↑ ↓ (of ← →): de vorige of volgende strijder op de lijst
  const blader = (d) => () => { const l = data?.spelers ?? []; if (!l.length) return; const i = l.findIndex((s) => s.pid === gekozen); kies(l[(i + d + l.length) % l.length]); P.inhoud.querySelector(".spelerrij.on")?.scrollIntoView({ block: "nearest" }); };
  schermToetsen({ arrowup: blader(-1), arrowleft: blader(-1), arrowdown: blader(1), arrowright: blader(1) });

  function kies(s) {
    gekozen = s?.pid ?? null;
    const mijn = !!s && s.pid === data?.ik?.pid, kan = !!s && !mijn && !DEMO && !!wolk.code();
    const duel = s?.duel && s.duel.w + s.duel.v ? ` · ⚔ ${s.duel.w}–${s.duel.v}` : "";
    bord.toon(s, { mijn, regels: s ? [`#${s.plek} · ${s.winst} verslagen · ${s.verlies} verloren`, `level ${s.lv}${s.ronde ? ` · ronde ${s.ronde + 1}` : ""}${duel}`] : [], knoppen: [
      // uitdagen: wie nu online is (en jij mag zelf ook op de ranglijst)
      kan && s.online && ranglijstOpen(save) && ["Uitdagen", () => daagUit(s.pid), { hoofd: true, icoon: "zwaard", titel: `Daag ${s.naam} uit voor een tweegevecht`, toets: "u" }],
      kan && !band(s.pid) && ["Word vrienden", () => wordVriend({ pid: s.pid }), { icoon: "vrienden", titel: `Vraag of ${s.naam} vrienden wil worden`, toets: "v" }],
    ].filter(Boolean) });
    teken();
  }

  const rij = (s) => {
    const mijn = s.pid === data?.ik?.pid;
    return spelerRij(s, { nu: data.nu, mijn, aan: gekozen === s.pid, tekst: `${s.plek}. ${s.naam}${mijn ? " (jij)" : ""}`, sub: `${PRESTATIES[s.titel] ? `${PRESTATIES[s.titel].titel} · ` : ""}level ${s.lv} · ${s.winst} verslagen · ${gebiedVan(s)}`, onclick: () => kies(s) });
  };

  function teken() {
    zet(ui.rail, rail(SOORTEN, soort, (id) => { soort = id; laad(); }));
    const S_ = SOORTEN.find((x) => x.id === soort);
    P.kop(KOPPEN[S_.id]);
    if (!data) return;
    const lijst = data.spelers, ikErin = data.ik && lijst.some((s) => s.pid === data.ik.pid);
    P.vul(
      lijst.length ? null : detailtekst({ actief: "De afgelopen week heeft niemand gespeeld.", online: "Er is nu niemand anders online. Kom straks nog eens kijken!" }[soort] ?? "Nog niemand op de lijst."),
      ...lijst.map(rij),
      data.ik && !ikErin ? [el("div", { className: "rangscheiding", textContent: "jouw plek" }), rij(data.ik)] : null,
      !data.ik && save?.ch ? detailtekst("Jij staat er nog niet op. Zet in Meer → Instellingen ‘Op de ranglijst’ aan, of speel een gevecht.") : null);
  }

  async function laad() {
    teken();
    P.vul(detailtekst("Laden…"));
    try {
      // eerst je eigen stand bijwerken, dan sta je er meteen goed op
      if (save?.ch) await wolk.upload().catch(() => {});
      const [d] = await Promise.all([haalRanglijst(soort), DEMO ? null : haalVrienden().catch(() => {})]);
      if (!nogHier()) return;
      data = d;
      kop.bij("RANGLIJST", `${d.totaal} strijders · ${d.online ?? d.actief} online`);
      const blijf = d.spelers.find((s) => s.pid === gekozen) ?? d.spelers[0] ?? d.ik;
      kies(blijf ?? null);
    } catch {
      if (!nogHier()) return;
      P.vul(detailtekst("Geen verbinding met de ranglijst."), knop("Opnieuw", laad, { hoofd: true, toets: "r enter" }));
    }
  }
  laad();
});

