// Duels naspelen en tellen.
import { ZONE, AANVAL, RITME, GRAAD, PUBLIEK, KRIT, AFSTAND, ADEM, RUST } from "./getallen.js";
import { trefkans, renKost, kost } from "./strijder.js";
import { tegen } from "./spullen.js";
import { toeval } from "../toeval.js";
import { TACTIEKEN } from "./tactieken.js";

// ── een duel ─────────────────────────────────────────────────────────────────────────────────
const kopie = (s) => ({ ...s, hp: s.maxHp, sta: s.maxSta, woede: 0, reeks: 0, zelfde: 0, vorige: null, open: false, verdedigt: false, verdedigtVorige: false,
  geraakt: false, verdoofd: false, herladen: 0, publiek: 0, plan: null, telling: { klappen: 0, raak: 0, schade: 0, rust: 0, sta: 0, stukkenEraf: 0 },
  stukken: Object.fromEntries(Object.entries(s.stukken).map(([k, p]) => [k, { ...p, over: p.S }])), schild: s.schild ? { ...s.schild, over: s.schild.S } : null });

function kiesZoneWillekeurig(R) { let r = R(); for (const [z, Z] of Object.entries(ZONE)) if ((r -= Z.kans) < 0) return z; return "romp"; }

function klap(ik, hij, soort, zone, d, R, combo) {
  const A = AANVAL[soort], k = trefkans(ik, hij, soort, zone, d), w = R();
  ik.telling.klappen++;
  if (w >= k) { ik.woede = Math.min(RITME.maxWoede, ik.woede + 1); ik.open = true; ik.reeks = 0; return; }
  const graad = w >= k * (1 - GRAAD.schampt.deel) ? "schampt" : w < k * GRAAD.voltreffer.deel ? "voltreffer" : "raak";
  hij.geraakt = true;
  const z = zone ?? kiesZoneWillekeurig(R);
  let ruw = ik.W.schade * ik.krachtMaal * (combo ? Math.max(A.maal, AANVAL.zwaar.maal) : A.maal) * ZONE[z].maal * (1 + PUBLIEK.max * Math.max(0, ik.publiek));
  if (hij.open) ruw *= RITME.openMaal;
  if (graad !== "schampt" && R() < ik.W.krit + RITME.woedeKrit * ik.woede) ruw *= KRIT;
  if (graad === "schampt") ruw *= GRAAD.schampt.maal; else if (graad === "voltreffer") ruw *= GRAAD.voltreffer.maal;
  ik.woede = 0; ik.reeks++;
  ik.publiek = Math.min(1, ik.publiek + (combo ? PUBLIEK.combo : PUBLIEK.raak));
  // schild (alleen als hij verdedigt): de klap komt helemaal op het schild
  if (hij.verdedigt && hij.schild?.over > 0 && R() < hij.schild.blok) {
    hij.schild.over -= ruw * ik.W.breek * (graad === "schampt" ? GRAAD.schampt.slijt : 1);
    if (hij.schild.over <= 0) hij.telling.stukkenEraf++;
    return;
  }
  const st = hij.stukken[ZONE[z].stuk];
  let door = ruw;
  if (st && st.over > 0) {
    door = ruw * (1 - tegen(st, ik.W, graad));
    st.over -= ruw * ik.W.breek * (graad === "schampt" ? GRAAD.schampt.slijt : graad === "voltreffer" ? GRAAD.voltreffer.slijt : 1);
    if (st.over <= 0) hij.telling.stukkenEraf++;
  }
  hij.hp -= door; ik.telling.raak++; ik.telling.schade += door;
  if (graad !== "schampt" && R() < ik.W.verdoof * (soort === "zwaar" || combo ? 1.5 : 1)) hij.verdoofd = true;
}

// Speelt één duel. Geeft { winnaar: 0|1|null, beurten, a, b } (a en b: tellingen en wat er over is).
export function duel(A, B, { seed = 1, maxBeurten = 200, afstand = null, begint = null } = {}) {
  const R = toeval(Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b));     // seed eerst husselen: opeenvolgende seeds lijken anders op elkaar
  const s = [kopie(A), kopie(B)];
  let d = afstand ?? AFSTAND.start;
  let beurt = begint ?? (R() < 0.5 ? 0 : 1), n = 0;
  for (; n < maxBeurten && s[0].hp > 0 && s[1].hp > 0; n++, beurt = 1 - beurt) {
    const ik = s[beurt], hij = s[1 - beurt];
    // begin van je beurt: verdedigde je en raakte niemand je, dan kom je op adem
    if (ik.verdedigt && !ik.geraakt) ik.sta = Math.min(ik.maxSta, ik.sta + ADEM * ik.maxSta);
    ik.verdedigtVorige = ik.verdedigt; ik.verdedigt = false; ik.geraakt = false;
    if (ik.verdoofd) { ik.verdoofd = false; hij.open = false; continue; }
    if (ik.herladen > 0) { ik.herladen--; hij.open = false; continue; }
    let keuze;
    if (d > ik.W.bereik) keuze = { actie: "ren" };
    else keuze = (TACTIEKEN[ik.tactiek] ?? TACTIEKEN.slim)(ik, hij, d);
    if (keuze.actie === "ren") {
      if (ik.sta >= renKost(ik)) { ik.sta -= renKost(ik); ik.telling.sta += renKost(ik); d = Math.max(ik.W.bereik, d - AFSTAND.ren); }
      else d = Math.max(ik.W.bereik, d - 1);
    } else if (keuze.actie === "rust") {
      ik.sta = Math.min(ik.maxSta, ik.sta + RUST * ik.maxSta); ik.telling.rust++; ik.publiek = Math.max(-1, ik.publiek + PUBLIEK.rust); ik.reeks = 0;
    } else if (keuze.actie === "verdedig") {
      ik.verdedigt = true;
    } else {
      const combo = ik.reeks >= RITME.combo;
      const c = kost(ik, keuze.soort); ik.sta -= c; ik.telling.sta += c;
      ik.zelfde = ik.vorige === keuze.soort ? ik.zelfde + 1 : 1;
      if (ik.zelfde >= RITME.saai) ik.publiek = Math.max(-1, ik.publiek + PUBLIEK.saai);
      klap(ik, hij, keuze.soort, keuze.zone ?? null, d, R, combo);
      if (combo) ik.reeks = 0;
      ik.vorige = keuze.soort;
      if (ik.W.herladen) ik.herladen = ik.W.herladen;
    }
    hij.open = false;                      // wie open stond, heeft dat gehad
    // aankondiging: wat ik volgende beurt van plan ben (de ander ziet het)
    const p = ik.hp > 0 && d <= ik.W.bereik ? (TACTIEKEN[ik.tactiek] ?? TACTIEKEN.slim)(ik, hij, d) : null;
    ik.plan = p?.actie === "aanval" ? p.soort : p?.actie ?? null;
  }
  const winnaar = s[0].hp <= 0 ? 1 : s[1].hp <= 0 ? 0 : null;
  return { winnaar, beurten: n, a: s[0], b: s[1] };
}

// Speelt n duels (vaste seeds, dus elke keer dezelfde uitkomst) en geeft de kansen.
export function simuleer(A, B, n = 1000, seed = 1) {
  let wa = 0, wb = 0, beurten = 0, klappenA = 0, raakA = 0, rustA = 0, staA = 0, raakB = 0;
  for (let i = 0; i < n; i++) {
    const u = duel(A, B, { seed: seed * 7919 + i, begint: i % 2 });   // om de beurt begint de een of de ander
    if (u.winnaar === 0) wa++; else if (u.winnaar === 1) wb++;
    beurten += u.beurten; klappenA += u.a.telling.klappen; raakA += u.a.telling.raak; rustA += u.a.telling.rust; staA += u.a.telling.sta; raakB += u.b.telling.raak;
  }
  return { winA: wa / n, winB: wb / n, gelijk: (n - wa - wb) / n, beurten: beurten / n, raakA: raakA / n, raakB: raakB / n,
    trefA: klappenA ? raakA / klappenA : 0, rustA: rustA / n, staA: staA / n };
}
