// Het kampvuur van een gebied: je zit er met je makkers omheen (vuur/kring.js), en je hoort ze praten. Tik op iemand om iets met
// hem te doen: praten, armpje drukken, samen op pad (vuur/makker.js). De eerste keer stellen ze zich aan je voor
// (data/kennismaking.js). Je komt hier vanuit het kamp, met de knop Makkers.
import { app, el, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, lookTegen, portret } from "../kern/podium.js";
import { GEBIED } from "../data/gebieden.js";
import { MAKKERS } from "../data/makkers.js";
import { PLEKKEN, makkerOp } from "../data/mening.js";
import { nogOnbekend } from "../data/kennismaking.js";
import { KAMPVUUR, samenOpen, vuurOpen, VANAF } from "../data/kampvuur.js";
import { samenAan } from "../data/gesprekken.js";
import { makkersOpen } from "../spel/makkers.js";
import { magDobbelen } from "../spel/kampspel.js";
import { inKamp } from "../spel/tocht.js";
import { gaVerder } from "../kern/tocht.js";
import { zet, knop, terugKnop, titelbord, geld, bordje, plekken, tegel, verteller, overslaanKnop, naamkaart } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { maakKring, zittend } from "./vuur/kring.js";
import { stelVoor, praatMet, luisterSamen } from "./vuur/gesprek.js";
import { toonMakker, wilIets } from "./vuur/makker.js";
import { dobbel } from "./vuur/dobbel.js";

registreer("vuur", () => {
  if (!inKamp(save)) return gaVerder();
  if (!makkersOpen(save)) return ga("kamp");
  const G = GEBIED[save.tocht.gebied], K = G.kamp, actief = hier(), wie = PLEKKEN.map((p) => makkerOp(save, p));
  const { wrap, stage, zicht, scherm, ui } = podium(K.bg);
  // verborgen: de camera weet dan dat er verteld wordt (gevecht/regie.js) en blijft rustig
  S.sfeer(K.sfeer); stage.classList.add("verborgen", "kring");
  const borden = {}, kring = maakKring({ stage, zicht, gebied: G.id, wie, bij: zetBorden });
  wie.forEach((id, i) => { borden[id] = bordje(stage, MAKKERS[id].naam.toUpperCase(), [0, 0], () => naar(id), { toets: String(i + 1) }); });
  function zetBorden() { for (const [id, b] of Object.entries(borden)) { const p = kring.boven(id, 158); b.style.left = `${p.x}px`; b.style.top = `${p.y - b.offsetHeight}px`; } }
  const gezicht = (id) => { const c = el("canvas"); portret(c, zittend(lookTegen(MAKKERS[id])), 18); return c.toDataURL(); };
  const beelden = Object.fromEntries(wie.map((id) => [id, gezicht(id)])), rij = plekken(); ui.paneel.append(rij);

  // ---- vertellen: de camera kijkt naar wie er praat, en alles wat je kunt aantikken gaat even weg
  const stil = (aan) => { scherm.classList.toggle("verhaalt", aan); rij.hidden = aan; for (const b of Object.values(borden)) b.hidden = aan; };
  const T = {
    hier: actief,
    async vertel(regels, kaart = null) {
      stil(true); zet(ui.onder);
      const V = verteller(stage, scherm), over = overslaanKnop(() => { V.slaOver(); over.remove(); }), N = kaart && naamkaart(stage, kaart.naam, kaart.rol);
      ui.rechts.prepend(over);
      for (const r of regels) {
        if (!actief() || V.vlug) break;
        kring.kijkNaar(r.wie ?? r.bij); kring.praat(r.wie);
        await V.zeg(r.tekst, r.wie === "jij" ? "Jij" : r.wie ? MAKKERS[r.wie].naam : "");
      }
      kring.stop(); V.weg(); V.stop(); V.el.remove(); over.remove(); N?.weg();
    },
    // jouw antwoord: de knoppen staan onderin. nog: wat je nog eens kunt horen
    async kies(opties, nog) {
      for (;;) {
        scherm.classList.remove("verhaalt");
        const k = await new Promise((klaar) => zet(ui.onder, ...opties.map((o, i) => knop(o.tekst, () => klaar(o.id), { sub: o.sub || null, hoofd: true, klas: "antwoord", toets: String(i + 1) })), knop("Nog eens", () => klaar("nog"), { toets: "3", klas: "antwoord" })));
        if (!actief()) return null;
        if (k !== "nog") return k;
        await T.vertel(nog);
      }
    },
  };
  let bezig = false;
  async function speel(f) {
    if (bezig) return; bezig = true;
    await f(); bezig = false;
    if (actief()) { stil(false); kring.kijkNaar(null); teken(); }
  }

  const naar = (id) => !bezig && toonMakker(scherm, G, PLEKKEN[wie.indexOf(id)], { bij: teken, praat: () => speel(() => praatMet(T, G.id, id)) });
  function teken() {
    if (bezig) return;
    const A = samenOpen(save, G.id) ? samenAan(save, G.id) : null, al = save.band.samen[G.id], gooi = !!save.band.dobbel || magDobbelen(save);
    zet(ui.links, terugKnop(() => ga("kamp")), titelbord("KAMPVUUR", vuurOpen(save, G.id) || !KAMPVUUR[G.id] ? "Tik op een makker" : `Praten kan na ${VANAF} gevechten hier`), geld(save));
    for (const id of wie) borden[id].classList.toggle("tip", wilIets(id, G));
    rij.vul(...wie.map((id, i) => tegel(MAKKERS[id].naam.toUpperCase(), () => naar(id), { beeld: beelden[id], sub: wilIets(id, G) ? "Wil praten" : "", aan: wilIets(id, G), toets: String(i + 1) })));
    zet(ui.onder,
      A ? knop(al ? "Hoor het nog eens" : `${MAKKERS[A.wie[0]].naam} en ${MAKKERS[A.wie[1]].naam}`, () => speel(() => luisterSamen(T, G.id)), { icoon: "vuur", stapel: true, hoofd: !al, titel: `${A.titel}: twee van je makkers praten met elkaar`, toets: "4" }) : null,
      knop("Dobbelen", () => dobbel(scherm, teken), { icoon: "dobbel", stapel: true, uit: !gooi, titel: gooi ? "Dobbelen: één potje, om geld" : "Dobbelen: voor vandaag is het mooi geweest. Ga eerst op pad", toets: "5" }));
  }
  vulMet(app(), wrap); kring.kijkNaar(null); teken();
  bijVertrek(() => S.stil());
  const nieuw = nogOnbekend(save);
  if (nieuw.length) speel(() => stelVoor(T, nieuw));
});
