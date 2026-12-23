// Het prikbord (src/spel/prikbord.js): elke dag drie klussen, eerlijk geteld, één keer uitbetaald, en de baas van de week.
import { faal, train } from "./hulp.js";
import { vulAan } from "../../src/spel/winkel.js";
import { klussen, telKlussen, klusGoud, dagVan, weekVan, weekbaas, dagenTotMaandag, totMorgen, prikbordOpen } from "../../src/spel/prikbord.js";
import { KLUSSEN, SOORTEN, VOLLE_WEEK, WEEKBAZEN } from "../../src/data/klussen.js";
import { raidRegels } from "../../src/data/modi/raid.regels.js";
import { soortVan, bouwOpzet, uitkomstVan } from "../../src/data/gevechten.js";
import { begin, beoordeel } from "../../worker/scheidsrechter.js";
import { eersteBoek } from "../../src/spel/grootboek.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { geefXp } from "../../src/spel/level.js";
import { xpUit } from "../../src/data/ervaring.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { ICON } from "../../src/ui/pixel.js";

const DAG = 86400_000, nu = Date.UTC(2026, 11, 23, 12), moet = (goed, wat) => { if (!goed) faal(`prikbord: ${wat}`); };
const nieuw = (voortgang = { woud: 4, noviomagus: 4, castellum: 4, venen: 2 }) => vulAan({ ch: { naam: "P", kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang, verhaal: "klaar" });
const top = { gewonnen: true, klaar: true, hp: 100, maxHp: 100, publiek: 90, ronde: 5 };

for (const [id, K] of Object.entries(KLUSSEN)) moet(SOORTEN.includes(K.soort) && K.doel > 0 && K.tekst && ICON[K.icoon], `klus ${id} klopt niet`);
moet(!prikbordOpen(nieuw({ woud: 2 })), "het bord hangt er al in het Woud");
moet(dagenTotMaandag(nu) === 5 && weekVan(nu + 4 * DAG) === weekVan(nu) && weekVan(nu + 5 * DAG) === weekVan(nu) + 1, "de week begint niet op maandag");
moet(totMorgen(nu) === 11 * 3600_000, "de dag eindigt niet om middernacht");

// elke dag drie verschillende klussen die je kunt doen; elke klus en elke raidbaas komt langs
{ const s = nieuw(), gezien = new Set(), bazen = new Set();
  for (let d = 0; d < 120; d++) { const L = klussen(s, nu + d * DAG); moet(L.length === 3 && L.every((k) => k.stand === 0 && !/[{}]/.test(k.tekst)), "een dag heeft geen drie nieuwe klussen"); for (const k of L) { gezien.add(k.id); if (k.gebied) moet(soortVan(k.gebied, 0) && s.voortgang[k.gebied] != null, `een klus in ${k.gebied}, waar je nog niet mag komen`); } bazen.add(weekbaas(nu + d * DAG)); }
  moet(gezien.size === Object.keys(KLUSSEN).length, "een klus komt nooit langs"); moet(bazen.size === WEEKBAZEN.length, "een raidbaas komt nooit langs"); }

// een volle dag: drie keer goud, één kist, en daarna niets meer; de zevende volle dag twee kisten
{ const s = nieuw(); let kisten = 0;
  for (let d = 0; d < VOLLE_WEEK; d++) {
    const t = nu + d * DAG * 2, L = klussen(s, t), goud = s.goud, per = klusGoud(s, t); let vol = 0;   // elke tweede dag: overslaan mag
    for (let i = 0; i < 12; i++) for (const n of ["vrij", { modus: "missie", id: "rovers" }, { modus: "overleven" }]) if (telKlussen(s, L[2].gebied, n, top, t)?.vol) vol++;
    moet(klussen(s, t).every((k) => k.klaar) && vol === 1, "een dag raakt niet precies één keer vol"); moet(s.goud - goud === per * 3, `drie klussen betalen ${s.goud - goud} en geen ${per * 3}`);
    kisten = s.kisten.length; }
  moet(kisten === VOLLE_WEEK + 1 && s.prikbord.vol === VOLLE_WEEK, `na ${VOLLE_WEEK} volle dagen ${kisten} kisten`);
  moet(klussen(s, nu + 40 * DAG).every((k) => !k.stand), "een nieuwe dag begint niet op nul"); }
{ const s = nieuw(); moet(!telKlussen(s, "woud", "vrij", { ...top, gewonnen: false }, nu) && !Object.keys(s.prikbord.tel).length, "een verloren gevecht telt mee");
  telKlussen(s, "woud", { modus: "raid", id: "duel" }, top, nu); moet(!Object.keys(s.prikbord.tel).length, "een tweegevecht telt mee"); }

// de baas van de week: één keer per week een tweede kist
{ const s = nieuw({ woud: 4, noviomagus: 4, castellum: 4, venen: 5, dorp: 4, kust: 5, hoogland: 4, rijn: 4, colonia: 4, vetera: 5 }), id = weekbaas(nu), ander = WEEKBAZEN.find((x) => x !== id), win = (x, t) => raidRegels({ id: "noviomagus" }, { id: x }).verwerk(s, top, t);
  moet(!win(ander, nu).week, "een andere raid geeft de kist van de week"); moet(win(id, nu).week && s.kisten.length === 3, "de baas van de week geeft geen tweede kist"); moet(!win(id, nu + DAG).week, "de baas van de week betaalt twee keer"); }

// het spel en de server komen op hetzelfde uit
{ const s = nieuw(); train(s, { kracht: 30, hp: 30, beh: 20 }); s.tocht.gebied = "woud"; s.tocht.plek = "eik";
  const data = structuredClone(s), boek = eersteBoek(data), n = { modus: "overleven" }, plek = Object.entries((await import("../../src/data/plaatsen.js")).KAARTEN.woud.plaatsen).find(([, p]) => p.vecht?.modus === "overleven" || p.vecht === "vrij");
  const wat = plek[1].vecht === "vrij" ? "vrij" : n; for (const x of [data, boek]) Object.assign(x.tocht, { gebied: "woud", plek: plek[0] });
  Object.assign(boek, { ervaring: data.ervaring, punten: structuredClone(data.punten) });
  const { lopend } = begin(data, boek, "woud", wat, 11, nu), mij = structuredClone(lopend.save), g = maakGevecht(bouwOpzet(mij, "woud", wat, 11).opzet);
  while (!g.klaar) doe(g, kiesActie(g, g.beurt));
  const uit = uitkomstVan(g); moet(uit.gewonnen, "de proef verliest zijn gevecht");
  geefXp(mij, xpUit(mij, "woud", wat, uit)); telKlussen(mij, "woud", wat, uit, nu); naGevecht(mij, "woud", wat, uit, nu); soortVan("woud", wat).verwerk(mij, uit);
  const r = beoordeel(lopend, boek, g.log, { nu });
  moet(JSON.stringify(r.boek.prikbord) === JSON.stringify(mij.prikbord) && r.boek.goud === mij.goud && r.boek.prikbord.dag === dagVan(nu), "de server telt anders dan het spel"); }
