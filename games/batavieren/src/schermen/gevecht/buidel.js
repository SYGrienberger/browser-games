// Je buidel in een gevecht: één knop (BUIDEL, bij Overig), en een kaart met de dranken en runenstenen die je bij je hebt.
// Wat je kiest is een gewone zet: "buidel:<id>" (spel/strijd/buidel.js).
import { BUIDEL, TRAPNAAM } from "../../data/buidel.js";
import { icoon } from "../../ui/pixel.js";
import { menukaart, menuknoppen, knop, lijstrij, kader } from "../../ui/onderdelen.js";

const VOOR = "buidel:";
const inhoud = (o) => Object.entries(o).filter(([k]) => k.startsWith(VOOR));
// de knop zelf, als optie voor de HUD en het pult; null: je hebt niets
export function buidelOptie(o) {
  const l = inhoud(o); if (!l.length) return null;
  const kan = l.some(([, x]) => x.mag);
  return { mag: kan, waarom: kan ? null : l[0][1].waarom, heeft: l.reduce((n, [, x]) => n + x.heeft, 0) };
}
export function openBuidel(scherm, o, kies) {
  const L = menukaart(scherm, "JE BUIDEL",
    kader(null, ...inhoud(o).map(([k, x], i) => { const X = BUIDEL[x.buidel];
      return lijstrij({ voor: icoon(X.icoon, 2, { map: X.map }), tekst: X.kort, sub: x.mag ? X.tekst : `${x.waarom}.`, na: [X.soort ? TRAPNAAM[X.trap] : null, x.heeft > 1 ? `${x.heeft}×` : null].filter(Boolean).join(" · ") || null, onclick: x.mag ? () => { L.sluit(); kies(k); } : null, toets: x.mag ? String(i + 1) : null }); })),
    menuknoppen(knop("Toch niet", () => L.sluit(), { toets: "backspace" })));
}
