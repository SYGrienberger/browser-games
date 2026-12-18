// Alle getallen in beeld: van een item (winkel) en van je strijder (strijderscherm, winkel).
// Een nieuwe stat? Zet hem in WAPENS/PANTSER (spel/regels.js) en voeg hier één regel toe.
import { el } from "../kern/dom.js";
import { WAPENS, PANTSER, ZONES, bescherming, beschermingPerZone } from "../spel/regels.js";
import { ITEM, TRAINING, vechtwaarden, heelAan, duurVan, slijt } from "../spel/winkel.js";
import { balk } from "./onderdelen.js";

export const STATNAAM = { hp: "leven", sta: "uithouding", kracht: "kracht", beh: "behendigheid", charisma: "charisma" };
export const pct = (v) => `${Math.round(v * 100)}%`;
const CAT = { speer: "speer", zwaard: "zwaard", knots: "knots", bijl: "bijl", vuist: "vuisten" };
export const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k]}`).join(" · ");
const zonesTekst = (dekt) => Object.entries(dekt).map(([z, v]) => `${ZONES[z].naam.toLowerCase()} ${pct(v)}`).join(", ");

// De balkjes van een wapen.
export function wapenRijen(W) {
  return [
    el("div", { className: "skop", textContent: `${W.schade[0]}–${W.schade[1]} schade · ${W.bereik === 2 ? "lang bereik (2 vakken)" : "kort bereik"} · ${CAT[W.cat]}` }),
    balk("Snij", W.snij, pct(W.snij), "Snijdende schade. Pantser houdt snijwerk goed tegen."),
    balk("Stomp", 1 - W.snij, pct(1 - W.snij), "Stompe schade. Gaat beter door pantser heen."),
    balk("Doorboren", W.door, pct(W.door), "Welk deel van het pantser van de ander niet telt."),
    balk("Pantser breken", W.breek / 6, `${W.breek}`, "Hoeveel het pantser van de ander per treffer slijt."),
    balk("Door schild", W.schild / 0.5, pct(W.schild), "Hoeveel van een blok het wapen alsnog doorslaat."),
    balk("Kritiek", W.krit / 0.2, pct(W.krit), "Kans op een kritieke treffer (×1,6)."),
    balk("Verdoven", W.verdoof / 0.2, pct(W.verdoof), "Kans dat de ander een beurt overslaat."),
  ];
}
// De balkjes van pantser of kleding (d: wat er nog van over is, als je het hebt).
export function pantserRijen(P, d) {
  const r = [el("div", { className: "skop", textContent: `Dekt ${zonesTekst(P.dekt)}` }),
    balk("Tegen snijden", P.snij / 6, `−${P.snij}`, "Zoveel minder schade van een snijdende klap die erop valt."),
    balk("Tegen stomp", P.stomp / 3.5, `−${P.stomp}`, "Zoveel minder schade van een stompe klap die erop valt.")];
  if (P.vast) r.push(el("div", { className: "ibonus sier", textContent: "Kleding: slijt niet" }));
  else r.push(balk("Zit", P.zit, pct(P.zit), "Hoe goed het blijft zitten: minder slijtage per klap."),
    balk("Duurzaam", d == null ? 1 : d / P.duur, d == null ? `${P.duur}` : `${Math.ceil(d)}/${P.duur}`, "Hoeveel klappen het kan hebben. Op 0 valt het eraf."));
  return r;
}

// Alle getallen van een item (wapen, schild, pantser of kleding).
export function itemStats(it, save) {
  const rijen = [];
  if (it.slot === "wapen") rijen.push(...wapenRijen(WAPENS[it.look.id]));
  else if (it.slot === "schild") rijen.push(balk("Blokt", 1 - it.blok, pct(1 - it.blok), "Hoeveel schade het tegenhoudt als je verdedigt."));
  const P = PANTSER[it.look.id];
  if (P && it.slot !== "wapen") rijen.push(...pantserRijen(P, save.bezit.includes(it.id) && slijt(it.id) ? duurVan(save, it.id) : null));
  const b = bonusTekst(it.bonus);
  if (b) rijen.push(el("div", { className: "ibonus", textContent: b }));
  if (!rijen.length && !it.id.startsWith("geen-")) rijen.push(el("div", { className: "ibonus sier", textContent: "Alleen voor de sier" }));
  return el("div", { className: "istats" }, ...rijen);
}

// Alles van je strijder, in blokken (lichaam, wapen, verdediging). straks: een andere uitrusting om mee te vergelijken (▲▼).
export function strijderStats(save, { aan = heelAan(save), straks = null } = {}) {
  const nu = vechtwaarden(save, aan), na = straks ? vechtwaarden(save, straks) : nu;
  const W = WAPENS[na.wapen], b0 = bescherming(nu.stukken), b1 = bescherming(na.stukken);
  const pijl = (a, b, omgekeerd) => { const d = (b - a) * (omgekeerd ? -1 : 1); return d ? el("span", { className: d > 0 ? "beter" : "slechter", textContent: d > 0 ? " ▲" : " ▼" }) : null; };
  const rij = (label, a, b, fmt = (v) => v, omgekeerd = false, uitleg = "") => el("tr", { title: uitleg }, el("td", { textContent: label }), el("td", {}, `${fmt(b)}`, pijl(a, b, omgekeerd)));
  // elk stuk is een eigen tabelletje, zodat ze naast elkaar kunnen staan (kolommen in de CSS)
  const sectie = (t, ...rijen) => el("table", { className: "stattabel" }, el("tr", { className: "sectie" }, el("td", { colSpan: 2, textContent: t })), ...rijen);
  const zones = beschermingPerZone(na.stukken);
  return el("div", { className: "statblokken" },
    sectie("Lichaam",
      rij("Leven", nu.hp, na.hp), rij("Uithouding", nu.sta, na.sta), rij("Kracht", nu.kracht, na.kracht, (v) => v, false, "Elke punt kracht: +0,5 schade per klap"),
      rij("Behendigheid", nu.beh, na.beh, (v) => v, false, "Elke punt: 2% vaker raak en 2% minder vaak geraakt"), rij("Charisma", nu.charisma, na.charisma, (v) => v, false, "Hoe snel het publiek je kant kiest")),
    sectie(`Wapen: ${W.naam}`,
      rij("Schade", WAPENS[nu.wapen].schade[0] + nu.kracht * 0.5, W.schade[0] + na.kracht * 0.5, () => `${W.schade[0] + na.kracht * 0.5}–${W.schade[1] + na.kracht * 0.5}`),
      rij("Bereik", WAPENS[nu.wapen].bereik, W.bereik, (v) => (v === 2 ? "2 vakken" : "1 vak")),
      rij("Snij / stomp", 0, 0, () => `${pct(W.snij)} / ${pct(1 - W.snij)}`), rij("Doorboren", WAPENS[nu.wapen].door, W.door, pct),
      rij("Pantser breken", WAPENS[nu.wapen].breek, W.breek), rij("Door schild", WAPENS[nu.wapen].schild, W.schild, pct),
      rij("Kritiek", WAPENS[nu.wapen].krit, W.krit, pct), rij("Verdoven", WAPENS[nu.wapen].verdoof, W.verdoof, pct)),
    sectie("Verdediging",
      rij("Schild blokt", nu.blok, na.blok, (v) => pct(1 - v), true),
      rij("Gem. tegen snijden", b0.snij, b1.snij, (v) => `−${v}`, false, "Gemiddeld minder schade per snijdende klap, over je hele lichaam"),
      rij("Gem. tegen stomp", b0.stomp, b1.stomp, (v) => `−${v}`, false, "Gemiddeld minder schade per stompe klap"),
      ...Object.entries(ZONES).map(([z, Z]) => rij(`${Z.naam} (${pct(Z.kans)} van de klappen)`, 0, 0, () => `−${zones[z].snij} / −${zones[z].stomp}`))));
}

// Je uitrusting stuk voor stuk, met hoe heel het nog is.
export function uitrustingLijst(save, plaatje) {
  return el("div", { className: "uitlijst" }, ...Object.entries(save.aan).map(([slot, id]) => {
    const it = ITEM[id]; if (!it || id.startsWith("geen-") || it.id === "blootsvoets" || it.id === "bloot") return null;
    const P = PANTSER[it.look.id], d = slijt(id) ? duurVan(save, id) : null;
    const doek = el("canvas", { className: "iplaatje klein" });
    plaatje?.(doek, it);
    return el("div", { className: "uitrij" }, doek, el("div", {}, el("b", { textContent: it.naam }),
      it.slot === "wapen" ? el("small", { textContent: `${WAPENS[it.look.id].schade.join("–")} schade · snij ${pct(WAPENS[it.look.id].snij)} · ${WAPENS[it.look.id].bereik === 2 ? "lang" : "kort"} bereik` })
      : it.slot === "schild" ? el("small", { textContent: `blokt ${pct(1 - it.blok)}` })
      : d != null ? balk(d <= 0 ? "KAPOT" : "Heel", d / P.duur, `${Math.ceil(d)}/${P.duur}`) : el("small", { textContent: P ? `kleding · dekt ${zonesTekst(P.dekt)}` : bonusTekst(it.bonus) || "voor de sier" })));
  }));
}

export const trainingTekst = (save) => TRAINING.map((t) => `${t.naam} ${save.training[t.id] ?? 0}`).join(" · ");
