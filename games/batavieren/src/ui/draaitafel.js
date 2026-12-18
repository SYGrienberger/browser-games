// Ronddraaiende plaatjes van losse items (winkel, strijderscherm): alleen het ding zelf, zonder
// poppetje, op een lichte achtergrond. draaitafel(canvas, slot, look) en klaar: het plaatje draait
// vanzelf rond tot het canvas uit beeld verdwijnt. Eén gedeelde renderer en één animatielus.
import { buildItem, makeRenderer } from "../spel/figuur.js";

const MAAT = 72;                                  // pixels (het canvas wordt via CSS groter getoond)
const R = makeRenderer(MAAT, MAAT, 1.3, 0);
const modellen = new Map();                        // slot + look → model (bouwen kost wat)
const actief = new Set();
let lus = 0, vorige = 0;

function model(slot, look) {
  const k = slot + JSON.stringify(look);
  if (!modellen.has(k)) { if (modellen.size > 80) modellen.clear(); modellen.set(k, buildItem(slot, look)); }
  return modellen.get(k);
}

function tick(nu) {
  lus = 0;
  if (nu - vorige > 33) {                          // ±30 beelden per seconde is genoeg
    vorige = nu;
    for (const d of actief) {
      if (!d.canvas.isConnected) { actief.delete(d); continue; }
      d.yaw += d.snel; R.draw(d.model, d.canvas, d.yaw);
    }
  }
  if (actief.size) lus = requestAnimationFrame(tick);
}

// snel: graden per beeld (0 = stil). Geeft { stop } terug.
export function draaitafel(canvas, slot, look, { snel = 2.2, yaw = 30 } = {}) {
  if (!look?.id || look.id === "geen") { canvas.classList.add("leeg"); return { stop() {} }; }
  const d = { canvas, model: model(slot, look), yaw, snel };
  R.draw(d.model, canvas, d.yaw);
  if (!snel) return { stop() {} };                 // stil: één keer tekenen is genoeg
  actief.add(d);
  if (!lus && snel) lus = requestAnimationFrame(tick);
  return { stop: () => actief.delete(d) };
}
