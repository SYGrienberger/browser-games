// Samen overleven, tussen twee golven: je kiest een kracht, je ziet wat de anderen kozen, en hoeveel tijd er nog is. Koos
// iedereen, dan begint de volgende golf vanzelf (de server stuurt "start"). Stoppen mag: wat je haalde, heb je al.
import { KRACHTEN, krachtNamen } from "../../data/modi/krachten.js";
import { knop, chip, chips, lijstrij, kaartje, kaartjes, kaartvoet, menuknoppen, uitlegregel } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function toonTussen({ P, T, v, ik, terug, klokje }) {
  const mijn = T.gekozen[ik], drie = T.keus[ik] ?? [], heb = krachtNamen(T.per[ik]?.krachten);
  const kies = (id) => { S.speel("winst", { vol: 0.5 }); v.kracht(id); };
  const wacht = uitlegregel(""), tik = () => { const s = v.rest(); wacht.textContent = `${mijn ? "Wachten op de rest" : "Kies, anders kiest het lot"}${s == null ? "…" : ` (${s} s)`}`; };
  tik(); klokje(setInterval(tik, 500));
  P.kop(`OP NAAR GOLF ${T.golf + 1}`);
  P.vul(mijn ? null : kaartje({ naam: "Kies een kracht", tekst: "Hij blijft tot jullie verslagen zijn.", inhoud: menuknoppen(...drie.map((id, i) => knop(KRACHTEN[id].naam, () => kies(id), { icoon: KRACHTEN[id].icoon, klas: "vol", sub: KRACHTEN[id].tekst, toets: String(i + 1) }))) }),
    wacht, kaartjes(
      ...T.spelers.map((s) => lijstrij({ tekst: s.naam, sub: `${Math.round(T.per[s.pid].hp * 100)}% leven · ${T.gekozen[s.pid] ? `koos ${KRACHTEN[T.gekozen[s.pid]].naam}` : "kiest nog…"}`, na: s.pid === ik ? chip("jij", "goud") : null })),
      heb.length ? kaartje({ naam: "Jouw krachten", inhoud: chips(...heb.map((t) => chip(t, "goud"))) }) : null,
      kaartvoet(knop("Stoppen", terug, { icoon: "terug", toets: "backspace", titel: "Wat je tot nu toe haalde, houd je" }))));
}
