// Je moves (data/moves.js): bovenaan de drie die je meeneemt, daaronder alles in bladzijden: eerst de vechtkunsten, dan
// elke spreukenschool. Wat je nog niet kent, is een schaduw; daarvan zie je wel wat hij doet en waar je hem leert. Een
// spreukrol koop je hier ook, als je in het kamp bent dat hem verkoopt.
// ga("moves", gebiedId, moveId, vanaf)   moveId: meteen openslaan; vanaf: waar je terugkomt ("kamp" of "uitrusting")
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { podium, figuur, startLoop, lookSpeler, naarPose } from "../kern/podium.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { MOVESETS, SCHOLEN, BRONNEN, MAX_GEKOZEN, rollenBij, ALLE_MOVES, past, eisTekst } from "../spel/moves.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { aanpassingTekst } from "../spel/kenmerken.js";
import { draagtNu } from "../spel/winkel.js";
import { zijpaneel, zet, terugKnop, titelbord, chip, vak, vakken, vakwaarde, detail, detailtekst, uitlegregel, kopje, knop, icoon, bladzijden } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";

// De bladzijden: { naam, moves, uitleg, kleur } per kopje.
const setUitleg = (M) => `${M.uitleg}${M.aanpassingen.length ? ` ${M.aanpassingen.map(aanpassingTekst).join(" · ")}.` : ""}`;
const BLADEN = [
  Object.entries(MOVESETS).filter(([id]) => id !== "spreuk").map(([, M]) => ({ ...M, uitleg: setUitleg(M) })),
  ...Object.entries(SCHOLEN).map(([g, C]) => [{ ...C, moves: MOVESETS.spreuk.moves.filter((m) => VAARDIGHEDEN[m].school === g), uitleg: `${C.plaats}. ${C.uitleg} ${setUitleg(MOVESETS.spreuk)}` }]),
];
const bladMet = (m) => Math.max(0, BLADEN.findIndex((b) => b.some((M) => M.moves.includes(m))));
const kleurVan = (V) => (SCHOLEN[V.school] ?? MOVESETS[V.set]).kleur;

registreer("moves", (id = null, moveId = null, vanaf = "kamp") => {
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
    return vak({ beeld: icoon(V.icoon, 3), kleur: kleurVan(V), schaduw: !kent(m), gekozen: kies === m, hoek: mee(m) ? vakwaarde("duim", "mee") : null,
      titel: `${V.naam} (${mee(m) ? "neem je mee" : kent(m) ? "ken je" : "nog niet geleerd"})`, onclick: () => open(m) });
  };
  const plek = (_, i) => { const m = save.moves.gekozen[i]; return m ? cel(m) : vak({ leeg: true, titel: `Plek ${i + 1}: nog leeg` }); };

  function uitgelicht(m) {
    const V = VAARDIGHEDEN[m], B = BRONNEN[m], M = SCHOLEN[V.school] ?? MOVESETS[V.set], goed = past(m, aan), vol = save.moves.gekozen.length >= MAX_GEKOZEN, nu = save.moves.gekozen;
    const chips = [V.kost ? chip(`${V.kost} uithouding`, "goud") : chip("kost niets", "goud"), chip(`elke ${V.afkoel} beurten`), chip(`vraagt: ${eisTekst(m)}`, goed ? "groen" : "rood")];
    const hier = !kent(m) && B.rol && B.gebied === G.id;
    if (hier) chips.push(chip(`rol: ${B.rol} sestertii`, save.goud >= B.rol ? "goud" : "rood"));
    const knoppen = hier ? [knop(save.goud >= B.rol ? "Koop de spreukrol" : "Te duur", () => doe("leer", { move: m }), { hoofd: save.goud >= B.rol, toets: "enter" })] : !kent(m) ? [] : mee(m) ? [knop("Thuislaten", () => neem(nu.filter((x) => x !== m)), { toets: "u" })]
      : vol ? nu.map((x, i) => knop(`Ruil met ${VAARDIGHEDEN[x].naam}`, () => neem(nu.map((y) => (y === x ? m : y))), { icoon: VAARDIGHEDEN[x].icoon, toets: String(i + 1) }))
      : [knop("Meenemen", () => neem([...nu, m]), { hoofd: true, toets: "enter" })];
    return detail({ naam: V.naam, kleur: kleurVan(V), sub: `${M.naam}${kent(m) ? "" : " · nog niet geleerd"}`, beeld: icoon(V.icoon, 4), chips, knoppen }, detailtekst(V.uitleg),
      uitlegregel(kent(m) ? (V.recept ? `Geleerd: ${B.waar}.` : B.les) : `Te leren: ${B.waar}.`),
      goed || !kent(m) ? null : uitlegregel("Met wat je nu draagt, doet hij niet mee in een gevecht."));
  }
  function teken() {
    const { geleerd, gekozen } = save.moves, stil = gekozen.filter((m) => !past(m, aan)), { deel, balk } = bladzijden(BLADEN, 1, blad, (n) => { blad = n; teken(); });
    bord.bij("MOVES", `${geleerd.length} van ${ALLE_MOVES.length} geleerd${rollenBij(save, G.id).length ? ` · ${save.goud} sestertii` : ""}`);
    P.kop(`JE NEEMT MEE · ${gekozen.length}/${MAX_GEKOZEN}`);
    P.vul(vakken(...Array.from({ length: MAX_GEKOZEN }, plek)),
      stil.length ? uitlegregel(`${stil.map((m) => VAARDIGHEDEN[m].naam).join(" en ")} ${stil.length > 1 ? "doen" : "doet"} nu niet mee: dat past niet bij wat je draagt.`)
        : uitlegregel(geleerd.length ? `Kies er hoogstens ${MAX_GEKOZEN}. Ze komen naast de aanvallen van je wapen, en elke move vraagt iets van je uitrusting.` : "Moves leer je onderweg: van een tegenstander die je verslaat, een missie, een raid, een golf in Overleven, of uit een spreukrol die je koopt. Tik er een aan en je ziet waar."),
      kies ? uitgelicht(kies) : null,
      balk, ...deel[0].flatMap((M) => [kopje(`${M.naam} · ${M.moves.filter(kent).length}/${M.moves.length}`), vakken(...M.moves.map(cel)),
        uitlegregel(M.uitleg)]));
  }
  teken();
});
