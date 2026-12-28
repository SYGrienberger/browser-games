// De eigen truc van elk los episch stuk (it.kunst in data/items/episch/): één ding dat alleen dit stuk kan. Je kunt erop
// spelen, en je ziet het in het gevecht gebeuren. Hij hoort bij het ding zelf en niet bij het exemplaar, dus wie het stuk al
// had, heeft de truc ook. Zelfde vorm als een mod (spel/mods.js); erbij is de haak actie: na elke beurt van jezelf.
// Wat een strijder moet onthouden, staat in ik.mem (gewone JSON). m.kracht: KUNSTKRACHT in episch/bouw.js.
import { vergiftig } from "../strijd/gif.js";

const mem = (x) => (x.mem ??= {});
const zeg = (ev, ik, m, tekst) => ev.push({ type: "mod", wie: ik.id, mod: m.id, tekst });
const maal = (e, k) => { e.schade = Math.max(1, Math.round(e.schade * k)); };
// elke n-de keer is het raak
const elke = (ik, m, n) => { const k = (mem(ik)[m.id] ?? 0) + 1; ik.mem[m.id] = k % n; return k >= n; };
const adem = (ik, n) => { const voor = ik.sta; ik.sta = Math.min(ik.maxSta, ik.sta + n); return ik.sta - voor; };
const klein = (x) => (x.grootte ?? 1) === 1;
const LOOPT = ["vooruit", "terug", "renvooruit", "renterug"], ACHTERUIT = ["terug", "renterug"];

// Elke n-de treffer k keer zo hard.
const zware = (naam, tekst, n, k, roep) => ({ naam, tekst: () => tekst, bijRaak: ({ e, ik, ev, m }) => { if (elke(ik, m, n)) { maal(e, k); zeg(ev, ik, m, roep); } } });
// Doe je zelf iets (wat(type)), dan is je volgende treffer k keer zo hard.
const klaarvoor = (naam, tekst, wat, k, roep) => ({ naam, tekst: () => tekst,
  actie: ({ ik, type, m }) => { if (wat(type)) mem(ik)[m.id] = true; },
  bijRaak: ({ e, ik, ev, m }) => { if (mem(ik)[m.id]) { ik.mem[m.id] = false; maal(e, k); zeg(ev, ik, m, roep); } } });
// Raak je hem terwijl als(...) klopt, dan k keer zo hard.
const als = (naam, tekst, wanneer, k, roep) => ({ naam, tekst: () => tekst, bijRaak: (i) => { if (wanneer(i)) { maal(i.e, k); zeg(i.ev, i.ik, i.m, roep); } } });

export const KUNSTEN = {
  // ---- het Woud
  uilenroep: { naam: "Uit het donker", tekst: () => "je eerste raakschot van het gevecht doet dubbele schade", bijRaak: ({ e, ik, ev, m }) => { if (mem(ik).uil) return; ik.mem.uil = true; maal(e, 2); zeg(ev, ik, m, "Oehoe!"); } },
  donderkei: zware("Hij rolt", "elke vierde treffer rolt de kei door: 30% meer schade", 4, 1.3, "Daar rolt hij!"),
  sluipschoenen: klaarvoor("Sluipen", "liep of rende je, dan is je volgende treffer 20% harder", (t) => LOOPT.includes(t), 1.2, "Uit het niets!"),
  // ---- Noviomagus
  marktmes: { naam: "Afdingen", tekst: () => "elke derde treffer pakt 8 uithouding van hem af, en jij krijgt de helft", bijRaak: ({ ik, doel, ev, m }) => { if (elke(ik, m, 3)) { doel.sta = Math.max(0, doel.sta - 8); adem(ik, 4); zeg(ev, ik, m, "Korting!"); } } },
  volksgooi: zware("Het volk gooit mee", "bij elke derde raakworp gooit de tribune mee: 50% meer schade", 3, 1.5, "De tribune gooit mee!"),
  zandlopers: { naam: "Zand in zijn ogen", tekst: () => "ga je achteruit, dan is zijn volgende klap slapper", actie: ({ g, ik, hij, type, ev, m }) => { if (ACHTERUIT.includes(type) && hij && hij.hp > 0 && klein(hij) && hij.zwak == null) { hij.zwak = g.log.length; zeg(ev, ik, m, "Zand!"); } } },
  // ---- Castellum
  nachtwacht: klaarvoor("Op wacht", "verdedigde je, dan is je volgende treffer 25% harder", (t) => t === "verdedig" || t === "dek", 1.25, "Wie daar?"),
  torenboog: { naam: "Van bovenaf", tekst: () => "hoe verder hij staat, hoe harder het schot: 6% per vak", bijRaak: ({ e }) => { if (e.schot) maal(e, 1 + 0.06 * (e.schot.vakken ?? 1)); } },
  stormladder: als("Alles is een deur", "tegen wie verdedigt doe je 35% meer schade", ({ e }) => e.geblokt, 1.35, "Deur open!"),
  // ---- de Venen
  heksenkies: { naam: "Heksenkring", tekst: (m) => `elke derde treffer vergiftigt altijd: ${m.kracht} leven per beurt, 3 beurten lang`, bijRaak: ({ ik, doel, ev, m }) => { if (elke(ik, m, 3)) vergiftig(doel, ik, 3, m.kracht, "gif", ev); } },
  fluisterriet: { naam: "Je hoort alleen een zucht", tekst: () => "elke raakworp kost hem 7 uithouding", bijRaak: ({ doel }) => { doel.sta = Math.max(0, doel.sta - 7); } },
  kikkerleer: { naam: "Kikkersprong", tekst: () => "na rennen krijg je 9 uithouding terug", actie: ({ ik, type, ev, m }) => { if (type.startsWith("ren") && adem(ik, 9)) zeg(ev, ik, m, "Kwaak!"); } },
  // ---- Batavodurum
  ovenstaaf: { naam: "Gloeiende punt", tekst: (m) => `elke vijfde treffer zet hem altijd in brand: ${m.kracht} leven per beurt, 2 beurten lang`, bijRaak: ({ ik, doel, ev, m }) => { if (elke(ik, m, 5)) vergiftig(doel, ik, 2, m.kracht, "brand", ev); } },
  fakkelregen: als("Olie op het vuur", "tegen wie in brand staat doet hij 40% meer schade", ({ doel }) => doel.gif?.soort === "brand", 1.4, "Woesj!"),
  bakkersschort: { naam: "Vers brood", tekst: () => "elke vierde beurt krijg je 4% van je leven terug", beurt: ({ ik, ev, m }) => { if (!elke(ik, m, 4) || ik.hp >= ik.maxHp) return; const voor = ik.hp; ik.hp = Math.min(ik.maxHp, ik.hp + Math.round(ik.maxHp * 0.04)); ev.push({ type: "herstel", wie: ik.id, hp: ik.hp - voor, sta: 0 }); zeg(ev, ik, m, "Vers brood!"); } },
  // ---- de Kust
  meeuwenschrik: { naam: "Weerhaken", tekst: () => "wie je raakt, kan een beurt niet rennen en is de volgende keer makkelijker te raken", bijRaak: ({ g, doel, ev }) => { if (klein(doel) && doel.mank == null) { doel.mank = g.log.length + 1; ev.push({ type: "mank", wie: doel.id }); } } },
  scheepsbel: { naam: "Bim, bam", tekst: () => "elke zesde treffer luidt de bel: hij is een beurt verdoofd", bijRaak: ({ ik, doel, ev, m }) => { if (elke(ik, m, 6) && klein(doel) && !doel.verdoofd) { doel.verdoofd = true; zeg(ev, ik, m, "Bim, bam!"); ev.push({ type: "verdoofd", wie: doel.id }); } } },
  strandjutters: { naam: "Vloed", tekst: () => "elke derde beurt spoelt er 8 uithouding aan", beurt: ({ ik, ev, m }) => { if (elke(ik, m, 3) && adem(ik, 8)) zeg(ev, ik, m, "Vloed!"); } },
  // ---- het Hoogland
  gemsoog: { naam: "Stil mikken", tekst: () => "bleef je de vorige beurt staan, dan doet je schot 20% meer schade", actie: ({ ik, type }) => { mem(ik).staat = !LOOPT.includes(type); }, bijRaak: ({ e, ik, ev, m }) => { if (mem(ik).staat) { maal(e, 1.2); zeg(ev, ik, m, "Gemikt!"); } } },
  mijnlicht: zware("Goudader", "elke vierde treffer vindt de zwakke plek: 50% meer schade", 4, 1.5, "Goudader!"),
  bergkruipers: { naam: "Vaste voet", tekst: () => "bleef je staan, dan doet elke klap die je krijgt 8% minder schade", actie: ({ ik, type }) => { mem(ik).vast = !LOOPT.includes(type); }, bijGeraakt: ({ e, ik }) => { if (mem(ik).vast) maal(e, 0.92); } },
  // ---- over de Rijn
  wolvenmaan: { naam: "Volle maan", tekst: () => "elke vierde beurt is het volle maan: je treffers doen dan 25% meer schade",
    beurt: ({ ik, ev, m }) => { mem(ik).maan = elke(ik, m, 4); if (ik.mem.maan) zeg(ev, ik, m, "Volle maan!"); }, bijRaak: ({ e, ik }) => { if (mem(ik).maan) maal(e, 1.25); } },
  taxusdood: { naam: "De laatste pijl", tekst: () => "hoe minder pijlen je over hebt, hoe harder: de laatste doet 80% meer schade", bijRaak: ({ e, ik, ev, m }) => { const over = e.schot?.over; if (over == null || over > 3) return; maal(e, [1.8, 1.45, 1.25, 1.1][over]); if (!over) zeg(ev, ik, m, "De laatste pijl!"); } },
  mistbroek: { naam: "In de mist", tekst: () => "elke vijfde klap die je krijgt, gaat half door de mist", bijGeraakt: ({ e, ik, ev, m }) => { if (elke(ik, m, 5)) { maal(e, 0.5); zeg(ev, ik, m, "Mist!"); } } },
  // ---- Colonia
  senaatsdolk: als("In de rug", "sloeg hij net mis, dan doet je treffer 40% meer schade", ({ e }) => e.open, 1.4, "Ook gij!"),
  ruiterstorm: klaarvoor("Rijden en schieten", "liep of rende je, dan doet je volgende schot 35% meer schade", (t) => LOOPT.includes(t), 1.35, "In galop!"),
  toga: { naam: "Veto", tekst: () => "één keer per gevecht: de eerste klap die meer dan een zesde van je leven kost, telt voor de helft", bijGeraakt: ({ e, ik, ev, m }) => { if (mem(ik).veto || e.schade <= ik.maxHp / 6) return; ik.mem.veto = true; maal(e, 0.5); zeg(ev, ik, m, "Veto!"); } },
  // ---- Vetera
  lictorbijl: zware("Zes stokken", "elke zesde treffer komt de hele bundel neer: 35% meer schade", 6, 1.35, "De hele bundel!"),
  scorpioensteek: { naam: "De angel", tekst: (m) => `raak je hem van drie vakken of verder, dan bloedt hij: ${m.kracht} leven per beurt, 3 beurten lang`, bijRaak: ({ e, ik, doel, ev, m }) => { if ((e.schot?.vakken ?? 0) >= 3) vergiftig(doel, ik, 3, m.kracht, "bloed", ev); } },
  triomflaarzen: { naam: "Nog een rondje", tekst: () => "een kritieke treffer geeft je 12 uithouding terug", bijRaak: ({ e, ik, ev, m }) => { if (e.crit && adem(ik, 12)) zeg(ev, ik, m, "Nog een rondje!"); } },
};
