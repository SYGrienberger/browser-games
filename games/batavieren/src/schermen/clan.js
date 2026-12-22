// Je clan en jullie dorp (docs/server.md: Clans). Op het podium staat het dorp; links het deel dat je op de rail
// kiest. ga("clan", terug, deel) — deel: zie DELEN (met een clan) of ZONDER.
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { haalClan } from "../kern/clan.js";
import { podium } from "../kern/podium.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, rail, geld, detailtekst } from "../ui/onderdelen.js";
import { BEGIN_WAPEN } from "../spel/wapenschild.js";
import { BEGIN_DORP } from "../data/clandorp.js";
import * as S from "../kern/geluid.js";
import { dorpsbeeld } from "./clan/beeld.js";
import { gebouw } from "./clan/gebouw.js";
import { chat } from "./clan/chat.js";
import { oorlog } from "./clan/oorlog.js";
import { kas } from "./clan/kas.js";
import { leden } from "./clan/leden.js";
import { logboek } from "./clan/logboek.js";
import { instellen } from "./clan/instellen.js";
import { zoeken } from "./clan/zoeken.js";
import { oprichten } from "./clan/oprichten.js";

const VERS = 15_000;                              // zo vaak kijken we of er iets veranderd is
// De delen op de rail: teken(P, D, S) vult het paneel; tip(C): een stip; gezien(C): je bent er, de stip mag weg. Een nieuw deel = een bestand in clan/ en een regel hier.
const DELEN = [
  { id: "dorp", kort: "Dorp", naam: "Het dorp", icoon: "hamer" },
  { id: "chat", kort: "Chat", naam: "De clanchat", icoon: "brief", teken: chat, tip: (C) => C.chat > 0, gezien: (C) => { C.chat = 0; } },
  { id: "oorlog", kort: "Oorlog", naam: "De clanoorlog", icoon: "zwaard", teken: oorlog, tip: ({ oorlog: O }) => O.buit > 0 || O.nu?.over > 0 },
  { id: "kas", kort: "Kas", naam: "De kas", icoon: "munt", teken: kas, tip: (C) => C.kist.mag },
  { id: "leden", kort: "Leden", naam: "De leden", icoon: "vrienden", teken: leden, tip: (C) => C.verzoeken.length > 0 },
  { id: "logboek", kort: "Logboek", naam: "Wat er gebeurde", icoon: "rol", teken: logboek },
  { id: "instellen", kort: "Clan", naam: "Schild en instellingen", icoon: "schild", teken: instellen },
];
const ZONDER = [
  { id: "zoeken", kort: "Zoeken", naam: "Een clan zoeken", icoon: "vrienden", teken: zoeken },
  { id: "oprichten", kort: "Beginnen", naam: "Zelf een clan beginnen", icoon: "vaandel", teken: oprichten },
];
const PROEF = { dorp: BEGIN_DORP, bouw: null, wapen: BEGIN_WAPEN };

registreer("clan", (terug = "kamp", begin = null) => {
  const { wrap, stage, scherm, ui } = podium("/bg/bos1.webp");
  S.sfeer("bos");
  const nogHier = hier(), kop = titelbord("CLAN", "even kijken…"), beeld = dorpsbeeld(stage, ui, (wat) => kiesGebouw(wat));
  let D = null, deel = begin, gekozen = null, P = null;
  zet(ui.links, terugKnop(() => ga(terug)), kop, geld(save));
  vulMet(app(), wrap);

  // wat een deel mag: opnieuw(f) voert iets uit en haalt daarna alles opnieuw op; naar(id) wisselt van deel;
  // proef(wapen) laat het dorp in andere kleuren zien
  const hulp = {
    async opnieuw(f) { const r = await f(); if (nogHier()) await laad(); return r; },
    naar, nogHier, proef: (wapen) => beeld.toon({ ...(D?.clan ?? PROEF), wapen }),
  };
  const delen = () => (D?.clan ? DELEN : ZONDER);
  const nu = () => delen().find((d) => d.id === deel) ?? delen()[0];

  function kiesGebouw(wat) {
    if (!D?.clan) return;
    deel = "dorp"; gekozen = gekozen === wat ? null : wat; teken();
  }
  function naar(id) { deel = id; gekozen = null; hulp.proef(D?.clan?.wapen ?? PROEF.wapen); teken(); }
  const paneel = (titel, id, sluit = null) => {
    if (P?.voor !== id) { P?.weg(); P = Object.assign(zijpaneel(scherm, { kant: "links", titel, sluit }), { voor: id }); }
    return P;
  };
  function teken() {
    if (!D) return;
    const d = nu(), C = D.clan;
    if (C) d.gezien?.(C);
    zet(ui.rail, rail(delen().map((x) => ({ ...x, tip: !!C && !!x.tip?.(C) })), d.id, naar));
    beeld.richt(d.id === "dorp" ? gekozen : "hal", d.id !== "dorp" || !!gekozen);
    beeld.namen(!!C);
    if (d.id !== "dorp") return d.teken(paneel(d.naam.toUpperCase(), d.id), D, hulp);
    if (gekozen) return gebouw(paneel("", "gebouw", () => kiesGebouw(gekozen)), D, hulp, gekozen);
    P?.weg(); P = null;
  }

  // stil: alleen bijwerken als er iets veranderd is
  async function laad(stil = false) {
    try {
      const d = await haalClan(), { nu: _, ...nieuw } = d, { nu: __, ...oud } = D ?? {};
      if (!nogHier() || (stil && JSON.stringify(nieuw) === JSON.stringify(oud))) return;
      const eerst = !D || !D.clan !== !d.clan;
      D = d;
      if (eerst) { gekozen = null; if (!delen().some((x) => x.id === deel)) deel = delen()[0].id; }
      const C = D.clan;
      kop.bij(C ? C.naam.toUpperCase() : "CLAN", C ? `${C.leden.length} van ${C.max} leden · kas ${C.kas.toLocaleString("nl-NL")}` : "samen een dorp bouwen");
      // wie net een schild kiest, een naam typt of praat, laten we met rust
      if (stil && ["oprichten", "instellen", "zoeken", "chat"].includes(nu().id)) return;
      beeld.toon(C ?? PROEF); teken();
    } catch {
      if (!nogHier() || stil) return;
      kop.bij("CLAN", "geen verbinding");
      paneel("CLAN", "fout").vul(detailtekst("Geen verbinding met de server."), knop("Opnieuw", () => laad(), { hoofd: true, toets: "r enter" }));
    }
  }
  beeld.toon(PROEF); beeld.namen(false);
  laad();
  const klok = setInterval(() => { if (!document.hidden) laad(true); }, VERS);
  bijVertrek(() => clearInterval(klok));
});
