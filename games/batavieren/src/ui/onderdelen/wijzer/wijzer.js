// Een tip met een ring om de knop waar hij over gaat. Hij houdt niets tegen: het spel gaat gewoon door.
// bij(): het element (mag steeds een ander zijn; null = even niet te zien). oke(gedrukt): de speler tikte op
// Oké, of (gedrukt) op de knop zelf. uit(): geen tips meer. kant: "links" als hij er liefst naast staat.
// blijf: hij gaat niet weg als je op de knop drukt. hoog(): staat er een getal, dan hangt hij op die hoogte in
// het midden (staand in een gevecht: anders ligt hij over andere knoppen) en wijst alleen de ring.
import { el } from "../../../kern/dom.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { drukknop } from "../knop/knop.js";

const RAND = 8;
export function wijzer({ tekst, bij, oke = null, uit = null, kant = null, blijf = false, hoog = null }) {
  const ring = el("div", { className: "wijsring" }), knoppen = el("div", { className: "wijsknoppen" });
  if (uit) knoppen.append(drukknop({ klas: "wijsuit", onclick: () => { weg(); uit(); } }, "Geen tips meer"));
  if (oke) knoppen.append(drukknop({ klas: "wijsoke", toets: "x", onclick: () => { weg(); oke(false); } }, "Oké"));
  const e = el("div", { className: "wijzer" }, el("p", { textContent: tekst }), oke || uit ? knoppen : null);
  function zet() {
    const d = bij(), r = d?.isConnected ? d.getBoundingClientRect() : null, zie = !!r?.width && !document.querySelector(".overlaag");
    e.hidden = ring.hidden = !zie; if (!zie) return;
    Object.assign(ring.style, { left: `${r.left - 4}px`, top: `${r.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
    const top = hoog?.() ?? null;
    const b = e.offsetWidth, h = e.offsetHeight, W = innerWidth, H = innerHeight, klem = (x, max) => Math.max(RAND, Math.min(max - RAND, x));
    const naast = kant === "links" && r.left - b - 14 >= RAND, boven = r.top - h - 14 >= RAND;
    if (top != null) { Object.assign(e.style, { left: `${(W - b) / 2}px`, top: `${top}px` }); e.dataset.kant = "los"; return; }
    const x = klem(naast ? r.left - b - 14 : r.left + r.width / 2 - b / 2, W - b), y = klem(naast ? r.top + r.height / 2 - h / 2 : boven ? r.top - h - 14 : r.bottom + 14, H - h);
    Object.assign(e.style, { left: `${x}px`, top: `${y}px` });
    e.dataset.kant = naast ? "links" : boven ? "boven" : "onder";
    e.style.setProperty("--punt", `${naast ? r.top + r.height / 2 - y : Math.max(14, Math.min(b - 14, r.left + r.width / 2 - x))}px`);
  }
  const tik = (t) => { if (bij()?.contains(t.target)) { weg(); oke?.(true); } };
  const klok = setInterval(zet, 120);
  function weg() { clearInterval(klok); removeEventListener("click", tik, true); e.remove(); ring.remove(); }
  for (const t of ["click", "pointerdown"]) e.addEventListener(t, (x) => x.stopPropagation());
  if (!blijf) addEventListener("click", tik, true);
  bijVertrek(weg);
  document.body.append(ring, e); zet();
  return { el: e, weg };
}
