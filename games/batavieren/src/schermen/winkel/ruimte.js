// De ruimte van een winkel: de verkoper achter de toonbank (die iets zegt, met stem), en jij die binnenloopt. Elke
// winkel gebruikt hem: schermen/winkel.js (smid en kleermaakster) en schermen/magie.js.
//   ruimte(gebiedId, soort) → { wrap, stage, scherm, ui, ik, zeg(soort regel), bezoek, vertrek(), blij() }
import { el, tween, wait } from "../../kern/dom.js";
import { ga } from "../../kern/schermen.js";
import { save, bewaar } from "../../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, loop_, lookSpeler } from "../../kern/podium.js";
import { GEBIED } from "../../data/gebieden.js";
import { VERKOPERS, WINKELS, regel } from "../../data/winkels.js";
import { tekstballon } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

const POSE = { welkom: "borst", niks: "uitpuffen", gekocht: "juich", duur: "verdedig", dag: "juich" };

export function ruimte(gebiedId, soort) {
  const W = WINKELS[gebiedId][soort], V = VERKOPERS[W.verkoper], { wrap, stage, scherm, ui } = podium(W.bg);
  S.sfeer(GEBIED[gebiedId].kamp.sfeer);
  // de verkoper achter de toonbank (kleiner: verder weg), de toonbank er als stukje achtergrond overheen
  const [nx, ny, nk] = W.npc, npc = figuur(stage, V.look, nx, -16, { grond: ny, schaal: nk, schaduw: false }), [tx, ty, tb, th] = W.toonbank;
  stage.append(el("div", { className: "toonbank", style: `left:${tx}px;top:${ty}px;width:${tb}px;height:${th}px;background-image:url(${W.bg});background-position:-${tx}px -${ty}px` }));
  const ik = figuur(stage, lookSpeler(), -40, 40);
  ik.canvas.style.zIndex = 3;
  startLoop(() => [npc, ik]);
  const ballon = tekstballon(stage, [nx, Math.max(80, ny - 172 * nk)]);   // boven het hoofd van de verkoper
  const ikX = Math.max(330, nx - 55);                 // naast de toonbank, rechts van het paneel

  // wat de verkoper zegt: een ballon en de stem
  let vorigePose = null, weggaan = false;
  async function zeg(soortRegel) {
    const t = regel(W.verkoper, soortRegel);
    const pose = POSE[soortRegel];
    if (vorigePose !== pose) { vorigePose = pose; naarPose(npc, pose, 300).then(() => wait(900)).then(() => { naarPose(npc, "staan", 400); vorigePose = null; }); }
    const klaar = S.zeg(t); ballon.zeg(t, undefined, klaar);
    klaar.then((ja) => ja && ballon.stil(900));
    return klaar;
  }
  // naar binnen lopen; wie de vorige keer niks kocht, krijgt dat te horen
  const bezoek = save.winkels[W.verkoper] ??= {}, nietsGekocht = bezoek.gezien && !bezoek.kocht;
  bezoek.gezien = true; bezoek.kocht = false; bewaar();
  naarPose(ik, "staan", 10);
  loop_(ik, ikX, 1500).then(() => { ik.x = ikX; if (!weggaan) zeg(nietsGekocht ? "niks" : "welkom"); });

  return {
    wrap, stage, scherm, ui, ik, zeg, bezoek,
    async vertrek() { if (weggaan) return; weggaan = true; bewaar(); zeg("dag"); await wait(700); ga("kamp", gebiedId); },
    async blij() { await naarPose(ik, "juich", 250); await tween(220, (t) => { ik.dy = Math.sin(t * Math.PI) * 0.06; }); await naarPose(ik, "staan", 300); },
  };
}
