// Uitdagen, zo overdreven als het kan: hij haalt diep adem, brult het uit (public/audio/roep/<geluid>.mp3) met de kreet in
// grote letters boven zijn hoofd, stampt, en krijgt van wie er kijkt nieuwe adem. Hoeveel: UITDAGEN in spel/strijd/getallen.js.
//   wij     alleen jij en je ploeg roepen dit       luid    alleen als er publiek is dat iets terugroept
import { tween, wait, rnd } from "../../../kern/dom.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { tril } from "../../../kern/instellingen.js";
import { kopballon } from "../../../ui/onderdelen.js";
import { POSES } from "../../../spel/figuur.js";
import * as S from "../../../kern/geluid.js";

export const ROEP = [
  { geluid: "komop", tekst: "Kooom maar óóóp!!!" }, { geluid: "alles", tekst: "Is dat aaalles?!" }, { geluid: "rauw", tekst: "Ik lust je raaauw!!!" },
  { geluid: "oma", tekst: "Mijn oooma slaat harder!!!" }, { geluid: "raah", tekst: "Raaaaaah!!!" }, { geluid: "bataven", tekst: "Voor de Bataaaven!!!", wij: true },
  { geluid: "hoor", tekst: "Ik hoor jullie nieeet!!!", luid: true }, { geluid: "naam", tekst: "Schreeuw mijn naaaam!!!", luid: true },
];
const BRUL = 1500, STAMPEN = 4;                            // zo lang houdt hij het vol (ms), en zo vaak stampt hij
const ARMEN = { ...POSES.borst, lean: -20, R: [-150, 38, -30, 0], L: [-150, 38, -30, 0], Rl: [-22, 14], Ll: [22, 14] };
let vorige = null;

export async function uitdagen(B, e) {
  const f = B.F[e.wie], ik = B.g.s[e.wie], stof = (n, k) => B.vonken(f.x, GROND - 6, ["#d8c49a", "#a88a5a", "#fff"], n, k);
  const keus = ROEP.filter((r) => r !== vorige && (!r.wij || ik.team === B.ik.team) && (!r.luid || B.luid)), R = (vorige = keus[rnd(keus.length)]);
  // diep ademhalen
  await naarPose(f, { ...POSES.uitpuffen, lean: 24 }, 240);
  // en dan: brullen
  const bal = kopballon(B.wereld, R.tekst, { klas: "brul" });
  const volg = () => { const p = B.ruimte.boven(f, 200); bal.op(p.x, Math.max(bal.el.offsetHeight + 6, p.y), [0, B.zicht()]); };
  volg(); f.brult = true; B.nadruk.brul(true); B.schud(); if (B.benIk(e.wie)) tril([60, 40, 120]);
  S.speel(`roep/${R.geluid}`, { vol: 1.1, toon: B.benIk(e.wie) ? 1 : 0.86 }); S.speel("grom", { vol: 0.35 });
  try {
    await Promise.all([naarPose(f, ARMEN, 140), tween(140, volg)]);
    let stap = 0;
    await tween(BRUL, (t) => {
      volg(); f.dy = Math.abs(Math.sin(t * Math.PI * STAMPEN)) * 0.11;
      if (Math.floor(t * STAMPEN) > stap) { stap++; stof(8, 0.6); S.speel("inslag", { vol: 0.3, toon: 0.7 }); if (stap === 2) B.schud(); if (stap === 2 && B.luid) S.speel("ooh", { vol: 0.8 }); }
    });
  } finally { f.dy = 0; f.brult = false; B.nadruk.brul(false); bal.weg(); }
  if (e.erbij) B.fx(f.x, GROND - 175, `+${e.erbij} ⚡`, "groen");
  await wait(120); await naarPose(f, B.rustPose(e.wie), 240);
}
