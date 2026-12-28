// De bijzondere eigenschappen: alleen op epische en legendarische stukken en als bonus van een set (data/items/episch/).
// Nooit geloot als betovering (geen "op"). De velden en haken: zie spel/mods.js. m.kracht groeit mee met het gebied
// (KRACHT in data/items/episch/bouw.js). Wat een strijder moet onthouden, staat in ik.mem (gewone JSON).
import { vergiftig } from "../strijd/gif.js";

const mem = (x) => (x.mem ??= {});
const zeg = (ev, ik, mod, tekst) => ev.push({ type: "mod", wie: ik.id, mod, tekst });
const geneest = (ik, n) => { const voor = ik.hp; if (ik.hp > 0) ik.hp = Math.min(ik.maxHp, ik.hp + Math.round(n)); return ik.hp - voor; };
const maal = (e, k) => { e.schade = Math.max(1, Math.round(e.schade * k)); };
const pct = (m) => `${m.kracht}%`;

export const BIJZONDER = {
  // ---- iets dat blijft doorwerken
  bloed: { naam: "Diepe wond", tekst: (m) => `1 op 4 treffers laat hem bloeden: ${m.kracht} leven per beurt, 3 beurten lang`, bijRaak: ({ g, ik, doel, ev, m }) => { if (!doel.gif && g.rnd() < 0.25) vergiftig(doel, ik, 3, m.kracht, "bloed", ev); } },
  brandwond: { naam: "Gloeiend", tekst: (m) => `1 op 4 treffers zet hem in brand: ${m.kracht} leven per beurt, 2 beurten lang`, bijRaak: ({ g, ik, doel, ev, m }) => { if (!doel.gif && g.rnd() < 0.25) vergiftig(doel, ik, 2, m.kracht, "brand", ev); } },
  // ---- harder slaan, op het goede moment
  beul: { naam: "Genadeslag", tekst: (m) => `+${pct(m)} schade tegen wie minder dan een derde van zijn leven heeft`, bijRaak: ({ e, doel, m }) => { if (doel.hp < doel.maxHp / 3) maal(e, 1 + m.kracht / 100); } },
  eersteslag: { naam: "Eerste slag", tekst: (m) => `je eerste treffer van het gevecht doet ${pct(m)} meer schade`, bijRaak: ({ e, ik, ev, m }) => { if (mem(ik).geopend) return; ik.mem.geopend = true; maal(e, 1 + m.kracht / 100); zeg(ev, ik, "eersteslag", "Eerste slag!"); } },
  wrok: { naam: "Wrok", tekst: (m) => `elke klap die je krijgt, maakt je volgende treffer ${pct(m)} harder (hoogstens 5 keer)`,
    bijGeraakt: ({ ik }) => { mem(ik).wrok = Math.min(5, (ik.mem.wrok ?? 0) + 1); }, bijRaak: ({ e, ik, m }) => { const n = mem(ik).wrok ?? 0; if (n) { maal(e, 1 + (n * m.kracht) / 100); ik.mem.wrok = 0; } } },
  ritme: { naam: "Op dreef", tekst: (m) => `raak je twee keer achter elkaar, dan doet elke volgende treffer ${pct(m)} meer schade`, bijRaak: ({ e, ik, m }) => { if ((ik.reeks ?? 0) >= 2) maal(e, 1 + m.kracht / 100); } },
  triomf: { naam: "Triomf", tekst: (m) => `elke treffer maakt je ${pct(m)} sterker, tot het gevecht voorbij is (hoogstens 10 keer)`, bijRaak: ({ e, ik, m }) => { const n = mem(ik).triomf ?? 0; if (n) maal(e, 1 + (n * m.kracht) / 100); ik.mem.triomf = Math.min(10, n + 1); } },
  scherprechter: { naam: "Scherprechter", tekst: (m) => `kritieke treffers doen ${pct(m)} meer schade`, bijRaak: ({ e, m }) => { if (e.crit) maal(e, 1 + m.kracht / 100); } },
  bliksem: { naam: "Bliksem", tekst: (m) => `1 op 6 treffers trekt de bliksem aan: ${pct(m)} meer schade`, bijRaak: ({ g, e, ik, ev, m }) => { if (g.rnd() < 1 / 6) { maal(e, 1 + m.kracht / 100); zeg(ev, ik, "bliksem", "Bliksem!"); } } },
  // ---- de ander dwarszitten
  onderstroom: { naam: "Onderstroom", tekst: (m) => `elke treffer kost je tegenstander ${m.kracht} uithouding`, bijRaak: ({ doel, m }) => { doel.sta = Math.max(0, doel.sta - m.kracht); } },
  vrieskou: { naam: "Vrieskou", tekst: () => "1 op 6 treffers maakt zijn benen stijf: hij kan een beurt niet rennen", bijRaak: ({ g, doel, ev }) => { if (g.rnd() < 1 / 6 && (doel.grootte ?? 1) === 1 && doel.mank == null) { doel.mank = g.log.length; ev.push({ type: "mank", wie: doel.id }); } } },
  // ---- leven en adem
  levensdief: { naam: "Levensdief", tekst: (m) => `je krijgt ${pct(m)} van je schade terug als leven`, bijRaak: ({ e, ik, m }) => { geneest(ik, Math.max(1, (e.schade * m.kracht) / 100)); } },
  levensbron: { naam: "Levensbron", tekst: (m) => `heb je minder dan de helft van je leven, dan krijg je elke beurt ${m.kracht} leven terug`, beurt: ({ ik, ev, m }) => { if (ik.hp < ik.maxHp / 2) { const hp = geneest(ik, m.kracht); if (hp) ev.push({ type: "herstel", wie: ik.id, hp, sta: 0 }); } } },
  applaus: { naam: "Applaus", tekst: (m) => `een kritieke treffer geeft je ${m.kracht} leven en 6 uithouding`, bijRaak: ({ e, ik, m }) => { if (e.crit) { geneest(ik, m.kracht); ik.sta = Math.min(ik.maxSta, ik.sta + 6); } } },
  tweedeadem: { naam: "Tweede adem", tekst: (m) => `raak je buiten adem, dan krijg je één keer per gevecht ${pct(m)} van je uithouding terug`, beurt: ({ ik, ev, m }) => { if (mem(ik).adem || ik.sta > ik.maxSta * 0.25) return; ik.mem.adem = true; const sta = Math.min(ik.maxSta - ik.sta, Math.round((ik.maxSta * m.kracht) / 100)); ik.sta += sta; zeg(ev, ik, "tweedeadem", "Tweede adem!"); ev.push({ type: "herstel", wie: ik.id, hp: 0, sta }); } },
  // van de smid (spel/extras.js), hoogstens één keer per gevecht; op meer stukken tegelijk telt het op
  verband: { naam: "Verband", tekst: (m) => `zak je onder de helft van je leven, dan krijg je één keer ${pct(m)} terug`, beurt: ({ ik, ev }) => { if (mem(ik).verband || ik.hp >= ik.maxHp / 2) return; ik.mem.verband = true; const hp = geneest(ik, (ik.maxHp * ik.mods.reduce((t, x) => t + (x.id === "verband" ? x.kracht : 0), 0)) / 100); ev.push({ type: "herstel", wie: ik.id, hp, sta: 0 }); zeg(ev, ik, "verband", "Verband!"); } },
  // ---- klappen opvangen
  steenhuid: { naam: "Steenhuid", tekst: (m) => `elke klap die je krijgt, doet ${m.kracht} minder schade`, bijGeraakt: ({ e, m }) => { e.schade = Math.max(1, e.schade - m.kracht); } },
  kaatser: { naam: "Terugslag", tekst: (m) => `blok je een klap, dan verliest wie sloeg ${m.kracht} leven`, bijGeraakt: ({ e, ik, aanvaller, ev, m }) => { if (e.geblokt && !e.schot) { aanvaller.hp = Math.max(1, aanvaller.hp - m.kracht); zeg(ev, ik, "kaatser", "Terugslag!"); } } },
  onverzettelijk: { naam: "Onverzettelijk", tekst: () => "één keer per gevecht overleef je de klap die je zou vellen, met 1 leven", bijGeraakt: ({ e, ik, ev }) => { if (e.schade < ik.hp || mem(ik).gered) return; ik.mem.gered = true; e.schade = Math.max(0, ik.hp - 1); zeg(ev, ik, "onverzettelijk", "Onverzettelijk!"); } },
};
