// De eerste keer in een kamp: het gebied vertelt hoe je aankomt (gebied.aankomst), daarna is het kamp van jou.
import { overslaanKnop } from "../../ui/onderdelen.js";
import { save, bewaar } from "../../kern/opslag.js";
import { figuur, naarPose, loop_ } from "../../kern/podium.js";
import { verteller } from "../../ui/onderdelen.js";

export async function aankomst({ G, stage, scherm, ui, f, figs, borden }) {
  scherm.classList.add("verhaalt");
  const V = verteller(stage, scherm);
  const overslaan = overslaanKnop(() => { V.slaOver(); overslaan.remove(); });
  ui.rechts.prepend(overslaan);
  let af = false;
  const klaar = () => {
    if (af) return; af = true;
    V.stop(); V.weg(); overslaan.remove(); scherm.classList.remove("verhaalt");
    for (const x of figs.splice(1)) { x.canvas.remove(); x.schaduw.remove(); }
    f.x = G.kamp.x; f.yaw = 28; naarPose(f, "staan", 200);
    for (const b of Object.values(borden)) b?.classList.remove("on");
    save.gezien[G.id] = true; bewaar();
  };
  f.x = -60;
  const ctx = {
    V, f, stage, save,
    // lopen; na Overslaan staat iedereen meteen op zijn plek
    loop: (fig, x, ms) => (V.vlug ? Promise.resolve((fig.x = x)) : loop_(fig, x, ms)),
    figuur: (look, x, yaw) => { const n = figuur(stage, look, x, yaw); figs.push(n); return n; },
    wijs: (lijst) => { for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", lijst.includes(k)); },
  };
  await G.aankomst(ctx);
  klaar();
}
