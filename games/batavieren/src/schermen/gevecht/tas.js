// Je tasje in een gevecht: één knop (TASJE), en een kaart met alles wat je kunt opmaken: je gewone geneesdrank, je andere dranken
// en je runenstenen. Wat je kiest is een gewone zet: "drink" (spel/strijd/acties.js) of "buidel:<id>" (spel/strijd/buidel.js).
import { BUIDEL, DRANKEN, TRAPNAAM } from "../../data/buidel.js";
import { icoon } from "../../ui/pixel.js";
import { menukaart, menuknoppen, knop, lijstrij, kader } from "../../ui/onderdelen.js";

const VOOR = "buidel:";
const inhoud = (o) => [...(o.drink?.heeft > 0 ? [["drink", o.drink]] : []), ...Object.entries(o).filter(([k]) => k.startsWith(VOOR))];
const wat = (x) => (x.buidel ? BUIDEL[x.buidel] : { icoon: "fles", kort: DRANKEN.heel.naam, soort: "heel", trap: 0, tekst: `+${x.hp} leven.` });
// de knop zelf, als optie voor de HUD en het pult; null: hier heb je geen tasje (raid, tweegevecht).
// mag: er zit iets in, dus je kunt erin kijken; kan: je kunt nu iets pakken; over: zoveel beurten wachten
export function tasOptie(o) {
  const l = inhoud(o); if (!l.length && !o.drink) return null;
  return { mag: l.length > 0, waarom: "Je tasje is leeg", kan: l.some(([, x]) => x.mag), over: o.drink?.over ?? 0, heeft: l.reduce((n, [, x]) => n + x.heeft, 0) };
}
export function openTas(scherm, o, kies) {
  const L = menukaart(scherm, "JE TASJE",
    kader(null, ...inhoud(o).map(([k, x], i) => { const X = wat(x), nr = i < 9 ? String(i + 1) : null;
      return lijstrij({ voor: icoon(X.icoon, 2, { map: X.map ?? {} }), tekst: X.kort, sub: x.mag ? X.tekst : `${x.waarom}.`, na: [X.soort ? TRAPNAAM[X.trap] : null, x.heeft > 1 ? `${x.heeft}×` : null].filter(Boolean).join(" · ") || null, onclick: x.mag ? () => { L.sluit(); kies(k); } : null, toets: x.mag ? nr : null }); })),
    menuknoppen(knop("Toch niet", () => L.sluit(), { toets: "backspace" })));
}
