// De verzameling: alle epische en legendarische stukken, per gebied een bladzijde. Wat je ooit vond, zie je in kleur; de
// rest is een schaduw. Van een episch stuk zie je al wat het doet, een legendarisch stuk blijft geheim tot je het hebt.
// ga("verzameling", gebiedId, vanaf)   vanaf: het scherm waar je terugkomt ("kisten" of "uitrusting")
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, wisselLook, lookSpeler } from "../kern/podium.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { BLADEN, AANTAL, bronVan } from "../data/vondsten.js";
import { SETS } from "../spel/sets.js";
import { ZELDZAAM } from "../spel/inventaris.js";
import { RUIL, teRuilen, inTeLeveren } from "../spel/slopen.js";
import { ruilKaart } from "./kisten/ruilen.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, chip, chips, bladzijden, vak, vakken, detail, detailtekst, uitlegregel, kopje, itemplaatje, icoon } from "../ui/onderdelen.js";
import { itemStats, soortTekst } from "../ui/stats.js";
import { setBlok } from "../ui/stats/sets.js";
import * as S from "../kern/geluid.js";

registreer("verzameling", (id = null, vanaf = "kisten") => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 470, staand ? 0 : -20);
  startLoop(() => [ik]);
  const heb = (it) => save.gevonden.includes(it.id), tel = (B) => B.items.filter(heb).length;
  zet(ui.links, terugKnop(() => ga(vanaf, G.id), "Terug"), titelbord("VERZAMELING", `${save.gevonden.length} van ${AANTAL} gevonden`));
  const P = zijpaneel(scherm, { kant: "links" });
  vulMet(app(), wrap);
  let blad = Math.max(0, BLADEN.findIndex((B) => B.gebied === G.id)), kies = null;

  function cel(it) {
    const ja = heb(it), geheim = !ja && it.zeldzaam === "legendarisch", z = ZELDZAAM[it.zeldzaam];
    return vak({ beeld: geheim ? icoon("kist", 3, { cls: "celleeg" }) : itemplaatje(it.slot, it.look, { maat: "vak", snel: 0, yaw: 35 }), kleur: z.kleur, schaduw: !ja, gekozen: kies === it,
      titel: geheim ? "Een legendarisch stuk, nog geheim" : `${it.naam} (${ja ? z.naam : "nog niet gevonden"})`, onclick: () => { kies = it; teken(); P.inhoud.querySelector(".detail")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); } });
  }
  function uitgelicht(it) {
    const ja = heb(it), geheim = !ja && it.zeldzaam === "legendarisch", z = ZELDZAAM[it.zeldzaam], bron = uitlegregel(`Te vinden: ${bronVan(it)}`);
    if (geheim) return detail({ naam: "???", kleur: z.kleur, sub: "Legendarisch · nog niet gevonden" }, bron, detailtekst("Niemand vertelt je wat het is. Dat zie je pas als je het in je handen hebt."));
    const heeftNu = save.inventaris.some((x) => x.basis === it.id), genoeg = inTeLeveren(save, it).length;
    const ruil = teRuilen(it) ? knop(genoeg < RUIL ? `Inruilen: ${genoeg} van ${RUIL} episch` : "Inruilen", () => ruilKaart({ scherm, stage, it, bij: () => { wisselLook(ik, lookSpeler()); teken(); }, juich: () => naarPose(ik, "juich", 300).then(() => naarPose(ik, "staan", 900)) }),
      { hoofd: genoeg >= RUIL && !heeftNu, uit: genoeg < RUIL, icoon: "ster", titel: `Lever ${RUIL} epische stukken in, uit dit gebied of van later`, toets: "r" }) : null;
    return detail({ naam: it.naam, kleur: z.kleur, knoppen: [ruil].filter(Boolean), chips: [heeftNu ? chip("heb je nu", "groen") : null], sub: `${soortTekst({ basis: it.id })}${ja ? "" : " · nog niet gevonden"}`, beeld: itemplaatje(it.slot, it.look, { maat: "groot", snel: 1.6 }) }, detailtekst(it.tekst), bron, itemStats({ basis: it.id }));
  }
  function teken() {
    const { deel: [B], balk } = bladzijden(BLADEN, 1, blad, (n) => { blad = n; kies = null; teken(); });
    P.kop(B.naam.toUpperCase());
    P.vul(balk, chips(chip(`${tel(B)} van ${B.items.length}`, tel(B) === B.items.length ? "groen" : "")),
      vakken(...B.items.map(cel)),
      kies ? uitgelicht(kies) : null,
      B.set ? kopje(SETS[B.set].naam) : null,
      B.set ? uitlegregel(SETS[B.set].tekst) : uitlegregel("Deze liggen niet zomaar in een kist. Ze horen bij een baas, een missie of een keuze."),
      B.set ? setBlok(B.set, save.aan, "Je draagt") : null,
      B.set ? uitlegregel("Je vindt ze in de kisten van dit gebied. Een kist geeft eerst wat je nog niet hebt. Of ruil drie epische stukken in voor het setstuk dat jij wilt.") : null);
  }
  teken();
});
