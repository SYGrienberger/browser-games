// De moves in beeld (data/moves.js). Elke move heeft zijn eigen tekening, in vier momenten die allemaal mogen ontbreken:
//   begin(K)        voordat er iets raakt: de houding, het oproepen, de aanloop
//   lopen(K, e)     als de move zelf rent of springt (anders gewoon rennen: beweging.js)
//   klap(K, e)      per treffer; zonder: een gewone slag (klap.js), met raak(K, e) op het moment dat hij aankomt
//   einde(K)        als alles gebeurd is (de bijl terug in de hand, de boog weer op de rug)
// K: { B, D (het effectdoek), f, wie, dir, x (waar hij stond), keer } en per klap ook d (wie hij raakt).
// De meeste spreuken hebben geen eigen functie: hun recept noemt een vorm, kleuren en een gebaar (recepten.js, vormen/).
// Een nieuwe move: een regel in een van de bestanden hiernaast; scripts/check/moves.js controleert dat niemand mist.
import { naarPose, GROND } from "../../../../kern/podium.js";
import { effectdoek } from "../../../../kern/effectdoek.js";
import { richting } from "../../../../spel/strijd.js";
import * as S from "../../../../kern/geluid.js";
import { aanval } from "../klap.js";
import { lopen } from "../beweging.js";
import { WAPENKUNST } from "./wapenkunst.js";
import { LISTEN } from "./listen.js";
import { SPREUKEN } from "./spreuken.js";
import { NATUUR } from "./natuur.js";
import { RECEPTBEELD } from "./recepten.js";
import { OPENHAND } from "./openhand.js";

export const MOVEBEELD = { ...WAPENKUNST, ...LISTEN, ...SPREUKEN, ...NATUUR, ...OPENHAND, ...RECEPTBEELD };
const doek = (K) => Object.defineProperty(K, "D", { get: () => effectdoek(K.B) });

export async function beginMove(B, e) {
  const f = B.F[e.wie], K = doek({ B, f, wie: e.wie, dir: richting(B.g.s[e.wie]), x: f.x, doel: B.F[e.doel], keer: 0 });
  B.beurt = { wie: e.wie, id: e.id, keer: 0, K, beeld: MOVEBEELD[e.id] };
  B.fx(f.x, GROND - 230, `${e.naam.toUpperCase()}!`, "geel");
  f.canvas.style.zIndex = 3;
  B.schud(); S.speel("ooh", { vol: 0.6, toon: 0.9 });        // een zeldzaam moment: iedereen kijkt op
  B.vonken(f.x, GROND - 120, ["#b86ae8", "#ffd84a", "#fff"], 26, 1.6);
  if (B.beurt.beeld.begin) await B.beurt.beeld.begin(K); else await naarPose(f, "borst", 180);
}
// Hoort deze gebeurtenis bij de move die nu bezig is?
const bezig = (B, e) => (B.beurt?.K && B.beurt.wie === e.wie && !e.tegen ? B.beurt : null);
export const isMoveKlap = (B, e) => !!bezig(B, e);
export async function moveKlap(B, e) {
  const { K, beeld } = B.beurt; K.d = B.F[e.doel]; K.d.canvas.style.zIndex = 2;
  if (beeld.klap) await beeld.klap(K, e); else await aanval(B, e, { bijRaak: () => beeld.raak?.(K, e) });
  B.hudBij(); K.keer++;
}
export const moveLopen = (B, e) => { const M = bezig(B, e); return M?.beeld.lopen ? M.beeld.lopen(M.K, e) : lopen(B, e); };
export async function eindeMove(B) {
  const M = B.beurt; if (!M?.K) return;
  B.beurt = null; await M.beeld.einde?.(M.K);
  if (B.g.s[M.wie].hp > 0 && !B.g.klaar) await naarPose(M.K.f, B.rustPose(M.wie), 200);
}
