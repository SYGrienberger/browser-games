// De eerste keer in een kamp: het gebied vertelt hoe je aankomt (gebied.aankomst), daarna is het kamp van jou.
// Zolang het verhaal duurt staat alles in de 3D-ruimte (en gebeurt wat er verteld wordt: data/draaiboek/); daarna wordt
// het weer het gewone kamp, op precies dezelfde plaat.
import { overslaanKnop } from "../../ui/onderdelen.js";
import { save, bewaar } from "../../kern/opslag.js";
import { naarPose, loop_ } from "../../kern/podium.js";
import { verteller } from "../../ui/onderdelen.js";
import { AFSTAND, VOET_Y } from "../../kern/ruimte/lens.js";
import { maakToneelruimte } from "../gevecht/toneelruimte.js";

export async function aankomst({ G, stage, zicht, scherm, ui, f, borden }) {
  scherm.classList.add("verhaalt"); stage.classList.add("verborgen");
  const lijst = Object.entries(borden).filter(([, b]) => b).map(([id, b]) => ({ id, b, x: parseFloat(b.style.left), y: parseFloat(b.style.top) }));
  const zetBord = ({ b }, x, y) => { b.style.left = `${x}px`; b.style.top = `${y}px`; };
  f.x = -60; f.yaw = 62;
  // een bordje hangt aan de plaat: het draait mee
  const B = maakToneelruimte({ stage, zicht, F: { a: f }, plek: () => 320, kader: { mx: 0, mz: 0, ver: AFSTAND, voet: VOET_Y },
    bij: () => { if (stage.classList.contains("ruimte")) for (const L of lijst) { const p = B.ruimte.opPlaat(L.x, L.y); zetBord(L, p.x, p.y); } } });
  const V = verteller(stage, scherm); V.bij = B.script.regel;
  const overslaan = overslaanKnop(() => { V.slaOver(); B.script.af(); overslaan.remove(); });
  ui.rechts.prepend(overslaan);
  await G.aankomst({
    V, f, stage, save, script: B.script,
    // lopen; na Overslaan staat iedereen meteen op zijn plek
    loop: (fig, x, ms) => (V.vlug ? Promise.resolve((fig.x = x)) : loop_(fig, x, ms)),
    figuur: B.figuur, weg: B.weg,
    wijs: (aan) => { for (const { id, b } of lijst) b.classList.toggle("on", aan.includes(id)); },
  });
  V.stop(); V.weg(); overslaan.remove(); scherm.classList.remove("verhaalt"); stage.classList.remove("verborgen");
  for (const x of B.figs.filter((x) => x !== f)) B.weg(x);
  f.x = G.kamp.x; f.yaw = 28; naarPose(f, "staan", 200);
  B.klaar();
  for (const L of lijst) { L.b.classList.remove("on"); zetBord(L, L.x, L.y); }
  save.gezien[G.id] = true; bewaar();
}
