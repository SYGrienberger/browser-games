// HUD en besturing tijdens een gevecht, in twee stijlen:
//  - "hout"    (het woud): houten borden, hartjes (1 hartje = 10 leven) en een duim-meter
//  - "vaandel" (de arena): rode vaandels, een amfora met wijn als leven en gezichtjes als publiek
// Leven en uithouding staan er altijd als getal bij (bv. 44/60).
// De knoppen staan óp het podium (640×360), zodat het op een liggende telefoon past. Geef je een
// knoplaag mee (de balk onder het podium op een computer), dan komen ze daar.
// Links rennen en lopen, rechts AANVAL (klapt snel/normaal/zwaar open), SPECIAAL (je moves en spreuken, wat je met
// bondgenoten doet, en schop/verdedig/uitdagen/rust) en TASJE (dranken en stenen: schermen/gevecht/tas.js). Vaardigheden komen uit de opties van de
// motor (o[id].vaardigheid), dus een nieuwe vaardigheid staat er vanzelf.
// De losse stukken staan in ui/hud/: tekens, mikken, keuzes. Het pult (ui/pult.js) gebruikt die ook.
import { vlak, kosten, harten, amfora, bliksems, zetGetal, staat, laadbalk } from "./hud/tekens.js";
import { vulMet, opmaak, el } from "../kern/dom.js";
import { px } from "./pixel.js";
import { drukknop, weegmeter } from "./onderdelen.js";
import { TOETS, SNELHEID, vaardigheden, samenDoen, samenTekst, samenWat, SPECIAAL, tasWat, doorzienTitel, loopZet, LOOPTITEL, schietIcoon, schietKans, schietTitel } from "./hud/keuzes.js";
import { mikRij } from "./hud/mikken.js";
import { doelRij } from "./hud/doelrij.js";
import { AANVALLEN } from "../spel/regels.js";
export { harten, bliksems, amfora, kosten, staat, zetGetal } from "./hud/tekens.js";
export { mikRij } from "./hud/mikken.js";
export { doorzienTitel, SPECIAAL, tasWat, SAMENDOEN, samenDoen, samenTekst, samenWat, SNELHEID, vaardigheden } from "./hud/keuzes.js";

export function maakHud(stage, { thema, publiekNaam = "PUBLIEK", kies, knoplaag = null, rechts = false }) {
  const laag = vlak(`spelhud t-${thema}`);
  stage.append(laag);
  // waar de knoppen komen: op het podium, of in een eigen laag in de balk eronder
  const kl = knoplaag ? vlak(`spelhud t-${thema} knoplaag`) : laag;
  if (knoplaag) knoplaag.append(kl);
  const hout = thema === "hout";

  // per kant: portret (hout) of vaandel met amfora
  const kant = (w) => {
    const h = vlak(`zij ${w} ${hout ? "plank" : "vaandel"}`);
    vulMet(h, opmaak(hout
      ? `<div class="kader"><canvas class="portret"></canvas></div><div class="info"><div class="naam o"></div><div class="rij hp"><span class="tekens"></span><b class="nr o"></b></div><div class="rij sta"><span class="tekens"></span><b class="nr o"></b></div><div class="rij staat"></div></div>`
      : `<div class="naam o"></div><div class="vrij"><div class="kruik"></div><div class="info"><div class="rij hp"><span class="tekens">${px("hart", 1)}</span><b class="nr dik o"></b></div><div class="rij sta"><span class="tekens"></span><b class="nr o"></b></div><div class="rij staat"></div></div></div>`));
    laag.append(h); return h;
  };
  const Z = { a: kant("a"), b: kant("b") };
  const pub = vlak(`pub ${hout ? "plank" : ""}`, hout
    ? `<small class="o">${publiekNaam}</small><div class="schaal">${px("duim", 1.1, { style: "transform:rotate(180deg)", map: { S: "#d8846a" } })}${px("duim", 1.1)}</div>`
    : `<span class="o">${publiekNaam}</span><div class="gezichten">${px("boos", 1.4)}${px("boos", 1.4, { map: { R: "#e87a3a" } })}${px("stil", 1.4)}${px("blij", 1.4, { map: { Y: "#9ccf5a" } })}${px("blij", 1.4)}</div>`);
  const gunst = weegmeter({ klas: "balk" });
  if (hout) pub.querySelector(".schaal .px").after(gunst.el);
  laag.append(pub);

  // knoppen
  const knop = (cls, html, id) => { const b = drukknop({ klas: `kn ${cls}`, label: TOETS[id] }, opmaak(html)); b.dataset.id = id ?? ""; kl.append(b); return b; };
  const pijl = (flip) => px("links", 2.2, { flip, map: hout ? {} : { W: "#ffd84a" } });
  // een loopknop op zijn plek: het pijltje en de toets horen bij de plek, de zet bij de kant waar je staat
  const loop = (cls, plek, flip, dubbel) => {
    const b = knop(`loop ${cls}`, `${dubbel ? `<span class="dubbel">${pijl(flip)}${pijl(flip)}</span>` : pijl(flip)}<span${hout ? ' class="o"' : ""}>${dubbel ? "REN" : "LOOP"}</span>`, plek), zet = loopZet(plek, rechts);
    b.title = `${LOOPTITEL[zet]} (${TOETS[plek]}${{ terug: " of ←", vooruit: " of →" }[plek] ?? ""})`;
    b.onclick = () => magKiezen && opties[zet]?.mag && kies(zet);
    return [zet, b];
  };
  let open = null, magKiezen = false, opties = {};
  const K = {
    ...Object.fromEntries([loop("ren rl", "renterug", false, true), loop("l", "terug", false), loop("r", "vooruit", true), loop("ren rr", "renvooruit", true, true)]),
    speciaal: knop("bijknop", `${px("bliksem", 1.8)}<span${hout ? ' class="o"' : ""}>SPECIAAL</span>`),
    tas: knop("bijknop tasje", "", "tas"),
    schiet: knop("bijknop schiet", "", "schiet"),
    aanval: knop("aanval", `${px("vuist", 2.2)}<span class="o">AANVAL</span>`),
  };
  const lijst = (naam) => { const l = vlak(`lijst lijst-${naam} ${hout ? "" : "rol"}`); kl.append(l); return l; };
  const L = { aanval: lijst("aanval"), speciaal: lijst("speciaal") };
  const toon = (m) => { open = open === m ? null : m; for (const k of ["aanval", "speciaal"]) { L[k].classList.toggle("open", open === k); K[k].classList.toggle("on", open === k); } };
  K.aanval.onclick = () => magKiezen && toon("aanval");
  K.schiet.onclick = () => magKiezen && opties.schiet?.mag && kies("schiet");
  K.schiet.hidden = true;
  // schieten staat los van de aanvallen: je tweede wapen, met wat je nog aan munitie hebt
  function vulSchiet() {
    const o = opties.schiet; K.schiet.hidden = !o; if (!o) return;
    const toets = K.schiet.querySelector("kbd");
    vulMet(K.schiet, opmaak(px(schietIcoon(o), 1.6)), el("span", hout ? { className: "o" } : {}, schietKans(o)), el("b", { className: `munitie${o.heeft <= 2 ? " laag" : ""}` }, `${o.heeft}/${o.max}`), toets);
    K.schiet.title = schietTitel(o);
  }
  K.speciaal.onclick = () => magKiezen && toon("speciaal");
  K.tas.onclick = () => { if (magKiezen && opties.tas?.mag) { toon(null); kies("tas"); } };
  K.tas.hidden = true;
  function vulTas() {
    const o = opties.tas; K.tas.hidden = !o; if (!o) return;
    const toets = K.tas.querySelector("kbd");
    vulMet(K.tas, opmaak(px("tas", 1.8)), el("span", hout ? { className: "o" } : {}, "TASJE"), el("b", { className: "munitie" }, tasWat(o)), toets);
    K.tas.title = o.mag ? "Je tasje: dranken en runenstenen (I)" : o.waarom;
  }

  // naam is gewone tekst (er kan een naam van een speler in staan); icoon en rechts zijn opmaak (px)
  function regel(id, naam, icoon, rechts, o, { vaardig = false, klas = "", uitleg = "", toets = TOETS[id] } = {}) {
    const o_ = { className: hout ? "o" : "" };
    const b = drukknop({ klas: `optie${o.mag ? "" : " uit"}${vaardig ? " vaardig" : ""}${klas}`, uit: !o.mag, label: toets, titel: uitleg && toets ? `${uitleg} (toets ${toets})` : uitleg || (toets ? `Toets ${toets}` : ""),
      onclick: () => { if (!magKiezen || !o.mag) return; toon(null); kies(id); } },
      opmaak(icoon), el("b", o_, naam), el("span", o_, opmaak(o.mag ? rechts : (o.waarom ?? "").replace("Te ver weg", "te ver"))), o.move ? laadbalk(o) : null);
    b.dataset.id = id; return b;
  }
  const M = mikRij(kies), D = doelRij(kies);
  function vulLijsten() {
    M.zet(opties.mik, opties.dekking, opties.dekkingVer); D.zet(opties.doelen);
    vulMet(L.aanval, D.rij, M.rij, Object.entries(AANVALLEN).map(([id, A]) =>
      regel(id, A.naam.toUpperCase() + (opties[id].combo ? " · COMBO" : opties[id].straf ? " · DOORZIEN" : ""), hout ? "" : px("vuist", 1.1), `${Math.round(opties[id].kans * 100)}% ${kosten(SNELHEID[id])}`, opties[id], opties[id].straf ? { uitleg: doorzienTitel(opties[id]), klas: " doorzien" } : {})));
    vulMet(L.speciaal, vaardigheden(opties).map(([id, o], i) => regel(id, o.naam.toUpperCase(), px(o.icoon ?? "bliksem", 1.1), `${o.kost}${px("bliksem", 0.8)}`, o, { vaardig: true, klas: o.move && o.mag ? " bezield" : "", uitleg: o.uitleg ?? "Vaardigheid", toets: i < 6 ? String(4 + i) : null })),
      samenDoen(opties).map(([id, naam, icoon]) => regel(id, samenTekst(id, naam, opties[id]), px(icoon, 1.1), samenWat(id, opties[id]), opties[id], { vaardig: true })),
      ...SPECIAAL.map(([id, naam, icoon, rechts]) => regel(id, naam, px(icoon, 1.1), id === "schop" ? `${Math.round(opties.schop.kans * 100)}% ${kosten(1)}` : rechts, opties[id])));
  }

  let laatst = {}, mijnLeven = 1;
  const laag_ = () => mijnLeven < 0.45;
  laag.classList.add("wacht"); kl.classList.add("wacht");
  return {
    laag,
    // portretten: een canvas per kant dat het gevecht vult
    portret: (w) => Z[w].querySelector("canvas.portret"),
    bij(g) {
      const mij = g[rechts ? "b" : "a"]; mijnLeven = mij.hp / mij.maxHp;
      for (const w of ["a", "b"]) {
        const s = g[w], z = Z[w];
        const sleutel = `${s.naam}|${s.hp}|${s.maxHp}|${s.sta}|${s.maxSta}|${s.focus ?? 0}|${s.open ? 1 : 0}|${s.reeks ?? 0}|${s.zwak ?? ""}|${s.mank ?? ""}|${s.gif?.n ?? ""}|${s.bezieling ?? 0}`;
        if (laatst[w] === sleutel) continue;
        const voor = laatst[w]?.split("|").map(Number);
        laatst[w] = sleutel;
        z.querySelector(".naam").textContent = s.naam.toUpperCase();
        // hout: een hartje per 10 leven; vaandel: de amfora loopt leeg
        if (hout) vulMet(z.querySelector(".hp .tekens"), opmaak(harten(s.hp, s.maxHp, 1.2)));
        else vulMet(z.querySelector(".kruik"), opmaak(amfora(s.hp / s.maxHp, 2)));
        vulMet(z.querySelector(".sta .tekens"), opmaak(bliksems(s.sta, s.maxSta, hout ? 0.9 : 0.8)));
        zetGetal(z.querySelector(".hp .nr"), s.hp, s.maxHp, voor?.[1]);
        zetGetal(z.querySelector(".sta .nr"), s.sta, s.maxSta, voor?.[3]);
        vulMet(z.querySelector(".staat"), opmaak(staat(s, hout)));
      }
      const p = g.publiek;
      if (hout) {
        gunst.zet(p);
      } else {
        const i = Math.max(0, Math.min(4, Math.round((p + 100) / 50)));
        pub.querySelectorAll(".gezichten .px").forEach((f, j) => f.classList.toggle("aan", j === i));
      }
      pub.classList.toggle("vol", Math.abs(p) >= 100);
    },
    knoppen(aan, o) {
      magKiezen = aan; opties = o ?? opties;
      laag.classList.toggle("wacht", !aan); kl.classList.toggle("wacht", !aan);
      if (!aan) toon(null);
      if (o) { vulLijsten(); vulSchiet(); vulTas(); }
      for (const k of ["terug", "vooruit", "renterug", "renvooruit"]) K[k].disabled = !aan || !o?.[k]?.mag;
      K.schiet.disabled = !aan || !o?.schiet?.mag;
      K.aanval.disabled = K.speciaal.disabled = !aan; K.tas.disabled = !aan || !o?.tas?.mag;
      // je bent bezield, er ligt iemand neer die je kunt helpen, of je kunt wel een drankje gebruiken: laat zien waar dat zit
      K.speciaal.classList.toggle("roept", !!aan && (vaardigheden(o).some(([, x]) => x.move && x.mag) || !!o?.help?.mag || !!o?.hulp?.mag && laag_()));
      K.tas.classList.toggle("roept", !!aan && !!o?.tas?.kan && laag_());
    },
    // waar een zet zit (voor een tip): de knop, of zijn regel als de lijst openstaat. Staan de aanvallen open, dan spreekt snel voor zich.
    plek(id) {
      if (id === "drink") return K.tas;
      if (K[id]) return K[id];
      const m = AANVALLEN[id] || id === "mik" ? "aanval" : "speciaal";
      return open !== m ? K[m] : id === "mik" ? M.rij : m === "aanval" ? null : L.speciaal.querySelector(`[data-id="${id}"]`);
    },
    sluit: () => toon(null),
    // na afloop: de besturing weg (de knoppen van de uitslag staan in het uitslagpaneel op het podium)
    uitslag() { toon(null); laag.classList.add("klaar"); kl.classList.add("klaar"); },
  };
}
