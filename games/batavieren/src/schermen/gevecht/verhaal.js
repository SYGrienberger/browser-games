// ctx: wat een gebied (data/gebied/) of modus mag gebruiken voor zijn opening en uitslag. En je ervaring.
import { BUIDEL } from "../../data/buidel.js";
import { esc, wait } from "../../kern/dom.js";
import { save } from "../../kern/opslag.js";
import { isStaand } from "../../kern/app.js";
import { naarPose, loop_ } from "../../kern/podium.js";
import { uitslagpaneel, uitslagdeel, kistbeeld, ervaringregel, levelBalk, volksmeter, volkskant, chip, chips, vaandels } from "../../ui/onderdelen.js";
import { alVerteld } from "../../kern/tocht.js";
import { vakX } from "./opzet.js";
import { levelTekst } from "../../spel/moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { rondeVan } from "../../data/ronde.js";
import { meter, bijnaam } from "../../spel/keuzes.js";
import { KISTEN } from "../../data/kisten.js";
import { itemPlaatje } from "../../ui/strijder.js";
import * as S from "../../kern/geluid.js";

export function maakVerhaal(B) {
  const ctx = {
    save, gebied: B.G, n: B.n, T: B.T, g: B.g, F: B.F, V: B.V, stage: B.stage, vakX, plek: B.plek, overslaan: B.overslaan, verbinding: B.vooraf?.verbinding ?? null,
    wacht: wait, loop: loop_, naarPose, vonken: B.vonken, confetti: B.confetti, roep: B.roep,
    figuur: B.figuur, script: B.script,
    wereld: B.wereld, breed: B.BREED,
    // de HUD wegschuiven voor een stukje verhaal (met een knop om het over te slaan), en weer terug
    verberg() { B.stage.classList.add("verborgen"); B.stage.append(B.overslaan); },
    toon() { B.V.weg(); B.stage.classList.remove("verborgen"); B.overslaan.remove(); B.script.rust(); },
    groot: B.groot,
    async aankondiging(titel, sub, ms, feest = 20, grootte = "") {
      ctx.groot(`${titel}${sub ? `<small>${sub}</small>` : ""}`, grootte); B.confetti(feest);
      await wait(ms); ctx.groot("");
    },
    // twee vaandels met jullie namen slaan dicht; vlak daarna komt "VECHT!" ertussenuit
    async vaandels() {
      const namen = (team) => Object.values(B.g.s).filter((x) => x.team === team).map((x) => x.naam), wij = namen(B.ik.team), zij = namen(B.ik.team === "a" ? "b" : "a"), erbij = (l) => (l.length > 1 ? `en ${l.length > 2 ? `${l.length - 1} anderen` : l[1]}` : null);
      const D = vaandels(B.stage, { links: { naam: wij[0], sub: erbij(wij) }, rechts: { naam: zij[0], sub: erbij(zij) ?? B.T.titel } });
      S.speel("zwaai", { vol: 0.6, toon: 0.6 }); await wait(230); S.speel("inslag", { vol: 0.8, toon: 0.8 }); B.schud();
      await wait(1050); D.open(); S.speel("zwaai", { vol: 0.4, toon: 0.8 }); await wait(160);
    },
    // de standaard opening: beiden lopen het beeld in, de verteller leest de intro van de tegenstander
    // (niet als je die bij de ontmoeting al hoorde: schermen/ontmoeting.js)
    async standaardIntro() {
      ctx.verberg();
      B.script.bereid(B.T.intro ?? []);
      const gehoord = alVerteld(B.gebiedId, B.n); if (gehoord) B.script.af();
      const binnen = Promise.all(Object.keys(B.F).map((id) => B.script.opkomst(id) ?? wait(B.g.s[id].team === "a" ? 0 : 900).then(() => loop_(B.F[id], B.plek(id), B.g.s[id].team === "a" ? 1300 : 1500))));
      for (const r of gehoord ? [] : B.T.intro ?? []) await B.V.zeg(r);
      if (B.V.vlug) B.script.af();
      await binnen; for (const id of Object.keys(B.F)) B.F[id].x = B.plek(id);
      ctx.toon(); await ctx.vaandels();
      await ctx.aankondiging(B.T.baas ? (B.G.baasTitel ?? "DE BAAS") : "VECHT!", "", 1000, 20, B.T.baas ? "16px" : "");
    },
    // een vraag met knoppen [tekst, id, schuif?, goud?] (schuif: hoeveel de meter opschuift, dan staat die erbij); geeft het gekozen id. (staand staan de knoppen in het pult)
    // Even wachten met luisteren: wie nog op de aanvalstoets ramt, kiest anders per ongeluk.
    kies(titel, opties) {
      const vanaf = Date.now() + 700, kansen = opties.map((o) => o[2]).filter(Boolean), balk = () => (kansen.length ? volksmeter({ stand: meter(save), naam: bijnaam(save), kansen }) : null);
      return new Promise((klaar) => {
        const kn = opties.map(([tekst, id, schuif, goud], i) => [tekst, () => { if (Date.now() < vanaf) return; P.weg(); B.H.uitslag([]); klaar(id); }, false, String(i + 1), schuif ? () => volkskant(schuif) : goud ? () => chip(`+${goud} sestertii`, "goud") : null]);
        const P = uitslagpaneel(B.stage, { titel, chips: balk(), knoppen: kn, pult: true, vermijd: Object.values(B.F).map((f) => f.schaduw) });
        B.H.uitslag(kn, uitslagdeel({ titel, chips: balk() }));
      });
    },
    // klaar als de server de uitslag heeft en zijn stand is overgenomen (schermen/gevecht.js)
    gemeld: () => Promise.resolve(),
    // het eindscherm: titel, ondertitel en knoppen [tekst, actie, hoofdknop?]; r: wat verwerk() teruggaf (een ding of kist komt groot in beeld)
    // (ui/onderdelen.js: uitslagpaneel; staand staan de knoppen in het pult)
    uitslag({ titel, sub, r = null, feest = 0, knoppen = [] }) {
      if (feest) B.confetti(feest);
      // sneltoetsen: Enter voor de hoofdknop, K naar de kaart, H naar het kamp, de rest 1, 2, 3 …
      let nr = 0;
      const toets = (tekst, hoofd) => [hoofd && "enter", /kaart/i.test(tekst) ? "k" : /kamp/i.test(tekst) ? "h" : String(++nr)].filter(Boolean).join(" ");
      const kn = knoppen.filter(Boolean), balk = () => (this.schoof ? volksmeter({ ...this.schoof, naam: `${bijnaam(save)} · ${this.schoof.wat}` }) : null);
      // twee keer dezelfde inhoud: op de kaart, en staand in het pult
      const ding = r?.einde ?? r?.item, kist = r?.kist && !r.kist.vol ? KISTEN[r.kist.id] : null;
      const deel = () => ({ titel, sub, goed: B.g.klaar === B.ik.team, beeld: ding ? itemPlaatje(save)(ding, { maat: "groot", snel: 2.4 }) : kist ? kistbeeld({ kleuren: kist.kleuren }) : null,
        chips: [balk(), B.xpBalkje?.(), B.klusregels ? chips(...B.klusregels.map((k) => k.cloneNode(true))) : null, B.gered >= 10 ? chips(chip(`Je pantser hield ${B.gered} schade tegen`, "groen")) : null] });
      B.schuif = isStaand() ? 0 : 145;                    // de camera zet wie er won rechts naast de kaart
      uitslagpaneel(B.stage, { ...deel(), pult: true, links: true, knoppen: kn.map(([tekst, actie, hoofd]) => [tekst, actie, hoofd, toets(tekst, hoofd)]) });
      B.H.uitslag(kn, uitslagdeel(deel()));
      if (/\+\d+ sestertii/.test(sub ?? "")) wait(600).then(() => S.speel("munten", { vol: 0.4 }));   // als de muntjes aankomen
      if (B.xpBalkje?.erbij) wait(400).then(() => S.speel("juich", { vol: 0.5 }));
      B.xpBalkje = null; B.klusregels = null;
    },
  };
  // de ervaring die je kreeg en de balk naar je volgende level (een level erbij: goud, met een punt).
  // Hij komt in beeld met de uitslag (ctx.uitslag), onder de knoppen, zodat hij niet over de verteller valt.
  B.xpBalkje = null;
  function toonXp({ xp, van, naar }) {
    if (!xp) return;
    B.xpBalkje = Object.assign(() => ervaringregel({ xp, level: naar, erbij: naar - van }, levelBalk(save, xp)), { erbij: naar - van });
  }
  // een klus van het prikbord af (spel/prikbord.js): onder je ervaring
  function toonKlussen(k) {
    if (k) B.klusregels = [chip(`Prikbord: ${k.klaar.length > 1 ? `${k.klaar.length} klussen` : "klus"} af! +${k.goud}`, "goud", k.klaar.join(" · ")), ...(k.vol ? [chip(`Alles af vandaag: +${k.kisten.length} ${k.kisten.length > 1 ? "kisten" : "kist"}`, "groen")] : [])];
  }
  // een move die een level hoger is (spel/moves.js)
  function toonMoves(m) { if (m?.hoger.length) B.klusregels = [...(B.klusregels ?? []), ...m.hoger.map(({ id, level }) => chip(`${VAARDIGHEDEN[id].naam}: level ${level}`, "groen", levelTekst(level)))]; }
  // een latere ronde geeft meer (data/ronde.js)
  function toonExtra(x) { if (x) B.klusregels = [...(B.klusregels ?? []), chip(`Ronde ${rondeVan(save) + 1}: +${x.goud}${x.kist ? " en een kist uit Vetera" : ""}`, "goud")]; }
  // er lag iets voor in je tasje (spel/proviand.js: vindIets)
  function toonVondst(v) { if (v) B.klusregels = [...(B.klusregels ?? []), chip(v.vol ? `Gevonden, maar je tasje is vol: ${BUIDEL[v.id].naam}` : `Gevonden: ${BUIDEL[v.id].naam}`, v.vol ? "rood" : "groen", BUIDEL[v.id].tekst)]; }
  Object.assign(B, { ctx, toonXp, toonKlussen, toonMoves, toonExtra, toonVondst });
}
