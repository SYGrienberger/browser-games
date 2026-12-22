import { el, klassen } from "../../../kern/dom.js";

// Een ballon boven het hoofd van een strijder, die met hem meeloopt: wat hij roept, of wat hij van plan
// is (denk: true, met een bolletje eronder). Geeft { el, zeg(tekst), op(x, y, [van, tot]), weg }: op()
// zet hem in de wereld, en houdt hem binnen het beeld als je van en tot meegeeft.
export function kopballon(wereld, tekst = "", { denk = false, klas = "" } = {}) {
  const e = el("div", { className: klassen(denk ? "voornemen" : "kreet", klas), textContent: tekst });
  wereld.append(e);
  return {
    el: e,
    zeg(t) { e.style.display = t ? "" : "none"; if (t && e.textContent !== t) e.textContent = t; },
    op(x, y, beeld = null) {
      const w = e.offsetWidth / 2 + 6;
      e.style.left = `${beeld ? Math.max(beeld[0] + w, Math.min(beeld[1] - w, x)) : x}px`; e.style.top = `${y}px`;
    },
    weg: () => e.remove(),
  };
}
