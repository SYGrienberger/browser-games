// De kistenkoopman: een kist kopen die meteen opengaat. Wat hij heeft en wat hij zegt: data/koopman.js; prijzen en loten:
// spel/koopman.js. Je koopt bij hem in het kamp waar je bent, dus met spullen van dat gebied.
import { vulMet, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { vraag } from "../kern/handel.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, lookTegen, wisselLook } from "../kern/podium.js";
import { gaVerder } from "../kern/tocht.js";
import { GEBIED } from "../data/gebieden.js";
import { PLEKKEN } from "../data/kaart.js";
import { KOOPMAN, WAREN, PER_DAG } from "../data/koopman.js";
import { prijsVan, nogVandaag } from "../spel/koopman.js";
import { MAX_TAS, ZELDZAAM } from "../spel/inventaris.js";
import { inKamp } from "../spel/tocht.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, chip, chips, kaartje, kaartjes, kistbeeld, uitlegregel } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { openKaart } from "./kisten/openen.js";

registreer("koopman", () => {
  if (!inKamp(save)) return gaVerder();
  const G = GEBIED[save.tocht.gebied], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const hij = figuur(stage, lookTegen({ ...KOOPMAN.look, uitrusting: KOOPMAN.look }), staand ? 390 : 540, -28), ik = figuur(stage, lookSpeler(), staand ? 250 : 420, 30);
  startLoop(() => [ik, hij]);
  const P = zijpaneel(scherm, { kant: "links", titel: "KISTEN TE KOOP" });
  vulMet(app(), wrap);
  let zegt = KOOPMAN.welkom;

  const koop = (id) => openKaart({ scherm, stage, D: WAREN[id],
    haal: () => vraag("gok", { kist: id }),
    nogEen: () => (kan(id) ? `Nog een (${prijsVan(id, G.id)})` : null),
    mis: "Dat lukte niet. Kijk even of je munten er nog zijn, en probeer het dan nog eens.",
    bij: () => { zegt = nogVandaag(save, WAREN[id].pot, Date.now()) ? KOOPMAN.open : KOOPMAN.op; wisselLook(ik, lookSpeler()); teken(); },
    juich: () => naarPose(ik, "juich", 300).then(() => naarPose(ik, "staan", 900)) });
  const kan = (id) => nogVandaag(save, WAREN[id].pot, Date.now()) > 0 && save.goud >= prijsVan(id, G.id) && save.inventaris.length < MAX_TAS;

  function teken() {
    zet(ui.links, terugKnop(() => ga("kamp"), "Terug"), titelbord(KOOPMAN.naam.toUpperCase(), KOOPMAN.titel), geld(save));
    P.vul(uitlegregel(`“${zegt}”`), kaartjes(...Object.keys(WAREN).map(kaart)),
      uitlegregel(`Alles komt uit ${PLEKKEN[G.id].naam}. Een legende zit er nooit in: die verdien je met vechten.`));
  }
  function kaart(id, i) {
    const W = WAREN[id], prijs = prijsVan(id, G.id), nog = nogVandaag(save, W.pot, Date.now());
    const reden = !nog ? "Morgen weer" : save.inventaris.length >= MAX_TAS ? "Je tas is vol" : save.goud < prijs ? "Te duur" : null;
    return kaartje({
      naam: W.naam, tekst: W.tekst,
      inhoud: [kistbeeld({ kleuren: W.kleuren }), chips(...Object.entries(W.kans).map(([z, k]) => chip(`${ZELDZAAM[z].naam} ${k}%`, z === "episch" ? "goud" : "")))],
      voet: [chip(`${prijs} sestertii`, "goud"), chip(`nog ${nog} van ${PER_DAG[W.pot]} vandaag`),
        knop(reden ?? "Kopen", () => koop(id), { hoofd: W.pot === "duur" && !reden, uit: !!reden, icoon: "kist", titel: `${W.naam} kopen`, toets: String(i + 1) })],
    });
  }
  teken();
});
