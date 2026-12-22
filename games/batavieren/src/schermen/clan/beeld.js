// Het dorp op het podium: het 3D-beeld (spel/dorp.js), een bordje bij elk gebouw, en staand (waar de bordjes te
// klein zijn) dezelfde gebouwen als tegels onder het beeld.
//   const B = dorpsbeeld(stage, ui, kies)   kies(wat): er wordt een gebouw aangetikt
//   B.toon({ dorp, bouw, wapen })           tekent het dorp zoals het nu is
//   B.richt(wat, paneel)                    schuift het beeld zodat dit gebouw naast het paneel links staat
//   B.namen(aan)                            de bordjes en tegels
import { el } from "../../kern/dom.js";
import { bijVertrek } from "../../kern/schermen.js";
import { isStaand } from "../../kern/app.js";
import { kleurenVan } from "../../kern/clan.js";
import { bouwDorp, dorpsRenderer, PLEK, PX, DORP_B } from "../../spel/dorp.js";
import { GEBOUWEN } from "../../data/clandorp.js";
import { bordje, tegel, plekken } from "../../ui/onderdelen.js";

const KORT = { hal: "HAL", handelspost: "HANDEL", oefenveld: "OEFENVELD", voorraad: "VOORRAAD" };
const HOOG = { hal: 176, handelspost: 212, oefenveld: 212, voorraad: 178 };        // y van de bordjes, boven de daken
const NAAST = 470;                                // daar staat het gekozen gebouw als er links een paneel is
const X = (wat) => DORP_B / 2 + PLEK[wat][0] * PX;
let R = null;

export function dorpsbeeld(stage, ui, kies) {
  const veld = el("div", { className: "dorpveld" }), doek = el("canvas", { className: "dorpdoek" });
  veld.append(doek); stage.append(veld);
  const wie = Object.keys(PLEK), borden = Object.fromEntries(wie.map((w, i) => [w, bordje(veld, KORT[w], [X(w), HOOG[w]], () => kies(w), { toets: "asdf"[i] })]));
  const rij = plekken(); ui.paneel.append(rij);
  const achter = stage.querySelector("img");
  let C = null, gekozen = null, schuif = 0, namen = false, open = false;

  // het dorp met de achtergrond als plaatje, voor de tegels
  const foto = () => {
    const c = el("canvas", { width: 640, height: 360 }), g = c.getContext("2d");
    if (achter.naturalWidth) g.drawImage(achter, 0, 0, 640, 360);
    g.drawImage(doek, 0, doek.offsetTop || 26); return c.toDataURL();
  };
  function tegels() {
    if (!namen || !C || !isStaand()) return rij.vul();
    const beeld = foto();
    rij.vul(...wie.map((w) => tegel(GEBOUWEN[w].naam.toUpperCase(), () => kies(w), { beeld, focus: [X(w), 252], sub: C.bouw?.wat === w ? "Wordt gebouwd" : C.dorp[w] ? `Niveau ${C.dorp[w]}` : "Nog niet gebouwd" })));
  }
  achter.addEventListener("load", tegels);
  const draai = () => { zetSchuif(); tegels(); };
  addEventListener("resize", draai); bijVertrek(() => removeEventListener("resize", draai));
  function zetSchuif() { veld.style.transform = `translateX(${isStaand() ? 0 : schuif}px)`; }
  // met een paneel open is er alleen plek voor het bordje van het gekozen gebouw
  const zetBorden = () => { for (const w of wie) { borden[w].hidden = !namen || (open && w !== gekozen); borden[w].classList.toggle("on", open && w === gekozen); } };

  return {
    toon(clan) {
      C = clan; R ??= dorpsRenderer();
      R.draw(bouwDorp({ dorp: C.dorp, bouw: C.bouw, kleuren: kleurenVan(C.wapen).kleuren }), doek);
      for (const w of wie) borden[w].firstChild.textContent = `${KORT[w]} ${C.dorp[w] || "–"}`;
      tegels();
    },
    richt(wat, paneel) {
      gekozen = wat; schuif = paneel && wat ? NAAST - X(wat) : 0; zetSchuif();
      open = paneel; zetBorden();
    },
    namen(aan) { namen = aan; zetBorden(); tegels(); },
  };
}
