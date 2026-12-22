// De gekozen speler in het groot op het podium, met een bordje erboven (ranglijst, vrienden). Sleep om te draaien.
//   const B = spelerBord(stage, ui.onder);
//   B.toon(s, { mijn?, regels: ["level 12", …], knoppen: [[tekst, f, opties], …] })   s = null: niemand
//     f: mag async zijn. Geeft hij een tekst terug, dan komt die op het bordje; gooit hij een fout, dan die (rood).
import { el, vulMet } from "../../kern/dom.js";
import { hier, bijVertrek } from "../../kern/schermen.js";
import { figuur, startLoop, GROND } from "../../kern/podium.js";
import { knop, zet, alleenStaand } from "../../ui/onderdelen.js";
import { lookVanSpeler } from "./look.js";

const X = 470;                                    // waar hij staat (podiumpixels)

export function spelerBord(stage, onder) {
  const nogHier = hier(), bord = el("div", { className: "spelerbord", hidden: true });
  bord.style.left = `${X}px`; bord.style.top = `${GROND - 268}px`;
  stage.append(bord);
  let fig = null, sleep = null, wie = null;
  startLoop(() => (fig ? [fig] : []), () => { if (fig && sleep === null) fig.yaw += 0.5; });
  stage.addEventListener("pointerdown", (e) => { sleep = e.clientX; });
  const beweeg = (e) => { if (sleep !== null && fig) { fig.yaw += (e.clientX - sleep) * 0.8; sleep = e.clientX; } }, los = () => (sleep = null);
  addEventListener("pointermove", beweeg); addEventListener("pointerup", los);
  bijVertrek(() => { removeEventListener("pointermove", beweeg); removeEventListener("pointerup", los); });

  function toon(s, { mijn = false, regels = [], knoppen = [] } = {}) {
    // dezelfde speler nog eens (zijn stand is bij): laat hem staan zoals hij stond
    if (fig && s?.pid !== wie) { fig.canvas.remove(); fig.schaduw.remove(); fig = null; }
    wie = s?.pid ?? null; bord.hidden = !s;
    if (!s) return zet(onder);
    if (!fig) try { fig = figuur(stage, lookVanSpeler(s, mijn), X, -25); } catch { /* onbekend uiterlijk */ }
    // liggend op het bordje; staand (telefoon rechtop) is dat te klein: daar onderin
    const berichten = [0, 1].map(() => el("small", { className: "spelerbericht" })), paren = [];
    const meld = (tekst, fout) => { if (nogHier()) for (const b of berichten) { b.textContent = tekst; b.classList.toggle("fout", fout); } };
    const maak = () => knoppen.map(([tekst, f, o], i) => {
      const k = knop(tekst, async () => {
        const uit = (v) => { for (const x of paren[i]) x.disabled = v; };
        uit(true);
        try { const t = await f(); if (t) meld(t, false); else uit(false); }
        catch (e) { meld(e.message, true); uit(false); }
      }, { stapel: true, ...o });
      (paren[i] ??= []).push(k);
      return k;
    });
    vulMet(bord, el("b", { textContent: s.naam }), ...regels.map((t) => el("small", { textContent: t })), knoppen.length ? el("div", { className: "spelerknoppen liggend" }, ...maak()) : null, berichten[0]);
    zet(onder, ...maak().map(alleenStaand), knoppen.length ? alleenStaand(berichten[1]) : null);
  }
  return { toon };
}
