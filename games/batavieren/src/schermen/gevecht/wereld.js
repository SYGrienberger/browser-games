// De wereld van een gevecht: het podium, de achtergrond, een figuur per strijder en hoe die er nu bij staat.
import { el } from "../../kern/dom.js";
import { ga } from "../../kern/schermen.js";
import { save, bewaar } from "../../kern/opslag.js";
import { podium, figuur, lookVan, lookSpeler, lookTegen, knoppenOnder, GROND } from "../../kern/podium.js";
import { geefOp } from "../../data/gevechten.js";
import { scheidsrechter, vergeetGevecht } from "../../kern/scheidsrechter.js";
import { blijvend } from "../../spel/tocht.js";
import { zetBericht, OPGEGEVEN } from "../../kern/tocht.js";
import { neemOver } from "../../kern/handel.js";
import { vakX } from "./opzet.js";

export function maakWereld(B) {
  // twee bondgenoten mogen op hetzelfde vak staan: de latere schuift dan een stukje naar achteren
  // (alleen in beeld; de motor rekent gewoon met het vak)
  const plek = (id, v = B.g.s[id].x) => {
    const ik_ = B.g.s[id], voor = Object.keys(B.g.s).filter((j) => j !== id && B.g.s[j].team === ik_.team && B.g.s[j].hp > 0 && B.g.s[j].x === v);
    const rang = voor.filter((j) => Object.keys(B.g.s).indexOf(j) < Object.keys(B.g.s).indexOf(id)).length;
    return vakX(v, ik_.team, ik_.grootte) + rang * 48 * (ik_.team === "a" ? -1 : 1);
  };
  const onder = knoppenOnder();
  // menu (☰): opgeven telt als verlies (op je tocht: doodgaan) en brengt je terug naar het kamp (niet in de proloog)
  const opgeven = () => {
    // een raid verlaat je alleen (je strijder blijft staan en verdedigt; de uitslag telt gewoon)
    // (een tweegevecht: weglopen is opgeven, dat telt als verlies)
    if (B.vooraf) { B.vooraf.verbinding.weg(); B.G.opgeven?.(save); return ga("kamp", B.gebiedId); }
    if (B.G.stop) return B.G.stop();                 // de stropop: gewoon ophouden
    const dood = geefOp(save, B.gebiedId, B.n); bewaar(); vergeetGevecht();
    if (dood) zetBericht(OPGEGEVEN, dood);
    scheidsrechter.klaar(B.scheids?.id, B.g.log, { opgegeven: true }).then((r) => neemOver(r?.boek));
    ga("kamp", B.gebiedId); };
  const { wrap, stage, onder: balk, scherm, zicht } = podium(B.G.bg(B.n, B.save ?? save), { onder, ui: false, smal: 480,
    balk: { titel: B.G.titel?.(save, B.n, B.T) ?? (B.T.baas ? (B.G.baasTitel ?? "DE BAAS") : B.n === "vrij" ? "VRIJ SPEL" : `GEVECHT ${B.n + 1}`), sub: `tegen ${B.vijandData.length > 2 ? `${B.T.naam} en ${B.vijandData.length - 1} man` : B.vijandData.map((v) => v.naam).join(" en ")}` }, menu: () => [save.verhaal === "klaar" && !B.g.klaar ? [B.G.stop ? "Stoppen" : blijvend(B.gebiedId, B.n) && !B.vooraf ? "🏳 Opgeven (dat is doodgaan)" : "🏳 Opgeven", opgeven, true] : null] });
  wrap.classList.add(`thema-${B.G.thema}`);
  // de wereld (achtergrond + figuren + vonken) hangt onder een camera
  const wereld = el("div", { className: "wereld" }); wereld.style.width = `${B.BREED}px`;
  const bg = stage.querySelector("img.bg"), k = B.BREED / 640;
  Object.assign(bg.style, { inset: "auto", left: "0px", top: `${GROND - GROND * k}px`, width: `${B.BREED}px`, height: `${360 * k}px` });
  wereld.append(bg); stage.prepend(wereld);
  // een figuur per strijder; team a komt van links, team b van rechts het beeld in
  const F = {};
  for (const x of Object.values(B.g.s)) F[x.id] = figuur(wereld, x.id === B.IK ? (B.T.naakt ? lookVan(save.ch, {}) : lookSpeler()) : lookTegen(B.bron[x.id]), x.team === "a" ? -60 : B.BREED + 60, x.team === "a" ? 62 : -62);
  // hoe een strijder er nu bij staat: afgevallen stukken weg, gehavende stukken gedeukt
  const weg = Object.fromEntries(Object.keys(F).map((id) => [id, []]));
  // jij: per exemplaar (ref), de rest: per look-id
  const schade = (id) => (sleutel) => { const st = B.g.s[id].stukken.find((p) => (id === B.IK ? p.ref : p.id) === sleutel && !p.vast); return st ? 1 - st.over / st.houdt : 0; };
  const lookNu = (id) => {
    if (id === B.IK) return B.T.naakt ? lookVan(save.ch, {}) : lookSpeler(save, { ...B.aan, ...Object.fromEntries(weg[id].map((p) => [p, `geen-${p}`])) }, schade(id));
    const l = lookTegen(B.bron[id]); for (const p of weg[id]) delete l[p];
    for (const [slot, v] of Object.entries(l)) if (v?.id && slot !== "ch") { const k = schade(id)(v.id); if (k > 0) l[slot] = { ...v, schade: k }; }
    return l;
  };
  const figs = Object.values(F);
  Object.assign(B, { wrap, stage, balk, scherm, zicht, wereld, bg, k, F, figs, plek, weg, lookNu });
}
