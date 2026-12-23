// De balkjes en korte teksten van wapens, afstandswapens en pantser (voor ui/stats.js).
import { el } from "../../kern/dom.js";
import { ZONES, SOORTEN, MAX_WEER, vaardighedenVan, munitieTekst } from "../../spel/regels.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { balk, bonusregel } from "../onderdelen.js";

export const pct = (v) => `${Math.round(v * 100)}%`;
export const CAT = { speer: "speer", zwaard: "zwaard", knots: "knots", bijl: "bijl", vuist: "vuisten", boog: "boog", kruisboog: "kruisboog", slinger: "slinger", stokslinger: "stokslinger", werp: "werpen" };
export const delenTekst = (delen) => Object.entries(delen).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${SOORTEN[k]?.kort.toLowerCase() ?? k} ${pct(v)}`).join(" · ");
export const zonesTekst = (dekt) => Object.entries(dekt).map(([z, v]) => `${ZONES[z].naam.toLowerCase()} ${pct(v)}`).join(", ");

// Wat een klap of schot van dit wapen doet.
const klapRijen = (W) => [
    ...Object.entries(SOORTEN).filter(([k]) => W.delen[k]).map(([k, S]) => balk(S.naam, W.delen[k], pct(W.delen[k]), `Deel van de klap: ${S.uitleg}`)),
    balk("Door pantser", W.door, pct(W.door), "Welk deel van het pantser van de ander niet telt."),
    balk("Pantser breken", W.breek / 2.8, `×${String(W.breek).replace(".", ",")}`, "Hoe hard een treffer het pantser van de ander sloopt (× de schade, van zijn stevigheid af)."),
    balk("Door schild", W.schild / 0.5, pct(W.schild), "Hoeveel van een blok het wapen alsnog doorslaat."),
    balk("Kritiek", W.krit / 0.2, pct(W.krit), "Kans op een kritieke treffer (×1,6)."),
    balk("Verdoven", W.verdoof / 0.2, pct(W.verdoof), "Kans dat de ander een beurt overslaat."),
];
// De balkjes van een wapen.
export function wapenRijen(W) {
  return [
    el("div", { className: "skop", textContent: `${W.schade[0]}–${W.schade[1]} schade · ${W.bereik === 2 ? "lang bereik (2 vakken)" : "kort bereik"} · ${CAT[W.cat]}` }),
    // wat je met dit wapen extra kunt (spel/vaardigheden.js)
    ...vaardighedenVan(W).map((id) => VAARDIGHEDEN[id]).filter(Boolean).map((V) => bonusregel(`${V.naam}: ${V.uitleg}`, "", { icoon: V.icoon ?? "bliksem", uitleg: V.uitleg })),
    ...klapRijen(W),
  ];
}
// De balkjes van een afstandswapen: hoeveel je er per gevecht hebt staat voorop.
export const schietRijen = (W) => [
  el("div", { className: "skop", textContent: `${W.schade[0]}–${W.schade[1]} schade · tot ${W.bereik} vakken ver · ${CAT[W.cat]}` }),
  bonusregel(`${munitieTekst(W)} per gevecht`, "kenmerk", { icoon: "pijl", uitleg: "Na elk gevecht raap je ze weer op" }),
  W.herladen ? bonusregel("Na elk schot een beurt spannen", "sier") : null,
  ...klapRijen(W),
].filter(Boolean);
// De balkjes van pantser of kleding.
export function pantserRijen(P) {
  const r = [el("div", { className: "skop", textContent: `Dekt ${zonesTekst(P.dekt)}` }),
    // bijzondere soorten (vuur) alleen als het er iets tegen doet
    ...Object.entries(SOORTEN).filter(([k, S]) => !S.bijzonder || P.weer[k] > 0).map(([k, S]) => balk(`Tegen ${S.kort.toLowerCase()}`, Math.min(MAX_WEER, P.weer[k] ?? 0) / MAX_WEER, pct(Math.min(MAX_WEER, P.weer[k] ?? 0)), `Zoveel procent van een klap die ${S.naam.toLowerCase()} is, houdt het tegen (op de plekken die het dekt).`))];
  if (P.vast) r.push(bonusregel("Kleding: houdt altijd een beetje tegen", "sier"));
  else r.push(balk("Stevigheid", P.houdt / 60, `${P.houdt}`, "Elke treffer haalt er schade × het breken van het wapen af; op 0 ligt het eraf. Na het gevecht is het weer heel."));
  return r;
}

