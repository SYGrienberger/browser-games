import { el, vulMet } from "../../../kern/dom.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { instelling } from "../../../kern/instellingen.js";
import * as S from "../../../kern/geluid.js";
import { praatgolf } from "../spraak/spraak.js";

// Een tekstballon boven iemand die praat (de verkoper …). punt [x, y]: waar het staartje naar wijst,
// in podiumpixels. De ballon blijft binnen het podium en schuift opzij voor een open zijpaneel, zodat
// je de tekst altijd helemaal leest. zeg(tekst, ms) toont hem een tijdje; stil() haalt hem weg.
// Met stem (de belofte van S.zeg) hoor je hem: dan staan er alleen bewegende streepjes in, en de tekst als het niet lukte.
export function tekstballon(stage, [x, y], { breed = 220 } = {}) {
  const b = el("div", { className: "ballon" });
  stage.append(b);
  let t = 0, nr = 0;
  bijVertrek(() => clearTimeout(t));
  function plaats() {
    const S = stage.getBoundingClientRect(), k = S.width / 640 || 1;
    // een paneel dat links over het podium ligt (computer): de ballon komt ernaast
    let min = 6;
    for (const p of document.querySelectorAll(".zijpaneel.links")) {
      const r = p.getBoundingClientRect();
      if (r.width && r.left <= S.left + 40 && r.top < S.bottom && r.bottom > S.top && r.right < S.right - 120) min = Math.max(min, (r.right - S.left) / k + 8);
    }
    b.style.maxWidth = `${Math.min(breed, 634 - min)}px`;
    const w = b.offsetWidth, h = b.offsetHeight;
    const links = Math.max(min, Math.min(634 - w, x - w / 2));
    b.style.left = `${links}px`; b.style.top = `${Math.max(4, y - h - 9)}px`;
    b.style.setProperty("--staart", `${Math.max(12, Math.min(w - 12, x - links))}px`);
  }
  return {
    el: b,
    zeg(tekst, ms = 2200 + tekst.length * 45, stem = null) {
      const mijn = ++nr, hoor = stem && !instelling("ondertitels") && (S.kanSpreken(tekst) || S.kanSpreken(`"${tekst}"`));
      if (hoor) { const g = praatgolf(); g.classList.add("praat"); vulMet(b, g); stem.then((ja) => { if (!ja && mijn === nr) { b.textContent = tekst; plaats(); } }); } else b.textContent = tekst;
      b.classList.add("aan"); plaats();
      clearTimeout(t); t = setTimeout(() => b.classList.remove("aan"), ms);
    },
    stil(ms = 0) { clearTimeout(t); t = setTimeout(() => b.classList.remove("aan"), ms); },
  };
}
