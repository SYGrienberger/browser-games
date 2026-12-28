// De besturing van een gevecht op een staande telefoon, als een spelcomputer in je hand: bovenin
// zie je alleen het gevecht (het podium), hieronder staat alles wat je moet weten en kunnen.
//
//   ┌ jij: portret, levensbalk, uithouding ┊ de ander ┐
//   │ publiek: boos ──●── blij  [wat er net gebeurde] │
//   │   ⇇   ⇉                  (ZWAAR)            │
//   │     ◀       ▶        (NORMAAL)              │
//   │                    (SNEL)                   │
//   └ [SCHOP] [VERDEDIG] [UITDAGEN] [RUST] [TASJE]  ┘
//
// Elke aanval staat er in één keer, met de kans en wat hij kost. maakPult() heeft dezelfde vorm
// als maakHud() (ui/hud.js), zodat het gevecht ze allebei kan voeden: liggend zie je de HUD op het
// podium, staand dit pult (CSS kiest, dus draaien tijdens een gevecht kan gewoon).
import { loopZet, LOOPTITEL } from "./hud/keuzes.js";
import { el, vulMet, opmaak } from "../kern/dom.js";
import { bijVertrek } from "../kern/schermen.js";
import { AANVALLEN } from "../spel/regels.js";
import { knop, meter, weegmeter } from "./onderdelen.js";
import { px } from "./pixel.js";
import { doorzienTitel, kosten, SPECIAAL, tasWat, SNELHEID, vaardigheden, mikRij, SAMENDOEN, samenDoen, samenTekst, zetGetal } from "./hud.js";
import { schietIcoon, schietKans, schietTitel } from "./hud/keuzes.js";
import { toestanden, laadbalk } from "./hud/tekens.js";
import { doelRij } from "./hud/doelrij.js";

// De knoppen van het pult: [id, tekst, icoon, spiegel?]. Een nieuwe actie in spel/regels.js
// (opties) krijgt hier een regel en staat dan vanzelf op het pult.
const LOPEN = [["renterug", "Ren", "ren"], ["renvooruit", "Ren", "ren", true], ["terug", "Loop", "links"], ["vooruit", "Loop", "links", true]];

export function maakPult(scherm, { thema, publiekNaam = "PUBLIEK", kies, groep = false, rechts = false, veld = null, ruimte = null }) {
  let magKiezen = false, opties = {}, laag = false;
  const doe = (id) => () => { if (magKiezen && opties[id]?.mag) kies(id); };

  // ---- de stand: wie links staat (a) en wie rechts (b)
  const stand = (klas, icoon) => { const nr = el("em", { className: "nr" }), m = meter({ getal: nr }); return { nr, zet: m.zet, e: el("div", { className: `pbalk2 ${klas}` }, opmaak(px(icoon, 1.3)), m.el) }; };
  const kant = (w) => {
    const portret = el("canvas", { className: "pportret" }), naam = el("b", { className: "pnaam" }), staat = el("span", { className: "pstaat" }), hp = stand("hp", "hart"), sta = stand("sta", "bliksem");
    return { e: el("div", { className: `pkant ${w}` }, portret, el("div", { className: "ptekst" }, el("div", { className: "pkop" }, naam, staat), hp.e, sta.e)), portret, naam, staat, hp, sta };
  };
  const Z = { a: kant("a"), b: kant("b") };
  const gunst = weegmeter({ klas: "pbalk" });
  const publiek = el("div", { className: "ppubliek" }, el("small", { textContent: publiekNaam }),
    el("div", { className: "pmeter" }, el("span", {}, opmaak(px("boos", 1.6))), gunst.el, el("span", {}, opmaak(px("blij", 1.6)))));
  // de laatste gebeurtenis; een tik opent alles wat er gebeurde en hoe iedereen ervoor staat (hud/veld.js)
  const nieuws = el("small", { textContent: "Nog niets gebeurd" });
  const veldknop = knop("Het veld", () => veld?.(), { icoon: "rol", klas: "pveld", sub: nieuws, titel: "Wat er gebeurde en hoe iedereen ervoor staat" });

  // ---- de knoppen
  const K = {};
  const lopen = el("div", { className: "pkruis" }, ...LOPEN.map(([plek, tekst, ic, spiegel]) => {
    const id = loopZet(plek, rechts);
    return (K[id] = knop(tekst, doe(id), { icoon: ic, spiegel, stapel: true, klas: `p-${plek}${id.endsWith("vooruit") ? " naar" : ""}`, titel: LOOPTITEL[id] }));
  }));
  const aanval = el("div", { className: "paanval" }, ...Object.entries(AANVALLEN).map(([id, A]) => (K[id] = knop(A.naam.toUpperCase(), doe(id), { klas: `rond p-${id}`, sub: " " }))));
  const speciaal = el("div", { className: "pspeciaal" }, ...SPECIAAL.map(([id, naam, ic]) => (K[id] = knop(naam, doe(id), { icoon: ic, klas: "pil", sub: " " }))),
    K.tas = knop("TASJE", doe("tas"), { icoon: "tas", klas: "pil tasje", sub: " ", titel: "Je tasje: dranken en runenstenen" }));
  // te ver weg: dat staat er één keer, en lopen is dan wat opvalt (.ver in css/pult.css)
  const besturing = el("div", { className: "pbesturing" }, lopen, el("div", { className: "pslaan" }, el("p", { className: "pver" }, el("b", { textContent: "TE VER WEG" }), "Kom dichterbij om te slaan"), aanval));
  const M = mikRij(kies, "mik pmik"), D = doelRij(kies, "doelen pdoelen");
  // vaardigheden: per strijder anders (en een baas kan er onderweg bij krijgen), dus steeds opnieuw
  const vaardig = el("div", { className: "pvaardig" });
  let vaardigIds = "";
  const knoppenVak = el("div", { className: "pknoppen" }, D.rij, M.rij, besturing, vaardig, speciaal);

  const pult = el("div", { className: `pult pt-${thema} wacht${groep ? " groep" : ""}` }, el("div", { className: "pstand" }, Z.a.e, Z.b.e), el("div", { className: "pmidden" }, publiek, veldknop), knoppenVak);
  for (const t of ["click", "pointerdown"]) pult.addEventListener(t, (e) => e.stopPropagation());   // niet doortikken naar de verteller
  scherm.append(pult);
  // Alles moet op het scherm passen, hoeveel moves je ook hebt: past het niet, dan een trede krapper,
  // en helpt ook dat niet, dan wordt het beeld erboven kleiner (ruimte(tekort)).
  const TREDEN = ["krap", "krapst"];
  function pas() {
    if (!knoppenVak.clientHeight) return;                  // liggend staat het pult er niet
    pult.classList.remove(...TREDEN);
    for (const t of TREDEN) if (knoppenVak.scrollHeight > knoppenVak.clientHeight + 1) pult.classList.add(t);
    const tekort = knoppenVak.scrollHeight - knoppenVak.clientHeight; if (tekort > 1) ruimte?.(tekort);
  }
  const ro = new ResizeObserver(pas); ro.observe(pult); bijVertrek(() => ro.disconnect());
  let past = "";

  // wat er onder een knop staat: de kans en de kosten (of waarom het nu niet kan)
  // zolang een ander aan de beurt is, blijft het pult staan zoals het stond (anders verspringt het elke beurt)
  const VER = "Te ver weg"; let ver = false;
  function vul() {
    if (magKiezen) ver = Object.keys(AANVALLEN).every((id) => opties[id] && !opties[id].mag && opties[id].waarom === VER);
    pult.classList.toggle("ver", ver); pult.classList.toggle("schiet", !!opties.schiet?.mag);
    M.zet(opties.mik, opties.dekking, opties.dekkingVer); D.zet(opties.doelen);
    // in een ploeg staan dekken en helpen erbij (met de naam van wie)
    const vs = [...vaardigheden(opties), ...samenDoen(opties).map(([id, tekst, icoon]) => [id, { ...opties[id], naam: samenTekst(id, tekst, opties[id]), kort: null, icoon }])];
    // je afstandswapen vooraan in die rij: het is je tweede wapen
    if (opties.schiet) vs.unshift(["schiet", { ...opties.schiet, naam: opties.schiet.cat === "werp" ? "GOOI" : "SCHIET", icoon: schietIcoon(opties.schiet), uitleg: schietTitel(opties.schiet) }]);
    const ids = vs.map(([id, o]) => (SAMENDOEN.some((s) => s[0] === id) ? `${id}:${o.naam}` : id)).join();
    if (ids !== vaardigIds) {
      for (const id of vaardigIds.split(",").filter(Boolean)) delete K[id.split(":")[0]];
      vaardigIds = ids;
      vulMet(vaardig, vs.map(([id, o]) => (K[id] = knop(o.kort ?? o.naam, doe(id), { icoon: o.icoon ?? "bliksem", klas: id === "schiet" ? "pil schiet" : "pil vaardig", sub: " ", titel: o.uitleg }))));
      for (const [id, o] of vs) if (o.move) K[id].append(laadbalk(o));
    }
    K.tas.hidden = !opties.tas; K.tas.classList.toggle("bezield", !!(magKiezen && opties.tas?.kan && laag));
    for (const [id, b] of Object.entries(K)) {
      const o = opties[id] ?? {}, small = b.querySelector("small");
      b.dataset.titel ??= b.title;
      b.disabled = !magKiezen || !o.mag; b.title = o.mag || !magKiezen ? b.dataset.titel : `${b.dataset.titel}: ${o.waarom ?? "kan nu niet"}`;
      if (o.move) { b.querySelector(".laadbalk").style.width = `${o.balk * 100}%`; b.classList.toggle("bezield", !!(magKiezen && o.mag)); }
      if (!small) continue;
      if (ver && !o.mag && o.waarom === VER && id !== "schiet") { vulMet(small); continue; }
      if (SNELHEID[id]) vulMet(small, opmaak(o.mag ? `${o.combo ? "COMBO " : o.straf ? "▼" : ""}${Math.round(o.kans * 100)}% ${kosten(SNELHEID[id], 1)}` : (o.waarom ?? ""))), b.classList.toggle("doorzien", !!(o.mag && o.straf)), o.mag && o.straf && (b.title = doorzienTitel(o));
      else if (id === "schiet") { b.title = schietTitel(o); vulMet(small, `${schietKans(o)} · ${o.heeft}/${o.max}`); }
      else if (o.vaardigheid || SAMENDOEN.some((s) => s[0] === id)) vulMet(small, opmaak(o.mag ? (o.doet ? o.doet.toLowerCase() : `${o.kost}${px("bliksem", 1)}`) : o.move && o.balk < 1 ? `bezield ${o.telt}` : (o.waarom ?? "")));
      else {
        const r = id === "tas" ? (opties.tas ? tasWat(o) : "") : (SPECIAAL.find((s) => s[0] === id)?.[3] ?? "").split(" als ")[0];   // alleen het getal: de knoppen zijn smal
        vulMet(small, opmaak(id === "schop" ? (o.mag ? `${Math.round(o.kans * 100)}% ${kosten(1, 1)}` : (o.waarom ?? "")) : r));
      }
    }
    const nu = `${vaardigIds}|${opties.doelen?.length ?? 0}|${!!opties.tas}|${ver}|${!!opties.schiet?.mag}`;
    if (nu !== past) { past = nu; pas(); }
  }

  const laatst = {};
  return {
    laag: pult,
    portret: (w) => Z[w].portret,
    bij(g) {
      const mij = g[rechts ? "b" : "a"]; laag = mij.hp < mij.maxHp * 0.45;
      for (const w of ["a", "b"]) {
        const s = g[w], z = Z[w], T = toestanden(s), label = T.map((t) => t.tekst).join();
        if (z.staat.dataset.t !== label) { z.staat.dataset.t = label; vulMet(z.staat, T.slice(0, 2).map((t) => el("i", { className: t.klas, title: t.uitleg, textContent: t.tekst })), T.length > 2 ? el("i", { textContent: `+${T.length - 2}` }) : null); }
        const sleutel = `${s.naam}|${s.hp}|${s.maxHp}|${s.sta}|${s.maxSta}`;
        if (laatst[w] === sleutel) continue;
        const voor = laatst[w]?.split("|").map(Number); laatst[w] = sleutel;
        z.naam.textContent = s.naam;
        // levensbalken zoals in een vechtspel, met het getal erin
        z.hp.zet(s.hp / s.maxHp); z.sta.zet(s.sta / s.maxSta);
        z.hp.e.classList.toggle("laag", s.hp <= s.maxHp * 0.25);
        zetGetal(z.hp.nr, s.hp, s.maxHp, voor?.[1]); zetGetal(z.sta.nr, s.sta, s.maxSta, voor?.[3]);
      }
      gunst.zet(g.publiek);
      publiek.classList.toggle("vol", Math.abs(g.publiek) >= 100);
    },
    knoppen(aan, o) {
      magKiezen = aan; opties = o ?? opties;
      pult.classList.toggle("wacht", !aan);
      vul();
    },
    plek: (id) => (id === "mik" ? M.rij : AANVALLEN[id] ? aanval : K[id === "drink" ? "tas" : id]),
    laatste(html) { vulMet(nieuws, opmaak(html)); },
    sluit() {},
    // na afloop: de knoppen van de uitslag (naar het kamp, nog een keer …) in plaats van de besturing
    // boven: wat er groot boven de knoppen komt (uitslagdeel: de titel, wat je kreeg, de meter bij een keuze)
    uitslag(knoppen, boven = null) {
      pult.classList.toggle("klaar", !!boven); pult.classList.remove("ver", ...TREDEN);
      vulMet(knoppenVak, el("div", { className: "puitslag" }, boven ? el("div", { className: "pboven" }, boven) : null,
        el("div", { className: "pkeuzes" }, ...knoppen.map(([tekst, actie, hoofd, , onder]) => knop(tekst, actie, { hoofd, sub: onder?.(), klas: "vol" })))));
    },
  };
}

// Meerdere HUD's tegelijk voeden (de HUD op het podium en het pult): zelfde vorm als maakHud().
export const samen = (...huds) => ({
  portretten: (w) => huds.map((h) => h.portret(w)).filter(Boolean),
  bij: (g) => huds.forEach((h) => h.bij(g)),
  knoppen: (aan, o) => huds.forEach((h) => h.knoppen(aan, o)),
  // de zichtbare van de twee: waar deze zet zit (een tip wijst ernaar)
  plek: (id) => huds.map((h) => h.plek(id)).find((e) => e?.getClientRects().length) ?? null,
  laatste: (html) => huds.forEach((h) => h.laatste?.(html)),
  sluit: () => huds.forEach((h) => h.sluit()),
  uitslag: (...a) => huds.forEach((h) => h.uitslag?.(...a)),
});
