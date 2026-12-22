// De ranglijst: alle Batavieren die online spelen (worker/index.js, Ranglijst). Links de lijst
// (hoogste level, meeste overwinningen, of wie het laatst speelde), rechts op het podium de gekozen strijder in
// het groot, rond te draaien. ga("ranglijst", terug) — terug: het scherm waar je vandaan kwam.
import { el, app } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { save, wolk, haalRanglijst, DEMO } from "../kern/opslag.js";
import { daagUit } from "../kern/uitdagingen.js";
import { ranglijstOpen } from "../data/gebieden.js";
import { podium, figuur, startLoop, lookVan, lookSpeler, portret, GROND } from "../kern/podium.js";
import { uitrustingLook, vulAan, verfVan } from "../spel/winkel.js";
import { STANDAARD_AAN, basisVan } from "../spel/inventaris.js";
import { LAYERS, SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS } from "../spel/figuur.js";
import { GEBIEDEN } from "../data/gebieden.js";
import { nieuwKarakter } from "./maker.js";
import { PLEKKEN } from "../data/kaart.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, rail, lijstrij } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { schermToetsen } from "../kern/toetsen.js";

// De lijsten op de rail. Een nieuwe lijst = hier een regel en een soort in Ranglijst.lijst (worker).
const SOORTEN = [
  { id: "level", kort: "Level", naam: "Hoogste level", icoon: "ster" },
  { id: "sterk", kort: "Winst", naam: "Meeste overwinningen", icoon: "lauwer" },
  { id: "actief", kort: "Actief", naam: "Wie speelde er net", icoon: "vuur" },
  { id: "online", kort: "Online", naam: "Nu online: daag iemand uit", icoon: "zwaard" },
];
const KOPPEN = { level: "HOOGSTE LEVEL", sterk: "MEESTE OVERWINNINGEN", actief: "WIE SPEELDE ER NET", online: "NU ONLINE" };
const STANDAARD_VERF = verfVan(vulAan({}));
const plat = (o = {}, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const X = 470;                                    // waar de gekozen strijder staat (podiumpixels)

// Hoe iemand van de ranglijst eruitziet (zoals hij de laatste keer opsloeg). Klopt er iets niet
// (een kapsel dat niet meer bestaat …), dan een gewone Batavier in plaats van niets.
const CH = { ...nieuwKarakter(), kapsel: "knot", baard: "kort" };
export function lookVanSpeler(s, eigen = false) {
  if (eigen && save?.ch) return lookSpeler();
  const ch = { ...CH, ...s.ch }, uit = uitrustingLook({ ...STANDAARD_AAN, ...plat(s.aan, basisVan) }, { ...STANDAARD_VERF, ...s.verf });
  const ok = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  if (!ok(ch.huid, SKINS.length) || !ok(ch.lengte, LENGTE.length) || !ok(ch.buik, BUIK.length) || !ok(ch.schouders, SCHOUDERS.length) || !ok(ch.haarkleur, HAIRCOLORS.length) || !LAYERS.haar.items[ch.kapsel] || !LAYERS.baard.items[ch.baard]) return lookVan({ ...CH, naam: s.naam }, uit);
  return lookVan(ch, uit);
}
const gebiedVan = (s) => { const v = { voortgang: { woud: 1, noviomagus: 0, ...s.voortgang } }; const g = GEBIEDEN.filter((g) => !g.later && g.open(v)).at(-1); return PLEKKEN[g?.id]?.naam ?? ""; };
// "online" (het spel staat nu open), "net" (afgelopen 10 minuten), anders hoe lang geleden
function geleden(s, nu) {
  if (s.online) return el("span", { className: "nuactief", textContent: "online" });
  const m = Math.floor((nu - s.t) / 60_000);
  if (m < 10) return el("span", { className: "geleden", textContent: "net" });
  return el("span", { className: "geleden", textContent: m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} u` : `${Math.floor(m / 1440)} d` });
}

registreer("ranglijst", (terug = save?.ch ? "kamp" : "titel") => {
  // pas als je Noviomagus hebt uitgespeeld (de knop staat er dan ook pas); de demo mag altijd kijken
  if (!DEMO && !ranglijstOpen(save)) return ga(terug);
  const { wrap, stage, scherm, ui } = podium("/bg/arena1.webp");
  S.sfeer("arena");
  const nogHier = hier();
  let soort = "level", data = null, gekozen = null, fig = null, sleep = null;
  const bord = el("div", { className: "rangbord" });
  stage.append(bord);
  const kop = titelbord("RANGLIJST", "even kijken wie er vecht…");
  zet(ui.links, terugKnop(() => ga(terug)), kop);
  const P = zijpaneel(scherm, { kant: "links", titel: "HOOGSTE LEVEL" });
  app().replaceChildren(wrap);

  // de gekozen strijder op het podium; sleep om te draaien
  startLoop(() => (fig ? [fig] : []), () => { if (fig && sleep === null) fig.yaw += 0.5; });
  stage.addEventListener("pointerdown", (e) => { sleep = e.clientX; });
  const beweeg = (e) => { if (sleep !== null && fig) { fig.yaw += (e.clientX - sleep) * 0.8; sleep = e.clientX; } }, los = () => (sleep = null);
  addEventListener("pointermove", beweeg); addEventListener("pointerup", los);
  bijVertrek(() => { removeEventListener("pointermove", beweeg); removeEventListener("pointerup", los); });

  // ↑ ↓ (of ← →): de vorige of volgende strijder op de lijst
  const blader = (d) => () => { const l = data?.spelers ?? []; if (!l.length) return; const i = l.findIndex((s) => s.pid === gekozen); kies(l[(i + d + l.length) % l.length]); P.inhoud.querySelector(".rangrij.on")?.scrollIntoView({ block: "nearest" }); };
  schermToetsen({ arrowup: blader(-1), arrowleft: blader(-1), arrowdown: blader(1), arrowright: blader(1) });

  function kies(s) {
    gekozen = s?.pid ?? null;
    if (fig) { fig.canvas.remove(); fig.schaduw.remove(); fig = null; }
    if (s) {
      try { fig = figuur(stage, lookVanSpeler(s, s.pid === data?.ik?.pid), X, -25); } catch { fig = null; }
      // uitdagen: iemand anders die nu online is (en jij mag zelf ook op de ranglijst)
      const kan = s.online && s.pid !== data?.ik?.pid && !DEMO && !!wolk.code() && ranglijstOpen(save);
      const fout = el("small", { className: "rangfout" });
      const uitdaag = kan ? knop("Uitdagen", async (e) => {
        e.currentTarget.disabled = true;
        try { await daagUit(s.pid); } catch (err) { if (nogHier()) { fout.textContent = err.message; e.target.closest("button")?.removeAttribute("disabled"); } }
      }, { hoofd: true, icoon: "zwaard", titel: `Daag ${s.naam} uit voor een tweegevecht`, toets: "u" }) : null;
      const duel = s.duel && s.duel.w + s.duel.v ? ` · ⚔ ${s.duel.w}–${s.duel.v}` : "";
      bord.replaceChildren(el("b", { textContent: s.naam }), el("small", { textContent: `#${s.plek} · ${s.winst} verslagen · ${s.verlies} verloren${duel}` }), el("small", { textContent: `level ${s.lv}` }), ...[uitdaag, fout].filter(Boolean));
      bord.style.left = `${X}px`; bord.style.top = `${GROND - 268}px`;
    }
    bord.hidden = !s;
    teken();
  }

  function rij(s) {
    const gezicht = el("canvas", { className: "rangportret" });
    try { portret(gezicht, lookVanSpeler(s, s.pid === data?.ik?.pid), 20); } catch { /* onbekend uiterlijk: leeg */ }
    const ik = s.pid === data?.ik?.pid;
    return lijstrij({
      voor: gezicht, tekst: `${s.plek}. ${s.naam}${ik ? " (jij)" : ""}`,
      sub: `level ${s.lv} · ${s.winst} verslagen · ${gebiedVan(s)}`, na: geleden(s, data.nu),
      onclick: () => kies(s), klas: ["rangrij", ik && "mijn", gekozen === s.pid && "on"].filter(Boolean).join(" "),
    });
  }

  function teken() {
    zet(ui.rail, rail(SOORTEN, soort, (id) => { soort = id; laad(); }));
    const S_ = SOORTEN.find((x) => x.id === soort);
    P.kop(KOPPEN[S_.id]);
    if (!data) return;
    const lijst = data.spelers, ikErin = data.ik && lijst.some((s) => s.pid === data.ik.pid);
    P.vul(
      lijst.length ? null : el("p", { className: "dtekst", textContent: { actief: "De afgelopen week heeft niemand gespeeld.", online: "Er is nu niemand anders online. Kom straks nog eens kijken!" }[soort] ?? "Nog niemand op de lijst." }),
      ...lijst.map(rij),
      data.ik && !ikErin ? [el("div", { className: "rangscheiding", textContent: "jouw plek" }), rij(data.ik)] : null,
      !data.ik && save?.ch ? el("p", { className: "dtekst", textContent: "Jij staat er nog niet op. Zet in Meer → Instellingen ‘Op de ranglijst’ aan, of speel een gevecht." }) : null);
  }

  async function laad() {
    teken();
    P.vul(el("p", { className: "dtekst", textContent: "Laden…" }));
    try {
      // eerst je eigen stand bijwerken, dan sta je er meteen goed op
      if (save?.ch) await wolk.upload().catch(() => {});
      const d = await haalRanglijst(soort);
      if (!nogHier()) return;
      data = d;
      kop.replaceChildren(el("b", { textContent: "RANGLIJST" }), el("small", { textContent: `${d.totaal} strijders · ${d.online ?? d.actief} online` }));
      const blijf = d.spelers.find((s) => s.pid === gekozen) ?? d.spelers[0] ?? d.ik;
      kies(blijf ?? null);
    } catch {
      if (!nogHier()) return;
      P.vul(el("p", { className: "dtekst", textContent: "Geen verbinding met de ranglijst." }), knop("Opnieuw", laad, { hoofd: true, toets: "r enter" }));
    }
  }
  laad();
});

