// Alle getallen in beeld: van een item (winkel) en van je strijder (strijderscherm, winkel).
// Een nieuwe stat? Zet hem in WAPENS/PANTSER (spel/regels.js) en voeg hier één regel toe.
import { el } from "../kern/dom.js";
import { WAPENS, ZONES, SOORTEN, bescherming, beschermingPerZone, munitieTekst, SCHIET } from "../spel/regels.js";
import { vechtwaarden, heelAan, nrNu } from "../spel/winkel.js";
import { STATS, STAT_IDS, levelNu, puntenIn, eisTekst } from "../spel/level.js";
import { MODS } from "../spel/mods.js";
import { aanpassingTekst, kenmerkenVan, kostMaal } from "../spel/kenmerken.js";
import { exemplaar, itemVan, waarden, isLeeg, zeldzaamVan } from "../spel/inventaris.js";
import { extrasVan } from "../spel/extras.js";
import { icoon } from "./pixel.js";
import { setBlok, gedragenSets } from "./stats/sets.js";
import { STATNAAM } from "./stats/beter.js";
import { oudTekst, OUD_UITLEG } from "./stats/oud.js";
import { pct, CAT, delenTekst, zonesTekst, wapenRijen, schietRijen, pantserRijen } from "./stats/rijen.js";
import { balk, chip, bonusregel, stattabel, stattabellen } from "./onderdelen.js";

export { STATNAAM };
export const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k]}`).join(" · ");

// Alle getallen van een exemplaar (of een item uit de catalogus): wapen, schild, pantser of kleding.
export function itemStats(x, save) {
  if (!x?.basis) x = exemplaar(save, x?.id);           // een item uit de catalogus
  const it = itemVan(x), w = waarden(x), rijen = [], oud = oudTekst(x, save);
  if (oud) rijen.push(bonusregel(oud, "oud", { icoon: "hamer", uitleg: OUD_UITLEG }));
  if (w.wapen) rijen.push(...(it.slot === "afstand" ? schietRijen : wapenRijen)(w.wapen));
  else if (it.slot === "schild") rijen.push(balk("Blokt", 1 - w.blok, pct(1 - w.blok), "Hoeveel schade het tegenhoudt als je verdedigt."));
  if (w.pantser) rijen.push(...pantserRijen(w.pantser));
  const b = bonusTekst(w.bonus);
  if (b) rijen.push(bonusregel(b));
  // aanpassingen per kenmerk (spel/kenmerken.js): "Rennen kost 15% minder"
  for (const a of w.aanpassingen ?? []) if (!a.extra) rijen.push(bonusregel(aanpassingTekst(a), "kenmerk"));
  // betoveringen (spel/mods.js)
  for (const m of w.mods) if (m === it.kunst) rijen.push(bonusregel(`Eigen truc: ${MODS[m.id].naam}. Dit doet hij: ${MODS[m.id].tekst(m)}`, "", { icoon: "ster" }));
    else if (MODS[m.id] && !m.extra) rijen.push(bonusregel(`✦ ${MODS[m.id].naam}: ${MODS[m.id].tekst(m)}`, "kenmerk"));
  // wat je bij de smid koos (spel/extras.js)
  for (const E of extrasVan(x)) rijen.push(bonusregel(`Lv ${E.lv}, ${E.naam}: ${E.tekst}`, "", { icoon: E.icoon }));
  if (!rijen.length && !isLeeg(it.id)) rijen.push(bonusregel("Alleen voor de sier", "sier"));
  if (it.set) rijen.push(setBlok(it.set, save?.aan ?? {}));
  return el("div", { className: "istats" }, ...rijen);
}

// Wat er verandert als je dit aantrekt (winkel en tas): alleen wat beter (▲) of slechter (▼) wordt, als
// chips. aan: hoe save.aan er dan uitziet.
export function verschil(save, aan) {
  const rijen = [...strijderStats(save, { straks: heelAan(save, aan) }).querySelectorAll("tr")].filter((tr) => tr.querySelector(".beter, .slechter"));
  if (!rijen.length) return el("div", { className: "verschil leeg", textContent: "Verandert niks aan je getallen." });
  return el("div", { className: "verschil" }, rijen.map((tr) => {
    const [l, w] = tr.cells, beter = !!w.querySelector(".beter");
    return el("span", { className: beter ? "beter" : "slechter", title: tr.title }, `${beter ? "▲" : "▼"} ${l.textContent.replace(/ \(.*\)$/, "")} `, el("b", { textContent: w.firstChild.textContent }));
  }));
}
// Een eis op uitrusting (spel/level.js): het label, en de tekst voor een knop die nog niet mag.
export const eisChip = (eis, mist) => (eis ? chip(`vanaf ${eisTekst(eis)}`, mist.length ? "rood" : "groen", "Zoveel punten heb je in die stat nodig om dit te dragen (training)") : null);
export const eerstTekst = (mist) => (mist.length ? `Eerst ${mist.map((m) => `${m.naam} ${m.nodig}`).join(" en ")}` : null);

// Een stukje geschiedenis bij een item (data/geschiedenis.js).
export const historie = (it) => (it?.geschiedenis ? el("p", { className: "historie" }, icoon("rol", 2), el("span", { textContent: it.geschiedenis })) : null);
// Het level van een ding: 1, en een erbij voor elke stap bij de smid of kleermaakster (niveau.js).
export const lvVan = (x) => (x?.niveau ?? 0) + 1;
export const lvTekst = (x) => `Lv ${lvVan(x)}`;
// Wat het soort ding is: "Zeldzaam · Wapen (speer) · Lv 3".
const SOORTNAAM = { wapen: "Wapen", afstand: "Afstandswapen", schild: "Schild", helm: "Helm", pantser: "Borstpantser", armen: "Armen", benen: "Benen", boven: "Bovenkleding", onder: "Broek", schoenen: "Schoenen", mantel: "Mantel", sieraad: "Sieraad" };
export const soortTekst = (x) => { const it = itemVan(x), w = waarden(x); return [zeldzaamVan(x).naam, `${SOORTNAAM[it.slot]}${w.wapen ? ` (${CAT[w.wapen.cat]})` : ""}`, isLeeg(it.id) ? "" : lvTekst(x)].filter(Boolean).join(" · "); };
// De belangrijkste waarde van een exemplaar, kort, met een icoontje (tegels in de inventaris).
const STATICOON = { hp: "hart", sta: "bliksem", kracht: "vuist", beh: "voet", charisma: "blij", spreuk: "vuur" };
export function kernWaarde(x) {
  const it = itemVan(x), w = waarden(x), r = (v) => Math.round(v * 10) / 10;
  const gem = (P) => pct(["snij", "doorboor", "stomp"].reduce((a, k) => a + (P.weer[k] ?? 0), 0) / 3);
  if (w.wapen) return { icoon: it.slot === "afstand" ? "pijl" : "zwaard", tekst: `${w.wapen.schade[0]}-${w.wapen.schade[1]}`, uitleg: "schade" };
  if (it.slot === "schild" && !isLeeg(it.id)) return { icoon: "schild", tekst: pct(1 - w.blok), uitleg: "blokt" };
  if (w.pantser && !w.pantser.vast) return { icoon: "pantser", tekst: `${gem(w.pantser)}`, uitleg: "gemiddelde bescherming" };
  const [k, v] = Object.entries(w.bonus)[0] ?? [];
  if (k) return { icoon: STATICOON[k], tekst: `${v > 0 ? "+" : ""}${v}`, uitleg: STATNAAM[k] };
  if (w.pantser) return { icoon: "pantser", tekst: `${gem(w.pantser)}`, uitleg: "gemiddelde bescherming" };
  return null;
}

// Alles van je strijder, in blokken (lichaam, wapen, verdediging). straks: een andere uitrusting om mee te vergelijken (▲▼).
export function strijderStats(save, { aan = heelAan(save), straks = null } = {}) {
  const nu = vechtwaarden(save, aan, nrNu(save)), na = straks ? vechtwaarden(save, straks, nrNu(save)) : nu;
  const W0 = nu.W ?? WAPENS[nu.wapen], W = na.W ?? WAPENS[na.wapen], b0 = bescherming(nu.stukken), b1 = bescherming(na.stukken);
  // beter (▲) of slechter (▼) dan nu; omgekeerd: minder is beter
  const rij = (label, a, b, fmt = (v) => v, omgekeerd = false, uitleg = "") => [label, fmt(b), { uitleg, beter: a === b ? null : b > a !== omgekeerd }];
  const sectie = (t, ...rijen) => stattabel(t, rijen);
  const zones = beschermingPerZone(na.stukken);
  return stattabellen(
    ...gedragenSets(straks ?? aan),
    sectie("Lichaam",
      rij("Leven", nu.hp, na.hp), rij("Uithouding", nu.sta, na.sta), rij("Kracht", nu.kracht, na.kracht, (v) => v, false, "Elke punt kracht: +0,5 schade per klap"),
      rij("Behendigheid", nu.beh, na.beh, (v) => v, false, "Elke punt: 2% vaker raak en 2% minder vaak geraakt"), rij("Charisma", nu.charisma, na.charisma, (v) => v, false, "Hoe snel het publiek je kant kiest"),
      ...(nu.spreuk || na.spreuk ? [rij("Spreukkracht", nu.spreuk, na.spreuk, (v) => v, false, "Elke punt: 1% sterkere spreuken, ook als ze genezen of vergiftigen")] : [])),
    // wat je acties kosten, met je uitrusting en punten (alleen wat afwijkt van gewoon)
    ...(() => {
      const KOST = [["Rennen", "renvooruit"], ["Lopen", "vooruit"], ["Snel", "snel"], ["Zwaar", "zwaar"], ["Schoppen", "schop"]];
      const r = KOST.filter(([, t]) => kostMaal(nu, kenmerkenVan(t)) !== 1 || kostMaal(na, kenmerkenVan(t)) !== 1)
        .map(([l, t]) => rij(`${l} kost`, kostMaal(nu, kenmerkenVan(t)), kostMaal(na, kenmerkenVan(t)), (v) => pct(v), true, "Hoeveel uithouding, vergeleken met gewoon"));
      return r.length ? [sectie("Acties", ...r)] : [];
    })(),
    sectie(`Wapen: ${W.naam}`,
      rij("Schade", W0.schade[0] + nu.kracht * 0.5, W.schade[0] + na.kracht * 0.5, () => `${W.schade[0] + na.kracht * 0.5}–${W.schade[1] + na.kracht * 0.5}`),
      rij("Bereik", W0.bereik, W.bereik, (v) => (v === 2 ? "2 vakken" : "1 vak")),
      rij("Soort", 0, 0, () => delenTekst(W.delen), false, "Uit welke schadesoorten een klap bestaat"), rij("Door pantser", W0.door, W.door, pct, false, "Welk deel van het pantser van de ander niet telt"),
      rij("Pantser breken", W0.breek, W.breek), rij("Door schild", W0.schild, W.schild, pct),
      rij("Kritiek", W0.krit, W.krit, pct), rij("Verdoven", W0.verdoof, W.verdoof, pct)),
    // je afstandswapen, als je er een draagt (of zou dragen)
    ...(nu.schiet || na.schiet ? [schietSectie(nu, na, rij, sectie)] : []),
    sectie("Verdediging",
      rij("Schild blokt", nu.blok, na.blok, (v) => pct(1 - v), true),
      ...Object.entries(SOORTEN).filter(([k, S]) => !S.bijzonder || b0[k] > 0 || b1[k] > 0).map(([k, S]) => rij(`Gem. tegen ${S.kort.toLowerCase()}`, b0[k], b1[k], (v) => `${v}%`, false, `Gemiddeld zoveel procent minder schade per klap die helemaal ${S.naam.toLowerCase()} is, over je hele lichaam`)),
      ...Object.entries(ZONES).map(([z, Z]) => rij(`${Z.naam} (${pct(Z.kans)} kans)`, 0, 0, () => Object.keys(SOORTEN).map((k) => `${zones[z][k]}%`).join(" / "), false, `Tegen ${Object.values(SOORTEN).map((S) => S.kort.toLowerCase()).join(" / ")}`))));
}

function schietSectie(nu, na, rij, sectie) {
  const N = { schade: [0, 0], bereik: 0, munitie: 0, door: 0, krit: 0 }, A = nu.schiet ?? N, B = na.schiet ?? N, erbij = (v) => v.kracht * 0.5 * SCHIET.kracht, r = Math.round;
  return sectie(na.schiet ? `Afstand: ${B.naam}` : "Afstand: niks",
    rij("Schade per schot", nu.schiet ? A.schade[0] + A.schade[1] + 2 * erbij(nu) : 0, na.schiet ? B.schade[0] + B.schade[1] + 2 * erbij(na) : 0, () => (na.schiet ? `${r(B.schade[0] + erbij(na))}–${r(B.schade[1] + erbij(na))}` : "–")),
    rij("Schoten per gevecht", A.munitie, B.munitie), rij("Schietafstand", A.bereik, B.bereik, (v) => `${v} vakken`),
    rij("Schot door pantser", A.door, B.door, pct), rij("Schot kritiek", A.krit, B.krit, pct));
}

// Je uitrusting stuk voor stuk, met hoe heel het nog is.
export function uitrustingLijst(save, plaatje) {
  return el("div", { className: "uitlijst" }, ...Object.values(save.aan).map((ref) => {
    const x = exemplaar(save, ref), it = itemVan(x); if (!it || isLeeg(it.id)) return null;
    return el("div", { className: "uitrij" }, plaatje(x, { maat: "klein" }), el("div", {}, el("b", { textContent: it.naam }), korteStats(x)));
  }));
}
// Eén regel over een exemplaar (lijsten, inventaris).
export function korteStats(x) {
  const it = itemVan(x), w = waarden(x);
  if (it.slot === "afstand" && w.wapen) return el("small", { textContent: `${w.wapen.schade.join("–")} schade · ${munitieTekst(w.wapen)} · tot ${w.wapen.bereik} vakken` });
  if (w.wapen) return el("small", { textContent: `${w.wapen.schade.join("–")} schade · ${delenTekst(w.wapen.delen)} · ${w.wapen.bereik === 2 ? "lang" : "kort"}` });
  if (it.slot === "schild") return el("small", { textContent: `blokt ${pct(1 - w.blok)}` });
  if (w.pantser && !w.pantser.vast) return el("small", { textContent: `pantser · stevigheid ${w.pantser.houdt} · dekt ${zonesTekst(w.pantser.dekt)}` });
  return el("small", { textContent: w.pantser ? `kleding · dekt ${zonesTekst(w.pantser.dekt)}` : bonusTekst(w.bonus) || "voor de sier" });
}

// Je level en punten op één regel: "Level 9 · Kracht 4 · Gezondheid 3" (alleen waar je punten op hebt).
export const levelTekst = (save) => [`Level ${levelNu(save)}`, ...STAT_IDS.filter((id) => puntenIn(save, id)).map((id) => `${STATS[id].naam} ${puntenIn(save, id)}`)].join(" · ");
