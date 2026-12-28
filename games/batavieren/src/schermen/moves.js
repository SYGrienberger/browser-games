// Je moves (data/moves.js): bovenaan alles wat je kent, in één keer en met zijn level (met "mee" wat je meeneemt), dan de reiziger als hij
// hier zit (spel/reiziger.js), en daaronder alles wat er bestaat in bladzijden: eerst de vechtkunsten, dan elke
// spreukenschool. Wat je nog niet kent, is een schaduw; daarvan zie je wel wat hij doet en van wie je hem leert.
// ga("moves", gebiedId, moveId, vanaf)   moveId: meteen openslaan; vanaf: waar je terugkomt ("strijder" of "kamp")
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { podium, figuur, startLoop, lookSpeler, naarPose } from "../kern/podium.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { MOVESETS, SCHOLEN, BRONNEN, plekken, PER_GEVECHT, moveLevel, moveStand, levelTekst, past, eisTekst } from "../spel/moves.js";
import { reizigerNu } from "../spel/reiziger.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { aanpassingTekst } from "../spel/kenmerken.js";
import { draagtNu } from "../spel/winkel.js";
import { zijpaneel, zet, terugKnop, titelbord, chip, vak, vakken, vakwaarde, detail, detailtekst, uitlegregel, kopje, knop, icoon, bladzijden, balk, kaartje } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";

// De bladzijden: { naam, moves, uitleg, kleur } per kopje.
const setUitleg = (M) => `${M.uitleg}${M.aanpassingen.length ? ` ${M.aanpassingen.map(aanpassingTekst).join(" · ")}.` : ""}`;
const BLADEN = [
  Object.entries(MOVESETS).filter(([id]) => id !== "spreuk").map(([, M]) => ({ ...M, uitleg: setUitleg(M) })),
  ...Object.entries(SCHOLEN).map(([g, C]) => [{ ...C, moves: MOVESETS.spreuk.moves.filter((m) => VAARDIGHEDEN[m].school === g), uitleg: `${C.plaats}. ${C.uitleg} ${setUitleg(MOVESETS.spreuk)}` }]),
];
const bladMet = (m) => Math.max(0, BLADEN.findIndex((b) => b.some((M) => M.moves.includes(m))));
const kleurVan = (V) => (SCHOLEN[V.school] ?? MOVESETS[V.set]).kleur;

registreer("moves", (id = null, moveId = null, vanaf = "strijder") => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 470, staand ? 0 : -20);
  startLoop(() => [ik]);
  const terug = () => (vanaf === "kamp" ? ga("kamp", G.id, "training") : ga(vanaf, G.id));
  const bord = titelbord("MOVES", "");
  zet(ui.links, terugKnop(terug, "Terug"), bord);
  const P = zijpaneel(scherm, { kant: "links" });
  vulMet(app(), wrap);
  const aan = draagtNu(save, save.aan), kent = (m) => save.moves.geleerd.includes(m), mee = (m) => save.moves.gekozen.includes(m);
  let kies = VAARDIGHEDEN[moveId]?.set ? moveId : save.moves.gekozen[0] ?? save.moves.geleerd[0] ?? null, blad = kies ? bladMet(kies) : bladMet(MOVESETS.spreuk.moves.find((m) => VAARDIGHEDEN[m].school === G.id));

  const open = (m) => { kies = m; blad = bladMet(m); teken(); P.inhoud.querySelector(".detail")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const neem = (gekozen) => doe("moves", { gekozen });
  function doe(soort, args) {
    try { handel(soort, args); } catch (e) { if (!(e instanceof Nee)) throw e; return S.speel("blok", { vol: 0.5 }); }
    S.speel("winst", { vol: 0.4 }); naarPose(ik, "juich", 140).then(() => naarPose(ik, "staan", 400)); teken();
  }
  const cel = (m) => {
    const V = VAARDIGHEDEN[m];
    return vak({ beeld: icoon(V.icoon, 3), kleur: kleurVan(V), schaduw: !kent(m), gekozen: kies === m, past: mee(m), hoek: mee(m) ? vakwaarde("duim", "mee") : null, niveau: kent(m) ? `${moveLevel(save, m)}` : null,
      titel: `${V.naam} (${kent(m) ? `level ${moveLevel(save, m)}${mee(m) ? ", neem je mee" : ""}` : "nog niet geleerd"})`, onclick: () => open(m) });
  };
  const waar = (m) => { const { gebied, n } = BRONNEN[m]; return n === undefined ? "Soms verkoopt een reiziger hem, in een kamp dat je niet kunt raden." : `Van ${GEBIED[gebied].tegen(save, n).naam} (${SCHOLEN[gebied].plaats}), als hij hem tegen je gebruikt en jij wint.`; };
  const R = () => reizigerNu(save, G.id);

  function uitgelicht(m) {
    const V = VAARDIGHEDEN[m], M = SCHOLEN[V.school] ?? MOVESETS[V.set], goed = past(m, aan), vol = save.moves.gekozen.length >= plekken(save), nu = save.moves.gekozen, koop = !kent(m) && R()?.move === m ? R() : null;
    const chips = [V.kost ? chip(`${V.kost} uithouding`, "goud") : chip("kost niets", "goud"), chip("als je bezield bent"), chip(`vraagt: ${eisTekst(m)}`, goed ? "groen" : "rood")];
    const knoppen = koop ? [knop(save.goud >= koop.prijs ? `Koop hem voor ${koop.prijs}` : `Te duur (${koop.prijs})`, () => doe("leer", { move: m }), { hoofd: save.goud >= koop.prijs, toets: "enter" })] : !kent(m) ? [] : mee(m) ? [knop("Thuislaten", () => neem(nu.filter((x) => x !== m)), { toets: "u" })]
      : vol ? nu.map((x, i) => knop(`Ruil met ${VAARDIGHEDEN[x].kort ?? VAARDIGHEDEN[x].naam}`, () => neem(nu.map((y) => (y === x ? m : y))), { icoon: VAARDIGHEDEN[x].icoon, toets: String(i + 1) }))
      : [knop("Meenemen", () => neem([...nu, m]), { hoofd: true, toets: "enter" })];
    const S = moveStand(save, m);
    return detail({ naam: V.naam, kleur: kleurVan(V), sub: `${M.naam}${kent(m) ? ` · level ${S.level}` : " · nog niet geleerd"}`, beeld: icoon(V.icoon, 4), chips, knoppen },
      kent(m) ? balk(`Level ${S.level}`, S.van ? S.nu / S.van : 1, S.van ? `${S.nu}/${S.van}` : "hoogste", `Hoe vaker je hem gebruikt, hoe sterker. Hoogstens ${PER_GEVECHT} keer per gevecht telt mee. Nu: ${levelTekst(S.level)}.`) : null, detailtekst(V.uitleg),
      uitlegregel(kent(m) ? `Level ${S.level}: ${levelTekst(S.level)}.` : koop ? `${koop.naam}: ${koop.tekst}` : waar(m)),
      goed || !kent(m) ? null : uitlegregel("Met wat je nu draagt, doet hij niet mee in een gevecht."));
  }
  function teken() {
    const { geleerd, gekozen } = save.moves, stil = gekozen.filter((m) => !past(m, aan)), r = reizigerNu(save), hier = R(), { deel, balk: blader } = bladzijden(BLADEN, 1, blad, (n) => { blad = n; teken(); });
    // alles wat je kent, in één keer: eerst wat je meeneemt, dan de sterkste
    const rij = [...gekozen, ...geleerd.filter((m) => !mee(m)).sort((a, b) => moveLevel(save, b) - moveLevel(save, a))];
    bord.bij("MOVES", `je kent er ${geleerd.length}${hier ? ` · ${save.goud} sestertii` : ""}`);
    P.kop(`JOUW MOVES · ${gekozen.length}/${plekken(save)} MEE`);
    P.vul(rij.length ? vakken(...rij.map(cel)) : null,
      stil.length ? uitlegregel(`${stil.map((m) => VAARDIGHEDEN[m].naam).join(" en ")} ${stil.length > 1 ? "doen" : "doet"} nu niet mee: dat past niet bij wat je draagt.`)
        : uitlegregel(geleerd.length ? `Je neemt er hoogstens ${plekken(save)} mee, en je kunt er pas een doen als je bezield bent: raak slaan tot je balk vol is.${plekken(save) < 4 ? " Meer mee? Train Spreukkunst." : ""} Het getal is zijn level: hoe vaker je hem gebruikt, hoe sterker hij wordt.` : "Moves zijn zeldzaam. Een paar mensen in het verhaal kunnen er een: gebruikt hij hem tegen je en win je toch, dan ken jij hem ook. En soms zit er een reiziger in een kamp die er een verkoopt."),
      kies ? uitgelicht(kies) : null,
      hier ? kaartje({ naam: hier.naam, tekst: `${hier.titel}. Verkoopt ${VAARDIGHEDEN[hier.move].naam} voor ${hier.prijs} sestertii.`, voet: [knop("Bekijk wat hij kan", () => open(hier.move), { hoofd: true, toets: "k" })] })
        : r ? uitlegregel(`Ze zeggen dat er een vreemde zit in ${SCHOLEN[r.gebied].plaats} die iets bijzonders kan. Lang blijft hij niet.`) : null,
      kopje("Alles wat er bestaat", true), blader, ...deel[0].flatMap((M) => [kopje(`${M.naam} · ${M.moves.filter(kent).length}/${M.moves.length}`), vakken(...M.moves.map(cel)),
        uitlegregel(M.uitleg)]));
  }
  teken();
});
