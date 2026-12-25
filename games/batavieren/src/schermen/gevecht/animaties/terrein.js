// Wat het veld zelf doet: branden, stijgen, mist, brood uit het publiek, bliksem (spel/strijd/terreinwerk.js).
import { wait, tween, el } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";

const ZEG = { vloed: "Het water stijgt!", mist: "Er komt mist op. Zwaar uithalen is nu een gok.", helder: "De mist trekt op.", gooi: "Het volk gooit brood in de ring!", donder: "Het dondert. Weg van die plek!" };
const PIJN = { vuur: ["#ff8a2a", "#ffd84a", "#c8323c"], water: ["#7fd0e8", "#bfe8ff", "#fff"], palissade: ["#9a6a3a", "#f3e6cc", "#c8323c"], bliksem: ["#fff", "#ffd84a", "#bfe8ff"] };

export async function terrein(B, e) {
  B.terrein?.zet(e);
  if (e.soort === "inslag") return inslag(B, e);
  if (ZEG[e.soort]) { B.roep(ZEG[e.soort]); S.speel(e.soort === "donder" ? "ko" : "ritsel", { vol: 0.5, toon: e.soort === "donder" ? 0.5 : 0.8 }); return wait(450); }
  const f = B.F[e.wie];
  if (e.soort === "gunst") {
    B.fx(f.x, GROND - 215, "BROOD!", "geel"); if (e.hp) B.fx(f.x, GROND - 195, `+${e.hp} ♥`, "groen"); if (e.sta) B.fx(f.x, GROND - 175, `+${e.sta} ⚡`, "groen");
    S.speel(B.echt ? "juich" : "ritsel", { vol: 0.5 }); B.vonken(f.x, GROND - 60, ["#c98a45", "#f3e6cc", "#7ee07a"], 14, 0.8);
    return wait(400);
  }
  B.vonken(f.x, GROND - 20, PIJN[e.soort], 14, 0.8);
  if (e.moe && !e.schade) { B.fx(f.x, GROND - 190, `-${e.moe} ⚡`, "grijs"); return wait(300); }
  B.fx(f.x, GROND - 185, `-${e.schade}`, "rood");
  if (B.benIk(e.wie)) { S.speel(auw(), { vol: 0.8 }); tril(70); } else S.speel("grom", { vol: 0.6 });
  f.flits = 0.8; tween(240, (t) => { f.flits = 0.8 * (1 - t); });
  await naarPose(f, "raak", 110); await wait(160); await naarPose(f, B.rustPose(e.wie), 200);
}

async function inslag(B, e) {
  const x = B.terrein.x(e.x), straal = el("div", { className: "straal" }); straal.style.cssText = `left: -14px; top: ${-GROND}px; height: ${GROND}px`;
  B.ruimte.anker(x, GROND).append(straal); S.speel("ko", { vol: 0.9, toon: 0.7 }); B.schud();
  B.vonken(x, GROND - 8, PIJN.bliksem, 20, 1.2);
  await tween(320, (t) => { straal.style.opacity = t < 0.3 || (t > 0.45 && t < 0.6) ? 1 : 1 - t; });
  straal.remove();
}
