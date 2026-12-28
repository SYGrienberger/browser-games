// De verteller: je hoort hem. Onderin zie je dan alleen dat er iemand praat; zonder opname, zonder geluid of met
// "Tekst bij stemmen" aan staat de tekst er, letter voor letter. Tik, spatie of enter maakt de regel af of gaat door;
// anders gaat hij verder zodra de stem klaar is (of na een leestijd). Regels die met " beginnen zijn een personage.
import { el, wait } from "../../../kern/dom.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { instelling, opWijziging } from "../../../kern/instellingen.js";
import * as S from "../../../kern/geluid.js";
import { praatgolf, leesMee } from "../spraak/spraak.js";

// wie midden in een zin om de tekst vraagt, ziet hem meteen
opWijziging((k, aan) => { if (k === "ondertitels" && aan) for (const e of document.querySelectorAll(".verteller.gesproken")) e.classList.remove("gesproken"); });

export function verteller(stage, wrap) {
  const tekst = el("span"), pijl = el("i"), wie = el("b"), golf = praatgolf(); golf.classList.add("praat");
  const box = el("div", { className: "verteller" }, el("div", { className: "vstem" }, golf, wie, leesMee()), el("p", {}, tekst, pijl));
  stage.append(box);
  let verder = null;
  const tik = () => verder?.();
  wrap.addEventListener("click", tik);
  const toets = (e) => { if ((e.key === " " || e.key === "Enter") && verder) { e.preventDefault(); tik(); } };
  addEventListener("keydown", toets);
  const V = {
    el: box,
    vlug: false,
    bij: null,                                             // (regel) → [[plek, wat dan]]: er gebeurt iets bij een stukje van de zin (kern/ruimte/script.js)
    // naam: wie er praat (staat bij de streepjes)
    async zeg(r, naam = "") {
      if (V.vlug || !box.isConnected) return;
      box.classList.add("aan"); box.classList.toggle("stem2", r.startsWith('"')); pijl.style.visibility = "hidden";
      wie.textContent = naam; box.classList.toggle("gesproken", S.kanSpreken(r) && !instelling("ondertitels"));
      let af = false; verder = () => (af = true);
      const stem = S.zeg(r); stem.then((ja) => { if (!ja && tekst.isConnected) box.classList.remove("gesproken"); });
      const wat = (V.bij?.(r) ?? []).sort((a, b) => a[0] - b[0]), tot = (i) => { while (wat.length && wat[0][0] <= i && !V.vlug) wat.shift()[1](); };
      for (let i = 1; i <= r.length && !af && !V.vlug; i++) { tekst.textContent = r.slice(0, i); tot(i); await wait(r[i - 1] === "…" || r[i - 1] === "." ? 160 : 34); }
      tot(r.length); tekst.textContent = r; pijl.style.visibility = "";
      if (!V.vlug) {
        await new Promise((res) => {
          let t; const door = () => { clearTimeout(t); res(); };
          verder = door; V.sneller = door;
          t = setTimeout(() => { if (!S.praat()) door(); }, 1500 + r.length * 45);
          stem.then((ja) => { if (ja) { clearTimeout(t); t = setTimeout(door, 450); } });
        });
      }
      S.stil();
      verder = null;
    },
    weg() { box.classList.remove("aan"); },
    stop() { wrap.removeEventListener("click", tik); removeEventListener("keydown", toets); },
    slaOver() { V.vlug = true; S.stil(); V.sneller?.(); },
  };
  bijVertrek(() => { V.vlug = true; V.stop(); S.stil(); });
  return V;
}
