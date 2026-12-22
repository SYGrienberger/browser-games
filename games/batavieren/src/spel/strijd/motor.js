// Een vaardigheid uitvoeren, en wat die daarbij mag gebruiken (zie vaardigheden.js).
import { VAARDIGHEDEN } from "../vaardigheden.js";
import { kostVan, kenmerkenVan } from "../kenmerken.js";
import { klap, duw } from "./klap.js";
import { vergiftig } from "./gif.js";
import { overeind, strijders } from "./veld.js";
import { schuifPubliek, vijanden, afstand } from "./veld.js";

export function vaardigheid(g, ik, hij, ev, id) {
  const V = VAARDIGHEDEN[id];
  ik.sta -= kostVan(ik, id, V.kost); ik.afkoel ??= {}; ik.afkoel[id] = V.afkoel + 1;    // afkoel = zoveel eigen beurten moet je wachten
  ev.push({ type: "vaardigheid", wie: ik.id, id, naam: V.naam, ...(hij ? { doel: hij.id } : {}) });
  V.doe(motorVoor(g, ik, hij, ev, V.anim, kenmerkenVan(id)));
}
// Wat een vaardigheid mag gebruiken (zie vaardigheden.js). Alles loopt via de motor, zodat
// gebeurtenissen, publiek, fases en knock-outs overal hetzelfde gaan.
export function motorVoor(g, ik, hij, ev, anim = "normaal", kenmerken = ["vaardigheid"]) {
  return {
    g, ik, hij, R: g.rnd,
    klap: (doel, o = {}) => klap(g, ik, doel, ev, { anim, kenmerken, ...o }),
    duw: (doel, n) => duw(g, ik, doel, n, ev),
    moe: (doel, n) => { const voor = doel.sta; doel.sta = Math.max(0, doel.sta - n); ev.push({ type: "moe", wie: doel.id, door: ik.id, schade: voor - doel.sta }); },
    gif: (doel, n, schade, soort = "gif") => vergiftig(doel, ik, n, schade, soort, ev),
    vast: (doel, cat) => {
      if (doel.hp <= 0) return;
      const maat = strijders(g).find((x) => x.team === doel.team && x !== doel && overeind(x) && !x.verdoofd && x.W.cat === cat);
      if (maat) ev.push({ type: "los", wie: maat.id, doel: doel.id });
      else if (!doel.verdoofd) { doel.verdoofd = true; ev.push({ type: "verdoofd", wie: doel.id, vast: true }); }
    },
    publiek: (n, tekst) => schuifPubliek(g, ik, n, ev, tekst),
    herstel: (doel, { hp = 0, sta = 0 } = {}) => {
      const h = Math.min(doel.maxHp - doel.hp, Math.max(0, Math.round(hp))), s = Math.min(doel.maxSta - doel.sta, Math.max(0, Math.round(sta)));
      doel.hp += h; doel.sta += s; ev.push({ type: "herstel", wie: doel.id, hp: h, sta: s });
    },
    vijanden: (bereik = Infinity) => vijanden(g, ik).filter((v) => afstand(ik, v) <= bereik),
    afstand: (doel) => afstand(ik, doel),
  };
}
