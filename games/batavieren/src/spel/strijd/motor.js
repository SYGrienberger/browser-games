// Een vaardigheid uitvoeren, en wat die daarbij mag gebruiken (zie vaardigheden.js).
import { VAARDIGHEDEN } from "../vaardigheden.js";
import { kostVan, kenmerkenVan } from "../kenmerken.js";
import { klap, duw } from "./klap.js";
import { vergiftig } from "./gif.js";
import { FOCUS, RITME, BEZIELING } from "./getallen.js";
import { trucMotor } from "./truc.js";
import { overeind, strijders, bezield, schuifPubliek, vijanden, bondgenoten, afstand, richting, ruimteVoor, ruimteAchter } from "./veld.js";

export function vaardigheid(g, ik, hij, ev, id) {
  const V = VAARDIGHEDEN[id];
  ik.sta = Math.max(0, ik.sta - kostVan(ik, id, V.kost));                      // een move mag ook met minder: dan kost hij wat je nog hebt
  if (V.set) ik.bezieling = 0; else (ik.afkoel ??= {})[id] = V.afkoel + 1;    // afkoel = zoveel eigen beurten moet je wachten
  ev.push({ type: "vaardigheid", wie: ik.id, id, naam: V.naam, ...(hij ? { doel: hij.id } : {}) });
  V.doe(motorVoor(g, ik, hij, ev, V.anim, kenmerkenVan(id), id));
  if (V.set && g.missers && !g.treffers) bezield(ik, BEZIELING.mis);
  if (V.set && hij?.brein === "pop") bezield(ik, BEZIELING.vol);              // op de stropop mag je blijven proberen
}
// Wat een vaardigheid mag gebruiken (zie vaardigheden.js). Alles loopt via de motor, zodat
// gebeurtenissen, publiek, fases en knock-outs overal hetzelfde gaan.
export function motorVoor(g, ik, hij, ev, anim = "normaal", kenmerken = ["vaardigheid"], id = null, extra = 1) {
  const sterk = (wat) => ev.push({ type: "versterkt", wie: ik.id, wat });
  // het level van je move (spel/moves.js), en bij een spreuk je spreukkracht: ook gif en genezen gaan mee
  const L = (ik.aanp?.schade?.[id] ?? 1) * (VAARDIGHEDEN[id]?.set === "spreuk" ? ik.aanp?.schade?.spreuk ?? 1 : 1);
  const V = VAARDIGHEDEN[id], k = (V?.set && !V.recept ? V.kracht : 1) * extra;       // hoe hard een move is (kracht.js); een recept rekent dat zelf; extra: uit een runensteen (buidel.js)
  return {
    g, ik, hij, R: g.rnd, k,
    klap: (doel, o = {}) => klap(g, ik, doel, ev, { anim, kenmerken, ...o, ...(V?.set ? { maal: (o.maal ?? 1) * k, kans: o.kans + BEZIELING.kans } : {}) }),
    duw: (doel, n) => duw(g, ik, doel, n, ev),
    moe: (doel, n) => { const voor = doel.sta; doel.sta = Math.max(0, doel.sta - n); ev.push({ type: "moe", wie: doel.id, door: ik.id, schade: voor - doel.sta }); },
    gif: (doel, n, schade, soort = "gif") => vergiftig(doel, ik, n, schade * L * k, soort, ev),
    vast: (doel, cat) => {
      if (doel.hp <= 0) return;
      const maat = strijders(g).find((x) => x.team === doel.team && x !== doel && overeind(x) && !x.verdoofd && x.W.cat === cat);
      if (maat) ev.push({ type: "los", wie: maat.id, doel: doel.id });
      else if (!doel.verdoofd) { doel.verdoofd = true; ev.push({ type: "verdoofd", wie: doel.id, vast: true }); }
    },
    suf: (doel) => { if (doel.hp > 0 && !doel.verdoofd) { doel.verdoofd = true; ev.push({ type: "verdoofd", wie: doel.id }); } },
    // stil: n beurten geen vaardigheden (opties); een groot monster is niet stil te krijgen, dat wordt er alleen moe van
    stil(doel, n) { if (doel.hp <= 0) return; if ((doel.grootte ?? 1) > 1) return this.moe(doel, 12); doel.stil = Math.max(n, doel.stil ?? 0); ev.push({ type: "stil", wie: doel.id, n }); },
    // naar je toe trekken, tot hij naast jou of een maat van je staat (nooit erlangs: dan lopen ze van elkaar weg; een groot monster blijft staan)
    trek: (doel, n) => { const stap = Math.min(n, afstand(ik, doel) - 1, ruimteVoor(g, doel)), van = doel.x; if (doel.hp <= 0 || stap <= 0 || (doel.grootte ?? 1) > 1) return; doel.x -= stap * richting(ik); ev.push({ type: "duw", wie: doel.id, door: ik.id, van, naar: doel.x, muur: false, schade: 0, trek: true }); },
    // bij jezelf: meteen in de verdediging, focus erbij, een volle reeks (combo), vast wat bezieling voor de volgende move
    schild: () => { ik.verdedigt = true; ik.gestoord = false; ev.push({ type: "verdedig", wie: ik.id }); },
    focus: (n) => { ik.focus = Math.min(FOCUS.max, (ik.focus ?? 0) + n); sterk("focus"); },
    lading: (n) => { ik.lading = Math.max(ik.lading ?? 0, Math.min(2.5, Math.round(n * 100) / 100)); sterk("lading"); },
    combo: () => { ik.reeks = RITME.combo; sterk("combo"); },
    bezield: (n) => bezield(ik, n),
    raakt: (doel, wat) => { if ((doel.grootte ?? 1) === 1 && doel[wat] == null) { doel[wat] = g.log.length; ev.push({ type: wat, wie: doel.id }); } },
    naar: (doel) => ren(ik, Math.min(ruimteVoor(g, ik), Math.max(0, afstand(ik, doel) - 1)), ev),
    terug: (n) => (ik.hp > 0 && !g.klaar ? ren(ik, -Math.min(n, ruimteAchter(g, ik)), ev, true) : 0),
    offer: (n) => { const voor = ik.hp; ik.hp = Math.max(1, ik.hp - Math.round(n)); ev.push({ type: "offer", wie: ik.id, schade: voor - ik.hp }); },
    schoon: (doel) => { delete doel.gif; },
    vrienden: (bereik = Infinity) => [ik, ...bondgenoten(g, ik).filter((v) => Math.abs(v.x - ik.x) <= bereik)],
    publiek: (n, tekst) => schuifPubliek(g, ik, n, ev, tekst),
    herstel: (doel, { hp = 0, sta = 0 } = {}) => {
      const h = Math.min(doel.maxHp - doel.hp, Math.max(0, Math.round(hp * L * k))), s = Math.min(doel.maxSta - doel.sta, Math.max(0, Math.round(sta * k)));
      doel.hp += h; doel.sta += s; ev.push({ type: "herstel", wie: doel.id, hp: h, sta: s });
    },
    vijanden: (bereik = Infinity) => vijanden(g, ik).filter((v) => afstand(ik, v) <= bereik),
    afstand: (doel) => afstand(ik, doel),
    ...trucMotor(g, ik, hij, ev, id),
  };
}
// Zelf een eind rennen of terugspringen (n vakken, negatief is achteruit). Geeft hoeveel vakken het waren.
function ren(ik, n, ev, sprong = false) {
  if (!n) return 0;
  const van = ik.x; ik.x += n * richting(ik);
  ev.push({ type: "lopen", wie: ik.id, van, naar: ik.x, ren: true, ...(sprong ? { sprong } : {}) });
  return Math.abs(n);
}
