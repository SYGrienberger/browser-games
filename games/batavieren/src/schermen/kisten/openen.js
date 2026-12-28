// Een kist gaat open: de kaart over het scherm. Eerst rammelt de kist (de server loot), dan vliegt het deksel
// eraf met licht in de kleur van de vondst, en dan zie je wat erin
// zat: hoe zeldzaam, wat het doet en wat er verandert als je het aantrekt.
import { confetti, menukaart, menuknoppen, plakvoet, kistbeeld, detail, detailtekst, uitlegregel, chip, knop } from "../../ui/onderdelen.js";
import { itemStats, soortTekst, verschil, eisChip, eerstTekst } from "../../ui/stats.js";
import { itemPlaatje } from "../../ui/strijder.js";
import { KISTEN } from "../../data/kisten.js";
import { itemVan, zeldzaamVan } from "../../spel/inventaris.js";
import { eisMist } from "../../spel/level.js";
import { weger } from "../../ui/stats/weegt.js";
import { wait } from "../../kern/dom.js";
import { stilBeeld } from "../../ui/telop.js";
import { save } from "../../kern/opslag.js";
import { handel, vraag, Nee } from "../../kern/handel.js";
import { scheidsrechter } from "../../kern/scheidsrechter.js";
import * as S from "../../kern/geluid.js";

const SPANNING = 900;      // zo lang rammelt hij minstens (ms)
const OPEN_MS = 750;      // zo lang duurt het openspringen (kistbeeld.css: kdeksel)

// bij(): je tas of je kisten zijn veranderd; juich(): er zat iets bijzonders in
// Een kist van de koopman (schermen/koopman.js) geeft zelf mee: D (naam en kleuren), haal() (de server loot), nogEen() en mis.
export function openKaart({ scherm, stage, soort, bij, juich, D = KISTEN[soort], haal = () => vraag("open", { kist: soort }),
  nogEen = () => (save.kisten.includes(soort) ? "Volgende kist" : null), mis = "Dat lukte niet. Je kist is er nog: probeer het zo nog eens." }) {
  const L = menukaart(scherm, D.naam.toUpperCase());
  let dicht = false;
  L.bijSluiten(() => { dicht = true; });

  async function open() {
    L.vul(kistbeeld({ kleuren: D.kleuren, maat: "groot", schud: true }));
    S.speel("ritsel", { vol: 0.6 });
    try {
      // eerst de uitslag van je laatste gevecht: misschien verdiende je de kist daarmee
      const [r] = await Promise.all([scheidsrechter.inhalen().then(() => haal()), wait(SPANNING)]);
      bij();
      if (dicht) return;
      if (!stilBeeld()) {
        L.vul(kistbeeld({ kleuren: D.kleuren, maat: "groot", open: zeldzaamVan(r.exemplaar).kleur }));
        S.speel("inslag", { vol: 0.35 });
        await wait(OPEN_MS);
      }
      if (!dicht) toon(r.exemplaar);
    } catch (e) {
      bij();
      if (!dicht) L.vul(kistbeeld({ kleuren: D.kleuren, maat: "groot" }), uitlegregel(e instanceof Nee ? e.message : mis), menuknoppen(knop("Sluiten", L.sluit, { toets: "enter" })));
    }
  }

  function toon(x) {
    const it = itemVan(x), z = zeldzaamVan(x), mist = eisMist(save, it.eis), nog = nogEen();
    S.speel(z.mods > 1 ? "juich" : "munten", { vol: 0.6 });
    if (z.mods > 1) { juich(); confetti(stage, [z.kleur, "#fff", "#e8b830"], z.mods * 30); }
    const beeld = itemPlaatje(save)(x, { maat: "groot", snel: 1.6 });
    const trekAan = () => { handel("draag", { slot: it.slot, ref: x.uid }); S.speel("ritsel", { vol: 0.5 }); bij(); L.sluit(); };
    L.vul(
      detail({ naam: it.naam, kleur: z.kleur, sub: soortTekst(x), beeld, chips: [weger(save)(x) > 0 ? chip("Beter dan wat je draagt", "groen") : null, eisChip(it.eis, mist)] },
        verschil(save, { ...save.aan, [it.slot]: x.uid }),
        itemStats(x, save),
        it.buit && it.tekst ? detailtekst(it.tekst) : null),
      plakvoet(null,
        mist.length ? knop(eerstTekst(mist), null, { uit: true, stapel: true }) : knop("Aantrekken", trekAan, { hoofd: !nog, icoon: "helm", stapel: true, toets: nog ? "a" : "enter" }),
        nog ? knop(nog, open, { hoofd: true, icoon: "kist", stapel: true, toets: "enter" }) : null,
        knop("In je tas", L.sluit, { icoon: "kopie", stapel: true, toets: "b" })));
    if (!stilBeeld()) beeld.animate([{ transform: "scale(0.2) rotate(-20deg)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1, offset: 0.6 }, { transform: "none" }], { duration: 450, easing: "ease-out" });
  }
  open();
}
